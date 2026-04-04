"""
scrapers/sources/career_pages.py
— Scrapes company career pages directly using Firecrawl.
  These are the highest-quality, most reliable job sources.
"""
from __future__ import annotations

import logging
import time
from typing import Any

from config import COMPANY_CAREER_PAGES, REQUEST_DELAY_SECONDS, MAX_JOBS_PER_SOURCE
from scrapers.firecrawl_scraper import (
    crawl_career_page,
    scrape_job_detail,
    extract_jobs_from_url,
)

logger = logging.getLogger(__name__)


def scrape_all_career_pages(
    existing_urls: set[str] | None = None,
    limit_companies: int | None = None,
) -> list[tuple[dict[str, Any], str, str]]:
    """
    Scrape all configured company career pages.
    Returns list of (raw_job_dict, source_url, company_type) tuples.
    """
    existing_urls = existing_urls or set()
    all_results: list[tuple[dict[str, Any], str, str]] = []

    companies = COMPANY_CAREER_PAGES[:limit_companies] if limit_companies else COMPANY_CAREER_PAGES
    logger.info("Scraping %d company career pages...", len(companies))

    for company_config in companies:
        company_name = company_config["company"]
        base_url     = company_config["url"]
        company_type = company_config["type"]

        logger.info("─── %s (%s) ───", company_name, base_url)

        try:
            # Strategy 1: Try direct extraction from the career page
            # (works well for simpler career pages where all jobs are listed)
            direct_jobs = extract_jobs_from_url(base_url)

            if direct_jobs:
                for job in direct_jobs[:MAX_JOBS_PER_SOURCE]:
                    source_url = job.get("apply_url") or job.get("_source_url") or base_url
                    if source_url not in existing_urls:
                        job["company_name"] = job.get("company_name") or company_name
                        all_results.append((job, source_url, company_type))
                logger.info("  Direct extract: %d jobs from %s", len(direct_jobs), company_name)

            else:
                # Strategy 2: Crawl the career page to find individual job URLs
                logger.info("  Direct extract returned 0 — trying crawl...")
                job_urls = crawl_career_page(base_url, max_pages=5)
                new_urls = [u for u in job_urls if u not in existing_urls][:MAX_JOBS_PER_SOURCE]

                for url in new_urls:
                    job_data = scrape_job_detail(url)
                    if job_data:
                        job_data["company_name"] = job_data.get("company_name") or company_name
                        job_data["_source_url"] = url
                        all_results.append((job_data, url, company_type))
                    time.sleep(REQUEST_DELAY_SECONDS)

                logger.info("  Crawl: %d jobs from %s", len(new_urls), company_name)

        except Exception as e:
            logger.error("Failed to scrape %s: %s", company_name, e)

        time.sleep(REQUEST_DELAY_SECONDS)

    logger.info("Total from career pages: %d jobs", len(all_results))
    return all_results
