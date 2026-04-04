"""
scrapers/sources/naukri.py + internshala.py combined
— Scrapes Naukri.com and Internshala BFSI listings using Firecrawl.
"""
from __future__ import annotations

import logging
import time
from typing import Any

from config import NAUKRI_SEARCH_URLS, INTERNSHALA_URLS, REQUEST_DELAY_SECONDS, MAX_JOBS_PER_SOURCE
from scrapers.firecrawl_scraper import extract_jobs_from_url

logger = logging.getLogger(__name__)


def scrape_naukri(
    existing_urls: set[str] | None = None,
) -> list[tuple[dict[str, Any], str, str]]:
    """
    Scrape Naukri.com BFSI fresher listings.
    Returns list of (raw_job_dict, source_url, company_type) tuples.
    """
    existing_urls = existing_urls or set()
    results: list[tuple[dict[str, Any], str, str]] = []

    logger.info("Scraping Naukri BFSI listings (%d search URLs)...", len(NAUKRI_SEARCH_URLS))

    for search_url in NAUKRI_SEARCH_URLS:
        if len(results) >= MAX_JOBS_PER_SOURCE:
            break
        try:
            jobs = extract_jobs_from_url(search_url)
            for job in jobs:
                source_url = job.get("apply_url") or job.get("_source_url") or search_url
                if source_url not in existing_urls:
                    results.append((job, source_url, ""))   # company_type detected later
            logger.info("  Naukri: %d jobs from %s", len(jobs), search_url[:60])
            time.sleep(REQUEST_DELAY_SECONDS)
        except Exception as e:
            logger.warning("Naukri scrape failed for %s: %s", search_url[:60], e)
            time.sleep(REQUEST_DELAY_SECONDS * 2)

    logger.info("Total from Naukri: %d jobs", len(results))
    return results


def scrape_internshala(
    existing_urls: set[str] | None = None,
) -> list[tuple[dict[str, Any], str, str]]:
    """
    Scrape Internshala BFSI internship listings.
    Returns list of (raw_job_dict, source_url, company_type) tuples.
    """
    existing_urls = existing_urls or set()
    results: list[tuple[dict[str, Any], str, str]] = []

    logger.info("Scraping Internshala BFSI listings (%d categories)...", len(INTERNSHALA_URLS))

    for category_url in INTERNSHALA_URLS:
        if len(results) >= MAX_JOBS_PER_SOURCE:
            break
        try:
            jobs = extract_jobs_from_url(category_url)
            for job in jobs:
                source_url = job.get("apply_url") or job.get("_source_url") or category_url
                if source_url not in existing_urls:
                    # Internshala default: these are internships
                    job["job_type"] = job.get("job_type") or "internship"
                    results.append((job, source_url, ""))
            logger.info("  Internshala: %d listings from %s", len(jobs), category_url[:60])
            time.sleep(REQUEST_DELAY_SECONDS)
        except Exception as e:
            logger.warning("Internshala scrape failed for %s: %s", category_url[:60], e)
            time.sleep(REQUEST_DELAY_SECONDS * 2)

    logger.info("Total from Internshala: %d internships", len(results))
    return results
