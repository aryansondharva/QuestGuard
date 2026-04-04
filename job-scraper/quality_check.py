"""
quality_check.py — Run this BEFORE seeding the main database.

This script:
1. Tests Firecrawl + Exa API connectivity
2. Scrapes a SMALL sample (3-5 real jobs per source)  
3. Runs them through the full normalization + classification pipeline
4. Prints a detailed quality report — NO database writes

Usage:
    python quality_check.py                    # Test all sources, print report
    python quality_check.py --source exa       # Test only Exa
    python quality_check.py --source firecrawl # Test only Firecrawl
    python quality_check.py --save             # Also save results to quality_output.json
"""
from __future__ import annotations

import json
import sys
import time
import logging
from datetime import datetime, timezone

import click
from rich.console import Console
from rich.table import Table
from rich.panel import Panel
from rich import print as rprint

# Setup logging before any imports that use logging
logging.basicConfig(level=logging.WARNING)  # Quiet for clean output

console = Console()


def check_env() -> bool:
    """Verify .env file and API keys are configured."""
    import os
    from dotenv import load_dotenv
    load_dotenv()

    issues = []
    if not os.getenv("FIRECRAWL_API_KEY", "").startswith("fc-"):
        issues.append("FIRECRAWL_API_KEY missing or invalid (should start with 'fc-')")
    if not os.getenv("EXA_API_KEY"):
        issues.append("EXA_API_KEY missing")
    if not os.getenv("SUPABASE_URL"):
        issues.append("SUPABASE_URL missing (needed for full pipeline, not for quality check)")

    if issues:
        console.print("\n[bold red]⚠ Environment Issues:[/bold red]")
        for issue in issues:
            console.print(f"  [red]•[/red] {issue}")
        if "FIRECRAWL_API_KEY" in issues[0] or "EXA_API_KEY" in issues[0]:
            console.print("\n[yellow]Copy .env.example → .env and fill in your API keys.[/yellow]")
            console.print("[dim]Firecrawl: https://firecrawl.dev  |  Exa: https://exa.ai[/dim]\n")
            return False
    return True


# ─── Test Specific URLs (controlled sample) ──────────────────────────────────

# These are known-good public BFSI job pages for testing
TEST_URLS = {
    "company_career": [
        "https://zerodha.com/careers/",
        "https://groww.in/careers",
        "https://razorpay.com/jobs/",
    ],
    "naukri": [
        "https://www.naukri.com/banking-jobs-for-freshers",
    ],
    "internshala": [
        "https://internshala.com/internships/finance-internship/",
        "https://internshala.com/internships/banking-internship/",
    ],
    "exa_queries": [
        "finance analyst fresher job India 2025 apply",
        "banking operations fresher hiring Mumbai 2025",
        "fintech KYC compliance analyst fresher India",
    ],
}


def test_firecrawl(urls: list[str], max_per_url: int = 3) -> list[dict]:
    """Test Firecrawl extraction on a few URLs."""
    from scrapers.firecrawl_scraper import extract_jobs_from_url

    results = []
    for url in urls[:2]:  # Test max 2 URLs for quality check
        console.print(f"  [dim]Testing URL: {url[:70]}[/dim]")
        try:
            jobs = extract_jobs_from_url(url)
            for job in jobs[:max_per_url]:
                job["_test_source_url"] = url
                results.append(job)
            console.print(f"  [green]✓[/green] Got {len(jobs)} jobs from {url.split('/')[2]}")
        except Exception as e:
            console.print(f"  [red]✗[/red] Failed: {e}")
        time.sleep(2)
    return results


def test_exa(queries: list[str]) -> list[dict]:
    """Test Exa discovery on a few queries."""
    from scrapers.exa_scraper import discover_job_urls, extract_job_content

    all_urls = []
    for query in queries[:2]:  # Max 2 queries for quality check
        console.print(f"  [dim]Query: '{query[:60]}'[/dim]")
        try:
            discovered = discover_job_urls(queries=[query], num_results_per_query=5, days_back=60)
            all_urls.extend(discovered[:3])
            console.print(f"  [green]✓[/green] Found {len(discovered)} URLs")
        except Exception as e:
            console.print(f"  [red]✗[/red] Failed: {e}")
        time.sleep(2)

    if not all_urls:
        return []

    # Extract content from discovered URLs
    console.print(f"  [dim]Extracting content from {len(all_urls[:4])} URLs...[/dim]")
    return extract_job_content([d["url"] for d in all_urls[:4]])


