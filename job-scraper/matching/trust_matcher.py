"""
matching/trust_matcher.py
— Full Trust Score × Skill matching engine.
  Takes a QuestGuard user profile and returns ranked BFSI job recommendations.

This is the bridge between QuestGuard's Trust Score system and the job database.
"""
from __future__ import annotations

import logging
from dataclasses import dataclass, field

from database.supabase_client import get_all_active_jobs, search_jobs

logger = logging.getLogger(__name__)


# ─── Types ────────────────────────────────────────────────────────────────────

@dataclass
class UserProfile:
    """
    Represents a QuestGuard user's analyzed profile.
    This maps directly from the TrustScoreResponse object in the frontend.
    """
    trust_score: int                    # 0-100 overall Trust Score
    tier: str                           # Exceptional | Strong | Average | Weak
    github_score: int | None = None     # 0-100 GitHub sub-score
    resume_score: int | None = None     # 0-100 Resume sub-score
    cert_score: int | None = None       # 0-100 Certificate sub-score
    skills: list[str] = field(default_factory=list)  # Extracted skills (normalized)
    # Preferences (optional — for filtering)
    preferred_cities: list[str] = field(default_factory=list)
    preferred_sectors: list[str] = field(default_factory=list)
    preferred_job_types: list[str] = field(default_factory=list)  # ['internship', 'full_time']


@dataclass
class JobMatch:
    """A matched job with computed relevance scores."""
    job: dict                           # Full job record from DB
    skill_match_score: float            # 0.0–1.0 skill overlap
    trust_fit_score: float              # 0.0–1.0 trust score compatibility
    final_score: float                  # 0.0–1.0 weighted combined score
    matching_skills: list[str]          # Skills the user has that match job requirements
    missing_skills: list[str]           # Required skills the user is missing
    skill_match_pct: int                # 0-100 percentage (for display)
    trust_fit_label: str                # "Perfect fit" | "Good fit" | "Stretch" | "Reach"
    recommendation: str                 # Human-readable recommendation message


# ─── Core Matching Algorithm ─────────────────────────────────────────────────

def compute_skill_match(
    user_skills: list[str],
    job_required_skills: list[str],
    job_preferred_skills: list[str],
    job_match_tags: list[str],
) -> tuple[float, list[str], list[str]]:
    """
    Compute skill overlap between user profile and job requirements.

    Formula:
        skill_score = (required_matches × 1.0 + preferred_matches × 0.4) /
                      (len(required) × 1.0 + len(preferred) × 0.4)

    Returns:
        (score 0.0–1.0, matching_skills[], missing_skills[])
    """
    user_set     = set(s.lower().strip() for s in user_skills)
    required_set = set(s.lower().strip() for s in job_required_skills)
    preferred_set= set(s.lower().strip() for s in job_preferred_skills)
    tags_set     = set(s.lower().strip() for s in job_match_tags)

    # Also match against the tags (broader vocabulary)
    effective_required = required_set | (tags_set - preferred_set)

    required_hits  = user_set & effective_required
    preferred_hits = user_set & preferred_set

    # Weighted score
    req_count  = max(len(effective_required), 1)
    pref_count = max(len(preferred_set), 1)

    score = (
        len(required_hits) * 1.0 / req_count +
        len(preferred_hits) * 0.4 / pref_count
    ) / 1.4  # Normalize to 0–1

    matching = sorted(required_hits | preferred_hits)
    missing  = sorted(effective_required - user_set)[:5]  # Top 5 missing skills

    return min(score, 1.0), matching, missing


def compute_trust_fit(
    user_score: int,
    job_min_score: int,
) -> tuple[float, str]:
    """
    Compute how well the user's Trust Score fits this job's requirements.

    Returns:
        (fit_score 0.0–1.0, label string)
    """
    gap = user_score - job_min_score

    if gap >= 20:
        return 1.0, "Perfect fit"      # User is comfortably above threshold
    elif gap >= 5:
        return 0.85, "Good fit"        # User meets threshold with margin
    elif gap >= 0:
        return 0.70, "Meets threshold" # User just meets the requirement
    elif gap >= -10:
        return 0.50, "Stretch"         # User is slightly below — apply anyway
    elif gap >= -20:
        return 0.30, "Reach"           # Significant gap — aspirational application
    else:
        return 0.10, "Not recommended" # Large gap — focus on improvement first


def generate_recommendation(
    skill_match_pct: int,
    trust_fit_label: str,
    missing_skills: list[str],
    job_type: str,
) -> str:
    """Generate a human-readable recommendation message for the user."""
    if skill_match_pct >= 70 and trust_fit_label in ("Perfect fit", "Good fit"):
        msg = "Strong match — your profile aligns well with this role."
    elif skill_match_pct >= 50 and trust_fit_label not in ("Not recommended",):
        msg = "Good match — you meet most requirements."
        if missing_skills:
            msg += f" Adding {missing_skills[0]} would strengthen your application."
    elif trust_fit_label == "Stretch":
        msg = "Stretch opportunity — your Trust Score is slightly below this role's threshold. "
        msg += "Apply anyway and focus on demonstrating your skills in the application."
    elif trust_fit_label == "Reach":
        msg = f"Reach role — work on improving your Trust Score first. "
        if missing_skills:
            msg += f"Key skills to add: {', '.join(missing_skills[:3])}."
    else:
        msg = "Foundational skills gap — consider this as a future goal while building your profile."

    if job_type == "internship" and skill_match_pct < 40:
        msg = "Internship opportunity — even with a partial skill match, internships are a great way to build your profile."

    return msg


# ─── Main Matching Function ───────────────────────────────────────────────────

