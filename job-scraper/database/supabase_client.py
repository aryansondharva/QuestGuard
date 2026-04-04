"""
database/supabase_client.py — Supabase connection and CRUD for job_postings
"""
from __future__ import annotations

import logging
from datetime import datetime, timedelta, timezone
from typing import Any

from supabase import create_client, Client

from config import SUPABASE_URL, SUPABASE_SERVICE_KEY, JOBS_TABLE, JOB_STALENESS_DAYS

logger = logging.getLogger(__name__)


def get_client() -> Client:
    """Return an authenticated Supabase client (service_role for write access)."""
    if not SUPABASE_URL or not SUPABASE_SERVICE_KEY:
        raise ValueError(
            "SUPABASE_URL and SUPABASE_SERVICE_KEY must be set in .env\n"
            "Get your service role key from: Supabase Dashboard → Settings → API → service_role"
        )
    return create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)


# ─── Upsert (Insert or Update) ────────────────────────────────────────────────

def upsert_job(job: dict[str, Any], dry_run: bool = False) -> dict | None:
    """
    Insert a new job or update it if source_url already exists.
    Returns the upserted row, or None on failure.
    """
    if not job.get("source_url") or not job.get("title") or not job.get("company"):
        logger.warning("Skipping job — missing required fields: %s", job.get("title"))
        return None

    if dry_run:
        logger.info("[DRY RUN] Would upsert: %s @ %s", job.get("title"), job.get("company"))
        return job

    try:
        client = get_client()
        result = (
            client.table(JOBS_TABLE)
            .upsert(job, on_conflict="source_url")
            .execute()
        )
        data = result.data
        if data:
            logger.debug("Upserted: %s @ %s", job.get("title"), job.get("company"))
            return data[0]
    except Exception as e:
        logger.error("Upsert failed for %s: %s", job.get("source_url"), e)
    return None


def upsert_jobs_batch(jobs: list[dict[str, Any]], dry_run: bool = False) -> int:
    """Upsert a batch of jobs. Returns count of successfully upserted jobs."""
    if not jobs:
        return 0

    if dry_run:
        logger.info("[DRY RUN] Would upsert %d jobs", len(jobs))
        return len(jobs)

    try:
        client = get_client()
        result = (
            client.table(JOBS_TABLE)
            .upsert(jobs, on_conflict="source_url")
            .execute()
        )
        count = len(result.data) if result.data else 0
        logger.info("Batch upserted %d/%d jobs", count, len(jobs))
        return count
    except Exception as e:
        logger.error("Batch upsert failed: %s", e)
        # Fall back to individual upserts
        success = 0
        for job in jobs:
            if upsert_job(job, dry_run):
                success += 1
        return success


# ─── Read ─────────────────────────────────────────────────────────────────────

def get_all_active_jobs(limit: int = 1000) -> list[dict]:
    """Fetch all active job postings for matching."""
    try:
        client = get_client()
        result = (
            client.table(JOBS_TABLE)
            .select("*")
            .eq("is_active", True)
            .order("created_at", desc=True)
            .limit(limit)
            .execute()
        )
        return result.data or []
    except Exception as e:
        logger.error("Failed to fetch jobs: %s", e)
        return []


def get_jobs_by_sector(sector: str, limit: int = 50) -> list[dict]:
    """Get active jobs filtered by BFSI sub-sector."""
    try:
        client = get_client()
        result = (
            client.table(JOBS_TABLE)
            .select("*")
            .eq("bfsi_sub_sector", sector)
            .eq("is_active", True)
            .order("created_at", desc=True)
            .limit(limit)
            .execute()
        )
        return result.data or []
    except Exception as e:
        logger.error("Failed to fetch jobs by sector: %s", e)
        return []


def get_job_by_id(job_id: str) -> dict | None:
    """Fetch a single job by its UUID."""
    try:
        client = get_client()
        result = (
            client.table(JOBS_TABLE)
            .select("*")
            .eq("id", job_id)
            .single()
            .execute()
        )
        return result.data
    except Exception as e:
        logger.error("Failed to fetch job %s: %s", job_id, e)
        return None


def search_jobs(
    skills: list[str] | None = None,
    sector: str | None = None,
    job_type: str | None = None,
    city: str | None = None,
    max_trust_score_threshold: int | None = None,
    is_fresher: bool | None = None,
    limit: int = 50,
) -> list[dict]:
    """
    Flexible job search with multiple optional filters.
    Skills matching uses the GIN-indexed skill_match_tags column.
    """
    try:
        client = get_client()
        query = (
            client.table(JOBS_TABLE)
            .select("*")
            .eq("is_active", True)
        )

        if sector:
            query = query.eq("bfsi_sub_sector", sector)
        if job_type:
            query = query.eq("job_type", job_type)
        if city:
            query = query.ilike("city", f"%{city}%")
        if is_fresher is not None:
            query = query.eq("is_fresher_role", is_fresher)
        if max_trust_score_threshold is not None:
            query = query.lte("min_trust_score", max_trust_score_threshold)
        if skills:
            # PostgreSQL overlaps operator `&&` for array intersection
            query = query.overlaps("skill_match_tags", skills)

        result = query.order("created_at", desc=True).limit(limit).execute()
        return result.data or []
    except Exception as e:
        logger.error("Search failed: %s", e)
        return []


# ─── Maintenance ──────────────────────────────────────────────────────────────

def mark_stale_jobs_inactive() -> int:
    """
    Mark jobs older than JOB_STALENESS_DAYS as inactive.
    Called during update runs to clean up expired postings.
    Returns count of deactivated jobs.
    """
    cutoff = datetime.now(timezone.utc) - timedelta(days=JOB_STALENESS_DAYS)
    try:
        client = get_client()
        result = (
            client.table(JOBS_TABLE)
            .update({"is_active": False})
            .lt("scraped_at", cutoff.isoformat())
            .eq("is_active", True)
            .execute()
        )
        count = len(result.data) if result.data else 0
        logger.info("Marked %d stale jobs as inactive", count)
        return count
    except Exception as e:
        logger.error("Failed to mark stale jobs: %s", e)
        return 0


def get_existing_source_urls() -> set[str]:
    """Return a set of all currently known source_urls (for fast dedup checking)."""
    try:
        client = get_client()
        result = (
            client.table(JOBS_TABLE)
            .select("source_url")
            .execute()
        )
        return {row["source_url"] for row in (result.data or [])}
    except Exception as e:
        logger.error("Failed to fetch existing URLs: %s", e)
        return set()


def get_stats() -> dict:
    """Return a summary of the job database state."""
    try:
        client = get_client()
        result = client.table("job_stats").select("*").execute()
        total_result = (
            client.table(JOBS_TABLE)
            .select("id", count="exact")
            .eq("is_active", True)
            .execute()
        )
        return {
            "total_active": total_result.count or 0,
            "by_sector": result.data or [],
        }
    except Exception as e:
        logger.error("Failed to get stats: %s", e)
        return {"total_active": 0, "by_sector": []}