def normalize_samples(raw_jobs: list[dict], source: str) -> list[dict]:
    """Run raw jobs through the normalization pipeline."""
    from processors.normalizer import normalize_job

    normalized = []
    for raw in raw_jobs:
        source_url = raw.get("_test_source_url") or raw.get("_source_url") or raw.get("apply_url", f"test://{source}/{len(normalized)}")
        result = normalize_job(raw=raw, source=source, source_url=source_url)
        if result:
            normalized.append(result)
    return normalized


# ─── Quality Report Rendering ─────────────────────────────────────────────────

def render_quality_report(samples: list[dict], source_label: str) -> dict:
    """Print a detailed quality report for a set of normalized job records."""
    if not samples:
        console.print(f"[yellow]  No records to analyze for {source_label}[/yellow]")
        return {}

    # ── Field completeness analysis ────────────────────────────────────────────
    critical_fields   = ["title", "company", "source_url"]
    important_fields  = ["city", "bfsi_sub_sector", "job_function", "job_type", "is_fresher_role"]
    enriched_fields   = ["required_skills", "salary_raw", "description", "min_trust_score", "posted_at"]

    def pct(field: str) -> str:
        count = sum(1 for s in samples if s.get(field) not in (None, [], "", False))
        p = count / len(samples) * 100
        color = "green" if p >= 80 else ("yellow" if p >= 50 else "red")
        return f"[{color}]{p:.0f}%[/{color}]"

    # ── Completeness table ─────────────────────────────────────────────────────
    table = Table(title=f"Field Completeness — {source_label} ({len(samples)} samples)",
                  show_header=True, header_style="bold cyan", border_style="dim")
    table.add_column("Field", min_width=20)
    table.add_column("Filled", justify="center", min_width=8)
    table.add_column("Tier")

    for f in critical_fields:
        table.add_row(f, pct(f), "[red]CRITICAL[/red]")
    for f in important_fields:
        table.add_row(f, pct(f), "[yellow]IMPORTANT[/yellow]")
    for f in enriched_fields:
        table.add_row(f, pct(f), "[dim]ENRICHED[/dim]")

    console.print(table)

    # ── Skills quality ─────────────────────────────────────────────────────────
    all_skills = [skill for s in samples for skill in s.get("skill_match_tags", [])]
    avg_skills = len(all_skills) / len(samples) if samples else 0
    unique_skills = len(set(all_skills))

    console.print(f"\n  📊 Skills quality:")
    console.print(f"     Avg skills per job: [bold]{avg_skills:.1f}[/bold]")
    console.print(f"     Unique skill tags: [bold]{unique_skills}[/bold]")
    skill_color = "green" if avg_skills >= 3 else ("yellow" if avg_skills >= 1 else "red")
    console.print(f"     Rating: [{skill_color}]{'Good ✓' if avg_skills >= 3 else ('Fair ⚠' if avg_skills >= 1 else 'Poor ✗')}[/{skill_color}]")

    # ── Classification quality ──────────────────────────────────────────────────
    sectors = [s.get("bfsi_sub_sector", "unknown") for s in samples]
    from collections import Counter
    sector_dist = Counter(sectors)
    console.print(f"\n  📊 BFSI classification:")
    for sector, count in sector_dist.most_common():
        bar = "█" * count + "░" * (len(samples) - count)
        console.print(f"     {sector:<25} {bar} {count}")

    # ── Trust score distribution ───────────────────────────────────────────────
    trust_scores = [s.get("min_trust_score", 0) for s in samples]
    avg_trust = sum(trust_scores) / len(trust_scores) if trust_scores else 0
    console.print(f"\n  📊 Trust score thresholds: avg={avg_trust:.0f}, "
                  f"min={min(trust_scores)}, max={max(trust_scores)}")

    # ── Sample records ─────────────────────────────────────────────────────────
    console.print(f"\n  📋 Sample records:")
    for i, sample in enumerate(samples[:3], 1):
        skills_preview = ", ".join(sample.get("skill_match_tags", [])[:5]) or "[dim]none extracted[/dim]"
        console.print(Panel(
            f"[bold]{sample.get('title', '—')}[/bold]\n"
            f"Company:    {sample.get('company', '—')} ({sample.get('company_type', '—')})\n"
            f"Sector:     {sample.get('bfsi_sub_sector', '—')} / {sample.get('job_function', '—')}\n"
            f"Type:       {sample.get('job_type', '—')} | Fresher: {sample.get('is_fresher_role', False)}\n"
            f"Location:   {sample.get('city', sample.get('location_raw', '—'))}\n"
            f"Salary:     {sample.get('salary_raw', '—')}\n"
            f"Skills:     {skills_preview}\n"
            f"Min Trust:  {sample.get('min_trust_score', '—')}/100\n"
            f"Source URL: [dim]{(sample.get('source_url', '—'))[:80]}[/dim]",
            title=f"[dim]Sample #{i}[/dim]",
            border_style="dim",
            padding=(0, 1),
        ))

    # Quality score
    critical_pct = sum(
        1 for f in critical_fields
        for s in samples if s.get(f) not in (None, [], "")
    ) / (len(critical_fields) * len(samples)) * 100

    important_pct = sum(
        1 for f in important_fields
        for s in samples if s.get(f) not in (None, [], "")
    ) / (len(important_fields) * len(samples)) * 100

    overall_quality = critical_pct * 0.5 + important_pct * 0.3 + min(avg_skills * 10, 100) * 0.2

    q_label = "Excellent ✅" if overall_quality >= 75 else ("Good ✓" if overall_quality >= 55 else ("Fair ⚠" if overall_quality >= 35 else "Poor ✗"))
    q_color = "green" if overall_quality >= 75 else ("blue" if overall_quality >= 55 else ("yellow" if overall_quality >= 35 else "red"))
    console.print(f"\n  [bold]Overall Quality Score: [{q_color}]{overall_quality:.0f}/100 — {q_label}[/{q_color}][/bold]\n")

    return {
        "source": source_label,
        "sample_count": len(samples),
        "avg_skills_per_job": round(avg_skills, 2),
        "unique_skills": unique_skills,
        "avg_min_trust_score": round(avg_trust, 1),
        "overall_quality": round(overall_quality, 1),
        "samples": samples[:5],  # Save first 5 for inspection
    }


