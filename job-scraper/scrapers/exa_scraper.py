"""
scrapers/exa_scraper.py
— Uses Exa's AI search API to discover BFSI job postings
  and extract structured content from them.
"""
from __future__ import annotations

import logging
import time
from datetime import datetime, timedelta, timezone
from typing import Any

from config import EXA_API_KEY, EXA_SEARCH_QUERIES, REQUEST_DELAY_SECONDS, MAX_JOBS_PER_SOURCE

logger = logging.getLogger(__name__)


def _get_client():
    """Lazy init Exa client."""
    if not EXA_API_KEY:
        raise ValueError("EXA_API_KEY not set in .env")
    from exa_py import Exa
    return Exa(api_key=EXA_API_KEY)


# ─── Discovery: Find Job URLs ─────────────────────────────────────────────────

def discover_job_urls(
    queries: list[str] | None = None,
    num_results_per_query: int = 10,
    days_back: int = 30,
) -> list[dict[str, str]]:
    """
    Use Exa's neural search to discover BFSI job posting URLs.
    Returns list of { url, title, published_date, snippet }.
    """
    exa = _get_client()
    queries = queries or EXA_SEARCH_QUERIES

    # Only look at recent postings
    cutoff_date = (datetime.now(timezone.utc) - timedelta(days=days_back)).strftime("%Y-%m-%d")

    discovered: list[dict[str, str]] = []
    seen_urls: set[str] = set()

    for query in queries:
        try:
            result = exa.search(
                query=query,
                num_results=num_results_per_query,
                use_autoprompt=True,
                type="neural",                # Semantic / neural search
                start_published_date=cutoff_date,
                include_domains=[              # Focus on job sites
                    "naukri.com", "internshala.com", "foundit.in",
                    "shine.com", "indeed.co.in", "apna.co",
                    "linkedin.com", "glassdoor.co.in",
                    # Major BFSI company career pages
                    "razorpay.com", "phonepe.com", "groww.in",
                    "zerodha.com", "upstox.com", "angelone.in",
                    "bajajfinserv.in", "hdfcbank.com", "kotak.com",
                    "policybazaar.com", "acko.com", "godigit.com",
                    "cred.club", "bharatpe.com", "jupiter.money",
                ],
            )

            for item in result.results:
                url = item.url
                if url and url not in seen_urls:
                    seen_urls.add(url)
                    discovered.append({
                        "url":            url,
                        "title":          item.title or "",
                        "published_date": item.published_date or "",
                        "snippet":        getattr(item, "text", "")[:500],
                    })

            logger.info("Query '%s' → %d results", query[:50], len(result.results))
            time.sleep(REQUEST_DELAY_SECONDS)

        except Exception as e:
            logger.warning("Exa search failed for query '%s': %s", query[:50], e)
            time.sleep(REQUEST_DELAY_SECONDS * 2)

    logger.info("Discovered %d unique job URLs via Exa", len(discovered))
    return discovered


# ─── Content Extraction from Discovered URLs ──────────────────────────────────

def extract_job_content(urls: list[str]) -> list[dict[str, Any]]:
    """
    Use Exa's get_contents to extract readable content from job URLs.
    Returns structured content suitable for normalization.
    """
    exa = _get_client()

    if not urls:
        return []

    results = []
    # Process in batches of 10 (Exa limit per request)
    batch_size = 10
    for i in range(0, len(urls), batch_size):
        batch = urls[i:i + batch_size]
        try:
            content_result = exa.get_contents(
                ids=batch,
                highlights={
                    "num_sentences": 5,
                    "highlights_per_url": 3,
                    "query": "job requirements skills experience fresher BFSI banking finance",
                },
                text=True,  # Get full text content
            )

            for item in content_result.results:
                if not item.text:
                    continue

                # Build a pseudo-scraped job dict from Exa content
                job_dict = {
                    "_raw_text":    item.text[:3000],  # Limit content length
                    "_highlights":  " ".join(getattr(item, "highlights", []) or []),
                    "_source_url":  item.url,
                    "_title":       item.title or "",
                    # These will be extracted by the normalizer from raw text
                    "job_title":    _extract_title_from_text(item.title or item.text[:200]),
                    "company_name": _extract_company_from_text(item.title or "", item.url),
                    "job_description": item.text[:2000],
                    "required_skills": _quick_extract_skills(item.text),
                }
                results.append(job_dict)

            time.sleep(REQUEST_DELAY_SECONDS)
        except Exception as e:
            logger.warning("Exa get_contents failed for batch %d: %s", i // batch_size, e)
            time.sleep(REQUEST_DELAY_SECONDS * 2)

    logger.info("Extracted content from %d/%d URLs via Exa", len(results), len(urls))
    return results


# ─── Combined Discover + Extract ─────────────────────────────────────────────

def scrape_via_exa(
    queries: list[str] | None = None,
    max_results: int | None = None,
    existing_urls: set[str] | None = None,
) -> list[dict[str, Any]]:
    """
    Full Exa pipeline: search → discover URLs → extract content.
    Returns list of raw job dicts for normalization.
    """
    max_results = max_results or MAX_JOBS_PER_SOURCE
    existing_urls = existing_urls or set()

    # Step 1: Discover job URLs
    discovered = discover_job_urls(queries=queries)

    # Step 2: Filter out already-known URLs
    new_items = [d for d in discovered if d["url"] not in existing_urls]
    logger.info("Exa: %d new URLs to process (%d already in DB)", len(new_items), len(discovered) - len(new_items))

    if not new_items:
        return []

    # Step 3: Extract content (limit to max_results)
    urls_to_fetch = [d["url"] for d in new_items[:max_results]]
    raw_jobs = extract_job_content(urls_to_fetch)

    return raw_jobs


# ─── Helper: Quick extraction from raw text ───────────────────────────────────

def _extract_title_from_text(text: str) -> str:
    """Best-effort job title extraction from page title or first line."""
    # Many job pages have format "Job Title - Company | Portal"
    import re
    clean = re.sub(r"\s+", " ", text.split("|")[0].split(" - ")[0]).strip()
    return clean[:150] if clean else "Unknown Position"


def _extract_company_from_text(title: str, url: str) -> str:
    """Extract company name from page title or URL domain."""
    # Try from title: "Job Title at Company Name"
    import re
    at_match = re.search(r" at ([A-Z][A-Za-z\s&\.]+?)(?:\s*[-|]|$)", title)
    if at_match:
        return at_match.group(1).strip()

    # Try from URL domain
    from urllib.parse import urlparse
    domain = urlparse(url).netloc.replace("www.", "").split(".")[0]
    return domain.title() if domain else "Unknown Company"


def _quick_extract_skills(text: str) -> list[str]:
    """
    Fast skill extraction from raw Exa text (before proper normalization).
    Returns list of raw skill strings for the normalizer to process.
    """
    # Simple pattern: look for "Requirements:" or "Skills:" sections
    import re
    skills = []
    text_lower = text.lower()

    # Find skills section
    skill_section_match = re.search(
        r"(?:required skills?|key skills?|skill requirements?|what we'?re looking for)[:\s]*(.{20,500}?)(?:\n\n|\Z)",
        text_lower,
        re.DOTALL
    )
    if skill_section_match:
        section = skill_section_match.group(1)
        # Extract bullet point items
        items = re.findall(r"[•\-\*]\s*([^\n\r•\-\*]{5,60})", section)
        skills.extend(items[:10])

    return skills
