"""
processors/normalizer.py
— Converts raw scraped job dicts into clean, DB-ready records.
  Merges classification, skill extraction, and field normalization.
"""
from __future__ import annotations

import hashlib
import logging
import re
import uuid
from datetime import datetime, timezone
from typing import Any

from processors.classifier import classify_job
from processors.skill_extractor import (
    normalize_skills_list,
    build_skill_match_tags,
    extract_skills,
)

logger = logging.getLogger(__name__)


# ─── City / Location Extraction ──────────────────────────────────────────────

MAJOR_CITIES = {
    "mumbai", "delhi", "bangalore", "bengaluru", "hyderabad", "chennai",
    "pune", "kolkata", "ahmedabad", "gurugram", "gurgaon", "noida",
    "jaipur", "surat", "lucknow", "chandigarh", "bhopal", "indore",
    "kochi", "trivandrum", "coimbatore", "nagpur", "visakhapatnam",
}

def parse_location(location_raw: str) -> tuple[str | None, str | None, bool, bool]:
    """
    Parse raw location string into (city, state, is_remote, is_hybrid).
    Example: "Bangalore, Karnataka" → ("Bangalore", "Karnataka", False, False)
    """
    if not location_raw:
        return None, None, False, False

    lower = location_raw.lower()
    is_remote = any(kw in lower for kw in ["remote", "work from home", "wfh"])
    is_hybrid = "hybrid" in lower

    city = None
    for c in MAJOR_CITIES:
        if c in lower:
            city = c.title()
            break

    # Try to get state from "city, state" format
    state = None
    parts = location_raw.split(",")
    if len(parts) >= 2:
        if city:
            remaining = [p.strip() for p in parts if city.lower() not in p.lower()]
            if remaining:
                state = remaining[0]

    return city, state, is_remote, is_hybrid


# ─── Date Parsing ─────────────────────────────────────────────────────────────

def parse_date(date_str: str | None) -> str | None:
    """Parse various date formats to ISO 8601 UTC string."""
    if not date_str:
        return None

    formats = [
        "%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%m/%d/%Y",
        "%B %d, %Y", "%b %d, %Y", "%d %B %Y", "%d %b %Y",
        "%Y-%m-%dT%H:%M:%S", "%Y-%m-%dT%H:%M:%SZ",
    ]

    date_str = date_str.strip()
    for fmt in formats:
        try:
            dt = datetime.strptime(date_str, fmt)
            return dt.replace(tzinfo=timezone.utc).isoformat()
        except ValueError:
            continue

    # Handle relative dates like "3 days ago", "2 weeks ago"
    relative = re.search(r"(\d+)\s*(day|week|month)", date_str, re.IGNORECASE)
    if relative:
        num, unit = int(relative.group(1)), relative.group(2).lower()
        from datetime import timedelta
        delta = {"day": timedelta(days=num), "week": timedelta(weeks=num),
                 "month": timedelta(days=num * 30)}.get(unit, timedelta(0))
        return (datetime.now(timezone.utc) - delta).isoformat()

    return None


# ─── Text Cleaning ────────────────────────────────────────────────────────────

def clean_text(text: str | None) -> str | None:
    """Strip HTML tags, normalize whitespace, remove boilerplate."""
    if not text:
        return None
    # Remove HTML tags
    text = re.sub(r"<[^>]+>", " ", text)
    # Normalize whitespace
    text = re.sub(r"\s+", " ", text).strip()
    # Remove common job board boilerplate
    boilerplate = [
        "click here to apply", "apply now", "equal opportunity employer",
        "view all jobs", "share this job", "save job", "report job",
    ]
    for bp in boilerplate:
        text = re.sub(re.escape(bp), "", text, flags=re.IGNORECASE)
    return text.strip() or None


def clean_list(items: list | None) -> list[str]:
    """Clean a list of strings — remove empties, strip whitespace."""
    if not items:
        return []
    cleaned = [str(item).strip() for item in items if item and str(item).strip()]
    return [c for c in cleaned if len(c) > 2]  # Remove tiny garbage strings


# ─── Education / Branch Parsing ──────────────────────────────────────────────

DEGREE_KEYWORDS = {
    "b.tech": ["b.tech", "btech", "b.e.", "be", "engineering"],
    "b.com":  ["b.com", "bcom", "commerce"],
    "bba":    ["bba", "bachelor of business"],
    "mba":    ["mba", "pgdm", "post graduate diploma"],
    "m.tech": ["m.tech", "mtech", "m.e.", "me "],
    "ca":     [" ca ", "chartered accountant", "icai"],
    "b.sc":   ["b.sc", "bsc", "science graduate"],
    "any graduate": ["any graduate", "any degree", "graduate in any"],
    "b.a":    ["b.a", "ba ", "arts graduate", "bachelor of arts"],
}

def extract_education(qualifications_text: str | None) -> tuple[str | None, list[str]]:
    """
    Returns (min_education, eligible_branches[]).
    Example: "B.Tech/B.E/MBA preferred" → ("B.Tech", ["B.Tech", "MBA"])
    """
    if not qualifications_text:
        return None, []

    lower = qualifications_text.lower()
    found_degrees = []
    for degree, keywords in DEGREE_KEYWORDS.items():
        if any(kw in lower for kw in keywords):
            found_degrees.append(degree)

    if not found_degrees:
        return None, []

    # Min education = first match (by complexity level, roughly)
    priority = ["ca", "mba", "m.tech", "b.tech", "b.com", "bba", "b.sc", "b.a", "any graduate"]
    min_edu = next((d for d in priority if d in found_degrees), found_degrees[0])

    return min_edu, found_degrees