# ─── CLI ─────────────────────────────────────────────────────────────────────

@click.command()
@click.option("--source", default="all",
              type=click.Choice(["all", "firecrawl", "exa"]),
              help="Which scraping source to test")
@click.option("--save", is_flag=True, help="Save results to quality_output.json")
def main(source: str, save: bool):
    """Quality check for BFSI job scraping pipeline — no DB writes."""
    console.print(Panel.fit(
        "[bold cyan]BFSI Job Scraper — Quality Check[/bold cyan]\n"
        "[dim]Tests real scraping + normalization on a small sample.\n"
        "Zero database writes. Safe to run anytime.[/dim]",
        border_style="cyan"
    ))

    if not check_env():
        sys.exit(1)

    all_results = []
    start = datetime.now(timezone.utc)

    # ── Firecrawl test ─────────────────────────────────────────────────────────
    if source in ("all", "firecrawl"):
        console.print("\n[bold blue]━━ Testing Firecrawl (Company Career Pages) ━━[/bold blue]")
        raw = test_firecrawl(TEST_URLS["company_career"])
        raw += test_firecrawl(TEST_URLS["internshala"])

        if raw:
            normalized = normalize_samples(raw, "company_site")
            result = render_quality_report(normalized, "Firecrawl — Career Pages")
            if result:
                all_results.append(result)
        else:
            console.print("[yellow]  No data returned from Firecrawl[/yellow]")

    # ── Exa test ──────────────────────────────────────────────────────────────
    if source in ("all", "exa"):
        console.print("\n[bold blue]━━ Testing Exa AI Search ━━[/bold blue]")
        raw = test_exa(TEST_URLS["exa_queries"])

        if raw:
            normalized = normalize_samples(raw, "exa_discovered")
            result = render_quality_report(normalized, "Exa — Semantic Search")
            if result:
                all_results.append(result)
        else:
            console.print("[yellow]  No data returned from Exa[/yellow]")

    # ── Summary ───────────────────────────────────────────────────────────────
    elapsed = (datetime.now(timezone.utc) - start).seconds
    console.print(Panel.fit(
        f"[bold]Quality Check Complete[/bold] ({elapsed}s)\n\n" +
        "\n".join(
            f"  {r['source']:<35} Quality: [bold]{r['overall_quality']:.0f}/100[/bold]  |  "
            f"Samples: {r['sample_count']}  |  Avg skills: {r['avg_skills_per_job']}"
            for r in all_results
        ) if all_results else "  [yellow]No results — check API keys[/yellow]",
        border_style="green" if all_results else "red",
        title="Summary"
    ))

    if all_results:
        console.print("\n[bold green]► Next step:[/bold green]")
        console.print("  If quality looks good, run the full seed:")
        console.print("  [cyan]python main.py seed --dry-run[/cyan]   (preview)")
        console.print("  [cyan]python main.py seed[/cyan]              (write to DB)\n")

    # ── Save ─────────────────────────────────────────────────────────────────
    if save and all_results:
        output_path = "quality_output.json"
        with open(output_path, "w", encoding="utf-8") as f:
            json.dump(all_results, f, indent=2, default=str)
        console.print(f"[dim]Results saved to {output_path}[/dim]")


if __name__ == "__main__":
    main()
