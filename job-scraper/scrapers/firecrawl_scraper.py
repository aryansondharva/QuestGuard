"""
scrapers/firecrawl_scraper.py
— Uses Firecrawl API to extract structured job data from URLs.
  Handles career pages, Naukri, and Internshala listings.
"""
from __future__ import annotations

import logging
import time
from typing import Any

from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type

from config import (
    FIRECRAWL_API_KEY,
    FIRECRAWL_JOB_SCHEMA,
    FIRECRAWL_EXTRACTION_PROMPT,
    REQUEST_DELAY_SECONDS,
)

logger = logging.getLogger(__name__)


def _get_client():
    """Lazy import and init Firecrawl client."""
    if not FIRECRAWL_API_KEY:
        raise ValueError("FIRECRAWL_API_KEY not set in .env")
    from firecrawl import FirecrawlApp
    return FirecrawlApp(api_key=FIRECRAWL_API_KEY)


# ─── Single URL Extraction ────────────────────────────────────────────────────

@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=2, max=10),
    retry=retry_if_exception_type(Exception),
)
def extract_jobs_from_url(url: str) -> list[dict[str, Any]]:
    """
    Use Firecrawl's /extract endpoint to pull structured job data from a URL.
    Returns a list of job dicts (even if only 1 job on page).
    """
    app = _get_client()

    try:
        result = app.extract(
            urls=[url],
            params={
                "prompt": FIRECRAWL_EXTRACTION_PROMPT,
                "schema": {
                    "type": "object",
                    "properties": {
                        "jobs": {
                            "type": "array",
                            "items": {
                                "type": "object",
                                "properties": FIRECRAWL_JOB_SCHEMA["properties"],
                            }
                        }
                    }
                }
            }
        )

        if not result or not isinstance(result, dict):
            return []

        # Handle both { jobs: [...] } and direct list responses
        data = result.get("data", result)
        if isinstance(data, dict):
            jobs = data.get("jobs", [])
        elif isinstance(data, list):
            jobs = data
        else:
            logger.warning("Unexpected Firecrawl response structure from %s", url)
            return []

        logger.info("Extracted %d jobs from %s", len(jobs), url)
        return jobs if isinstance(jobs, list) else []

    except Exception as e:
        logger.warning("Firecrawl extract failed for %s: %s", url, e)
        raise


# ─── Scrape a Single Job Detail Page ─────────────────────────────────────────

def scrape_job_detail(url: str) -> dict[str, Any] | None:
    """
    Scrape a single job listing detail page and return structured dict.
    Used for individual job URLs discovered by the crawler or Exa.
    """
    app = _get_client()

    try:
        result = app.scrape_url(
            url=url,
            params={
                "formats": ["extract"],
                "extract": {
                    "prompt": "Extract all job posting details from this page. Return a single job object.",
                    "schema": FIRECRAWL_JOB_SCHEMA,
                }
            }
        )

        if not result:
            return None

        # The extract result is under result['extract']
        if isinstance(result, dict) and "extract" in result:
            return result["extract"]
        return None

    except Exception as e:
        logger.warning("Job detail scrape failed for %s: %s", url, e)
        return None


# ─── Crawl a Career Page for Job URLs ────────────────────────────────────────

def crawl_career_page(base_url: str, max_pages: int = 5) -> list[str]:
    """
    Crawl a company career page to discover individual job listing URLs.
    Returns a list of job detail page URLs.
    """
    app = _get_client()

    try:
        result = app.crawl_url(
            url=base_url,
            params={
                "limit": max_pages * 20,    # Max pages to crawl
                "maxDepth": 3,
                "excludePaths": [
                    "*/blog/*", "*/news/*", "*/about/*", "*/team/*",
                    "*/press/*", "*/legal/*", "*/privacy/*",
                ],
                "onlyMainContent": True,
            }
        )

        if not result or not isinstance(result, dict):
            return []

        docs = result.get("data", [])
        if not isinstance(docs, list):
            return []

        # Filter for pages that look like job listings
        job_urls = []
        for doc in docs:
            url = doc.get("metadata", {}).get("sourceURL", "")
            if url and _looks_like_job_url(url):
                job_urls.append(url)

        # Deduplicate and return
        seen = set()
        unique_urls = []
        for u in job_urls:
            if u not in seen:
                seen.add(u)
                unique_urls.append(u)

        logger.info("Discovered %d job URLs from %s", len(unique_urls), base_url)
        return unique_urls

    except Exception as e:
        logger.warning("Career page crawl failed for %s: %s", base_url, e)
        return []


def _looks_like_job_url(url: str) -> bool:
    """Heuristic to decide if a URL is a job listing (not a nav page)."""
    url_lower = url.lower()
    positive_signals = [
        "/job", "/career", "/opening", "/position", "/vacancy",
        "/apply", "/role", "/listing", "/hire",
    ]
    negative_signals = [
        "/about", "/blog", "/news", "/press", "/team", "/contact",
        "/legal", "/privacy", "/terms", "/home", "/#",
    ]
    has_positive = any(s in url_lower for s in positive_signals)
    has_negative = any(s in url_lower for s in negative_signals)
    return has_positive and not has_negative


# ─── Batch Processing ─────────────────────────────────────────────────────────

def scrape_urls_batch(
    urls: list[str],
    existing_urls: set[str] | None = None,
    delay: float = REQUEST_DELAY_SECONDS,
) -> list[dict[str, Any]]:
    """
    Scrape a batch of job detail URLs with rate limiting.
    Skips URLs already in the database (dedup using existing_urls set).
    Returns list of raw job dicts.
    """
    existing_urls = existing_urls or set()
    results = []

    new_urls = [u for u in urls if u not in existing_urls]
    logger.info("Scraping %d new URLs (%d already in DB)", len(new_urls), len(urls) - len(new_urls))

    for i, url in enumerate(new_urls, 1):
        try:
            job_data = scrape_job_detail(url)
            if job_data:
                job_data["_source_url"] = url  # Track origin URL
                results.append(job_data)
                logger.debug("[%d/%d] ✅ %s", i, len(new_urls), url[:80])
            else:
                logger.debug("[%d/%d] ❌ No data: %s", i, len(new_urls), url[:80])

            time.sleep(delay)
        except Exception as e:
            logger.warning("[%d/%d] Error scraping %s: %s", i, len(new_urls), url[:80], e)
            time.sleep(delay * 2)  # Extra delay after error

    logger.info("Scraped %d/%d URLs successfully", len(results), len(new_urls))
    return results