def match_jobs_to_profile(
    profile: UserProfile,
    limit: int = 20,
    min_final_score: float = 0.05,
) -> list[JobMatch]:
    """
    Match a user profile to BFSI job postings.
    Returns jobs ranked by final_score (best match first).

    Weights:
        Skill match:    70%
        Trust fit:      30%
    """
    # Fetch jobs from DB (with optional filters if user has preferences)
    if profile.preferred_sectors or profile.preferred_cities or profile.preferred_job_types:
        jobs = search_jobs(
            skills=profile.skills[:10],  # Use top skills as soft filter
            sector=profile.preferred_sectors[0] if profile.preferred_sectors else None,
            city=profile.preferred_cities[0] if profile.preferred_cities else None,
            job_type=profile.preferred_job_types[0] if profile.preferred_job_types else None,
            max_trust_score_threshold=profile.trust_score + 25,  # Allow slight reach
            limit=200,
        )
    else:
        jobs = get_all_active_jobs(limit=300)

    if not jobs:
        logger.warning("No jobs found in DB to match against!")
        return []

    matches: list[JobMatch] = []

    for job in jobs:
        # ── Skill Matching ────────────────────────────────────────────────────
        skill_score, matching_skills, missing_skills = compute_skill_match(
            user_skills           = profile.skills,
            job_required_skills   = job.get("required_skills", []),
            job_preferred_skills  = job.get("preferred_skills", []),
            job_match_tags        = job.get("skill_match_tags", []),
        )

        # ── Trust Score Fit ───────────────────────────────────────────────────
        trust_score_val, trust_label = compute_trust_fit(
            user_score    = profile.trust_score,
            job_min_score = job.get("min_trust_score", 0),
        )

        # ── Combined Score ────────────────────────────────────────────────────
        final_score = skill_score * 0.70 + trust_score_val * 0.30

        # Filter out extremely low matches
        if final_score < min_final_score:
            continue

        skill_pct = int(skill_score * 100)
        recommendation = generate_recommendation(
            skill_match_pct=skill_pct,
            trust_fit_label=trust_label,
            missing_skills=missing_skills,
            job_type=job.get("job_type", "full_time"),
        )

        matches.append(JobMatch(
            job=job,
            skill_match_score=skill_score,
            trust_fit_score=trust_score_val,
            final_score=final_score,
            matching_skills=matching_skills,
            missing_skills=missing_skills,
            skill_match_pct=skill_pct,
            trust_fit_label=trust_label,
            recommendation=recommendation,
        ))

    # Sort by final_score descending
    matches.sort(key=lambda m: m.final_score, reverse=True)

    logger.info(
        "Matched %d/%d jobs for trust_score=%d, skills=%s",
        len(matches[:limit]), len(jobs), profile.trust_score, profile.skills[:5]
    )

    return matches[:limit]


# ─── Serialization for API Response ──────────────────────────────────────────

def serialize_match(match: JobMatch) -> dict:
    """Convert a JobMatch into a JSON-serializable dict for the Next.js API."""
    job = match.job
    return {
        # Core job info
        "id":               job.get("id"),
        "title":            job.get("title"),
        "company":          job.get("company"),
        "company_type":     job.get("company_type"),
        "city":             job.get("city"),
        "is_remote":        job.get("is_remote", False),
        "bfsi_sub_sector":  job.get("bfsi_sub_sector"),
        "job_function":     job.get("job_function"),
        "job_type":         job.get("job_type"),
        "is_fresher_role":  job.get("is_fresher_role", False),
        "is_internship":    job.get("is_internship", False),
        "salary_min":       job.get("salary_min"),
        "salary_max":       job.get("salary_max"),
        "stipend_min":      job.get("stipend_min"),
        "stipend_max":      job.get("stipend_max"),
        "salary_raw":       job.get("salary_raw"),
        "apply_url":        job.get("apply_url"),
        "posted_at":        job.get("posted_at"),
        "deadline":         job.get("deadline"),
        "min_trust_score":  job.get("min_trust_score"),
        "description":      (job.get("description") or "")[:300],  # Truncate for list view
        "required_skills":  job.get("required_skills", [])[:8],    # Limit for display
        "source":           job.get("source"),

        # Match scores
        "match": {
            "final_score":       round(match.final_score * 100, 1),
            "skill_match_pct":   match.skill_match_pct,
            "trust_fit_label":   match.trust_fit_label,
            "matching_skills":   match.matching_skills[:6],
            "missing_skills":    match.missing_skills[:5],
            "recommendation":    match.recommendation,
        }
    }


def get_sector_insights(
    profile: UserProfile,
    all_matches: list[JobMatch],
) -> dict:
    """
    Generate sector-level insights from matching results.
    Shows user which BFSI sub-sectors they're most aligned with.
    """
    sector_scores: dict[str, list[float]] = {}
    for match in all_matches:
        sector = match.job.get("bfsi_sub_sector", "banking")
        sector_scores.setdefault(sector, []).append(match.final_score)

    sector_insights = []
    for sector, scores in sector_scores.items():
        avg_score = sum(scores) / len(scores)
        sector_insights.append({
            "sector":    sector,
            "avg_match": round(avg_score * 100, 1),
            "job_count": len(scores),
        })

    sector_insights.sort(key=lambda x: x["avg_match"], reverse=True)

    # Skills to add for better matching
    all_missing = {}
    for match in all_matches[:20]:
        for skill in match.missing_skills:
            all_missing[skill] = all_missing.get(skill, 0) + 1
    top_missing = sorted(all_missing.items(), key=lambda x: x[1], reverse=True)[:5]

    return {
        "best_sector":       sector_insights[0]["sector"] if sector_insights else None,
        "sector_breakdown":  sector_insights[:5],
        "skills_to_add":     [{"skill": s, "would_unlock": c} for s, c in top_missing],
        "total_matches":     len(all_matches),
    }