# ─── Batch / Graduation Year Parsing ─────────────────────────────────────────

def extract_eligible_batches(text: str) -> list[str]:
    """Extract graduation year batches from any job text field."""
    combined = text.lower()
    year_pattern = r"\b20(2[3-9]|3[0-2])\b"   # 2023–2032 range
    years = re.findall(year_pattern, combined)
    return sorted(set(f"20{y}" for y in years)) if years else []


# ─── Main Normalization Function ──────────────────────────────────────────────

def normalize_job(
    raw: dict[str, Any],
    source: str,
    source_url: str,
    company_type_override: str | None = None,
) -> dict[str, Any] | None:
    """
    Convert a raw scraped job dict into a fully normalized, DB-ready record.

    Args:
        raw: Dict from Firecrawl or Exa extraction
        source: e.g. 'naukri', 'internshala', 'company_site', 'exa_discovered'
        source_url: Canonical URL (used as dedup key)
        company_type_override: If known from the source config (e.g. 'fintech')
    """
    title   = clean_text(raw.get("job_title") or raw.get("title"))
    company = clean_text(raw.get("company_name") or raw.get("company"))

    if not title or not company:
        logger.debug("Skipping record — missing title or company: %s", raw)
        return None

    if company_type_override:
        raw["company_type"] = company_type_override

    # ── Classify ──────────────────────────────────────────────────────────────
    classification = classify_job(raw)

    # ── Location ──────────────────────────────────────────────────────────────
    location_raw = raw.get("location") or raw.get("city") or ""
    city, state, is_remote, is_hybrid = parse_location(location_raw)

    # ── Skills ────────────────────────────────────────────────────────────────
    raw_required  = clean_list(raw.get("required_skills", []))
    raw_preferred = clean_list(raw.get("preferred_skills", []))
    description   = clean_text(raw.get("job_description") or raw.get("description")) or ""

    required_skills  = normalize_skills_list(raw_required)
    preferred_skills = normalize_skills_list(raw_preferred)
    skill_match_tags = build_skill_match_tags(raw_required, raw_preferred, description)

    # ── Education ─────────────────────────────────────────────────────────────
    qual_text = clean_text(raw.get("qualifications") or "") or ""
    min_education, eligible_branches = extract_education(qual_text)

    # ── Dates ─────────────────────────────────────────────────────────────────
    posted_at = parse_date(raw.get("posted_date") or raw.get("posted_at"))
    deadline  = parse_date(raw.get("application_deadline") or raw.get("deadline"))

    # ── Eligible Batches ──────────────────────────────────────────────────────
    batch_text = f"{description} {qual_text} {raw.get('eligible_graduation_year', '')}"
    eligible_batches = extract_eligible_batches(batch_text)
    if not eligible_batches:
        # Default: 2024–2026 batches for fresher roles
        if classification["is_fresher_role"] or classification["is_internship"]:
            eligible_batches = ["2024", "2025", "2026"]

    # ── Apply URL ─────────────────────────────────────────────────────────────
    apply_url = raw.get("apply_url") or source_url

    # ── Build final record ────────────────────────────────────────────────────
    record: dict[str, Any] = {
        # Source
        "source":       source,
        "source_url":   source_url,

        # Core
        "title":        title,
        "company":      company,
        "company_type": classification["company_type"],

        # Location
        "location_raw": location_raw,
        "city":         city,
        "state":        state,
        "is_remote":    is_remote,
        "is_hybrid":    is_hybrid,

        # Classification (from classifier.py)
        "bfsi_sub_sector":  classification["bfsi_sub_sector"],
        "job_function":     classification["job_function"],
        "job_type":         classification["job_type"],
        "experience_level": classification["experience_level"],
        "is_fresher_role":  classification["is_fresher_role"],
        "is_internship":    classification["is_internship"],

        # Compensation
        "salary_raw":   classification.get("salary_raw", ""),
        "salary_min":   classification.get("salary_min"),
        "salary_max":   classification.get("salary_max"),
        "stipend_min":  classification.get("stipend_min"),
        "stipend_max":  classification.get("stipend_max"),

        # Skills
        "required_skills":  required_skills,
        "preferred_skills": preferred_skills,
        "skill_match_tags": skill_match_tags,

        # Education
        "min_education":    min_education,
        "eligible_branches":eligible_branches,
        "eligible_batches": eligible_batches,

        # Content
        "description":      description,
        "responsibilities": clean_list(raw.get("responsibilities", [])),
        "perks":            clean_list(raw.get("perks_and_benefits", [])),
        "certifications":   [],

        # Application
        "apply_url":        apply_url,
        "posted_at":        posted_at,
        "deadline":         deadline,
        "openings_count":   raw.get("number_of_openings"),

        # QuestGuard Integration
        "min_trust_score":  classification["min_trust_score"],

        # Lifecycle
        "is_active":        True,
        "scraped_at":       datetime.now(timezone.utc).isoformat(),
        "last_verified_at": datetime.now(timezone.utc).isoformat(),
    }

    # Remove None values for cleaner upserts
    return {k: v for k, v in record.items() if v is not None}
