"""
main.py — BFSI Job Scraper Pipeline Entry Point

Usage:
    python main.py seed          # Full initial scrape of all sources
    python main.py update        # Incremental update (add new, mark stale)
    python main.py stats         # Show DB statistics
    python main.py test-match    # Test job matching with a sample profile
    python main.py schedule      # Run continuous scheduled updates

Options:
    --source    Specific source: career_pages | naukri | internshala | exa | all (default: all)
    --limit     Max jobs per source (default from config)
    --dry-run   Don't write to DB, just print what would be inserted
    --verbose   Verbose logging
"""
from __future__ import annotations

import logging
import sys
import time
from typing import Optional

import click
from rich.console import Console
from rich.table import Table
from rich.progress import Progress, SpinnerColumn, TextColumn
from rich import print as rprint

from config import MAX_JOBS_PER_SOURCE
from database.supabase_client import (
    upsert_jobs_batch,
    get_existing_source_urls,
    mark_stale_jobs_inactive,
    get_stats,
)
from processors.normalizer import normalize_job
from scrapers.exa_scraper import scrape_via_exa
from scrapers.sources.career_pages import scrape_all_career_pages
from scrapers.sources.naukri_internshala import scrape_naukri, scrape_internshala

console = Console()


# ─── Logging Setup ────────────────────────────────────────────────────────────

def setup_logging(verbose: bool = False) -> None:
    level = logging.DEBUG if verbose else logging.INFO
    logging.basicConfig(
        level=level,
        format="%(asctime)s [%(levelname)s] %(name)s — %(message)s",
        datefmt="%H:%M:%S",
    )
    # Silence noisy third-party loggers
    for lib in ["httpx", "httpcore", "urllib3", "supabase"]:
        logging.getLogger(lib).setLevel(logging.WARNING)


# ─── Core Pipeline ────────────────────────────────────────────────────────────

def run_pipeline(
    sources: list[str],
    dry_run: bool = False,
    limit: Optional[int] = None,
) -> dict:
    """
    Orchestrate the full scraping pipeline.
    Returns summary stats dict.
    """
    limit = limit or MAX_JOBS_PER_SOURCE
    stats = {"scraped": 0, "normalized": 0, "upserted": 0, "skipped": 0, "errors": 0}

    console.print("\n[bold cyan]━━━ QuestGuard BFSI Job Scraper ━━━[/bold cyan]")
    console.print(f"  Sources: [yellow]{', '.join(sources)}[/yellow]")
    console.print(f"  Dry run: [yellow]{dry_run}[/yellow]")
    console.print(f"  Limit per source: [yellow]{limit}[/yellow]\n")

    # Step 1: Fetch existing URLs for deduplication
    with console.status("[bold]Loading existing job URLs from DB...[/bold]"):
        existing_urls = get_existing_source_urls()
    console.print(f"[dim]Loaded {len(existing_urls):,} existing job URLs for dedup[/dim]\n")

    # ── Collect raw jobs from all sources ─────────────────────────────────────
    all_raw_jobs: list[tuple[dict, str, str]] = []   # (raw, source_url, company_type)

    if "career_pages" in sources or "all" in sources:
        console.print("[bold blue]► Scraping Company Career Pages...[/bold blue]")
        results = scrape_all_career_pages(existing_urls=existing_urls)
        all_raw_jobs.extend(results)
        console.print(f"  [green]✓[/green] Career Pages: {len(results)} raw jobs collected\n")

    if "naukri" in sources or "all" in sources:
        console.print("[bold blue]► Scraping Naukri BFSI Listings...[/bold blue]")
        results = scrape_naukri(existing_urls=existing_urls)
        all_raw_jobs.extend(results)
        console.print(f"  [green]✓[/green] Naukri: {len(results)} raw jobs collected\n")

    if "internshala" in sources or "all" in sources:
        console.print("[bold blue]► Scraping Internshala BFSI Internships...[/bold blue]")
        results = scrape_internshala(existing_urls=existing_urls)
        all_raw_jobs.extend(results)
        console.print(f"  [green]✓[/green] Internshala: {len(results)} internships collected\n")

    if "exa" in sources or "all" in sources:
        console.print("[bold blue]► Discovering Jobs via Exa AI Search...[/bold blue]")
        raw_exa = scrape_via_exa(existing_urls=existing_urls, max_results=limit)
        # Exa returns raw dicts without source_url in tuples — wrap them
        for job in raw_exa:
            src_url = job.get("_source_url", "")
            if src_url:
                all_raw_jobs.append((job, src_url, ""))
        console.print(f"  [green]✓[/green] Exa: {len(raw_exa)} jobs discovered\n")

    stats["scraped"] = len(all_raw_jobs)

    if not all_raw_jobs:
        console.print("[yellow]⚠ No raw jobs collected. Check API keys and sources.[/yellow]")
        return stats

    # ── Normalize + Classify ───────────────────────────────────────────────────
    console.print(f"[bold blue]► Normalizing {len(all_raw_jobs)} raw jobs...[/bold blue]")
    normalized_jobs: list[dict] = []

    with Progress(
        SpinnerColumn(),
        TextColumn("[progress.description]{task.description}"),
        console=console,
    ) as progress:
        task = progress.add_task("Normalizing...", total=len(all_raw_jobs))

        for raw, source_url, company_type in all_raw_jobs:
            # Determine source name
            source = _determine_source(source_url, raw)
            normalized = normalize_job(
                raw=raw,
                source=source,
                source_url=source_url,
                company_type_override=company_type or None,
            )
            if normalized:
                normalized_jobs.append(normalized)
                stats["normalized"] += 1
            else:
                stats["skipped"] += 1
            progress.advance(task)

    console.print(
        f"  [green]✓[/green] Normalized: {stats['normalized']} valid | "
        f"[yellow]Skipped: {stats['skipped']}[/yellow] (missing required fields)\n"
    )

    # ── Upsert to Supabase ────────────────────────────────────────────────────
    console.print(f"[bold blue]► Writing {len(normalized_jobs)} jobs to Supabase...[/bold blue]")
    upserted = upsert_jobs_batch(normalized_jobs, dry_run=dry_run)
    stats["upserted"] = upserted
    console.print(f"  [green]✓[/green] Upserted {upserted} records to DB\n")

    return stats


def _determine_source(url: str, raw: dict) -> str:
    """Infer the source name from the URL."""
    if not url:
        return "unknown"
    url_lower = url.lower()
    if "naukri" in url_lower:
        return "naukri"
    if "internshala" in url_lower:
        return "internshala"
    if "linkedin" in url_lower:
        return "linkedin"
    if "indeed" in url_lower:
        return "indeed"
    if raw.get("_exa_discovered"):
        return "exa_discovered"
    return "company_site"


# ─── CLI Commands ─────────────────────────────────────────────────────────────

@click.group()
@click.option("--verbose", is_flag=True, default=False, help="Enable verbose logging")
def cli(verbose: bool):
    setup_logging(verbose)


@cli.command()
@click.option("--source", default="all",
              type=click.Choice(["all", "career_pages", "naukri", "internshala", "exa"]),
              help="Source to scrape")
@click.option("--limit", type=int, default=None, help="Max jobs per source")
@click.option("--dry-run", is_flag=True, help="Preview without writing to DB")
def seed(source: str, limit: Optional[int], dry_run: bool):
    """Initial seed: scrape all BFSI jobs and populate the database."""
    sources = ["career_pages", "naukri", "internshala", "exa"] if source == "all" else [source]
    stats = run_pipeline(sources=sources, dry_run=dry_run, limit=limit)
    _print_summary(stats, dry_run)


@cli.command()
@click.option("--source", default="all",
              type=click.Choice(["all", "career_pages", "naukri", "internshala", "exa"]))
@click.option("--dry-run", is_flag=True)
def update(source: str, dry_run: bool):
    """Incremental update: add new jobs and mark stale ones inactive."""
    console.print("\n[bold cyan]Running incremental update...[/bold cyan]")

    # Mark stale jobs first
    if not dry_run:
        with console.status("Marking stale jobs..."):
            stale_count = mark_stale_jobs_inactive()
        console.print(f"[dim]Marked {stale_count} stale jobs as inactive[/dim]")

    sources = ["career_pages", "naukri", "internshala", "exa"] if source == "all" else [source]
    stats = run_pipeline(sources=sources, dry_run=dry_run)
    _print_summary(stats, dry_run)


@cli.command()
def stats():
    """Show database statistics."""
    console.print("\n[bold cyan]━━━ BFSI Job Database Stats ━━━[/bold cyan]\n")
    with console.status("Fetching stats from Supabase..."):
        db_stats = get_stats()

    console.print(f"  Total active jobs: [bold green]{db_stats.get('total_active', 0):,}[/bold green]\n")

    table = Table(title="Jobs by BFSI Sub-Sector", show_header=True, header_style="bold cyan")
    table.add_column("Sub-Sector", style="yellow")
    table.add_column("Total", justify="right")
    table.add_column("Fresher Roles", justify="right", style="green")
    table.add_column("Internships", justify="right", style="blue")
    table.add_column("Avg Min Trust Score", justify="right")

    for row in db_stats.get("by_sector", []):
        table.add_row(
            row.get("bfsi_sub_sector", "—"),
            str(row.get("total_jobs", 0)),
            str(row.get("fresher_jobs", 0)),
            str(row.get("internships", 0)),
            f"{row.get('avg_min_trust_score', 0):.0f}",
        )

    console.print(table)


@cli.command("test-match")
@click.option("--trust-score", default=72, type=int, help="User Trust Score (0-100)")
@click.option("--skills", default="python,sql,excel,data analysis", help="Comma-separated skills")
@click.option("--tier", default="Strong", help="Trust Score tier")
@click.option("--limit", default=5, type=int, help="Number of top matches to show")
def test_match(trust_score: int, skills: str, tier: str, limit: int):
    """Test job matching with a sample QuestGuard Trust Score profile."""
    from matching.trust_matcher import UserProfile, match_jobs_to_profile, serialize_match

    profile = UserProfile(
        trust_score=trust_score,
        tier=tier,
        skills=[s.strip() for s in skills.split(",")],
    )

    console.print(f"\n[bold cyan]Testing job match for:[/bold cyan]")
    console.print(f"  Trust Score: [bold green]{trust_score}[/bold green] ({tier})")
    console.print(f"  Skills: [yellow]{', '.join(profile.skills)}[/yellow]\n")

    with console.status("Matching against job database..."):
        matches = match_jobs_to_profile(profile, limit=limit)

    if not matches:
        console.print("[yellow]No matches found. Is the database seeded? Run: python main.py seed[/yellow]")
        return

    for i, match in enumerate(matches, 1):
        m = serialize_match(match)
        console.print(f"[bold]#{i}[/bold] [green]{m['title']}[/green] @ [cyan]{m['company']}[/cyan]")
        console.print(f"     Score: [bold]{m['match']['final_score']:.1f}/100[/bold] | "
                      f"Skills: {m['match']['skill_match_pct']}% | "
                      f"Trust: {m['match']['trust_fit_label']} | "
                      f"Sector: {m['bfsi_sub_sector']}")
        if m['match']['matching_skills']:
            console.print(f"     ✅ Matching: [green]{', '.join(m['match']['matching_skills'][:4])}[/green]")
        if m['match']['missing_skills']:
            console.print(f"     📚 Missing: [yellow]{', '.join(m['match']['missing_skills'][:3])}[/yellow]")
        console.print(f"     💡 {m['match']['recommendation']}\n")


@cli.command()
@click.option("--interval-hours", default=24, type=int, help="Update interval in hours")
def schedule(interval_hours: int):
    """Run continuous scheduled updates every N hours."""
    console.print(f"\n[bold cyan]Starting scheduled updater (every {interval_hours}h)...[/bold cyan]")
    import schedule as sched

    def run_update():
        console.print(f"\n[dim]Running scheduled update at {_now()}...[/dim]")
        mark_stale_jobs_inactive()
        run_pipeline(sources=["career_pages", "naukri", "internshala", "exa"])

    sched.every(interval_hours).hours.do(run_update)
    run_update()  # Run immediately on start

    while True:
        sched.run_pending()
        time.sleep(60)


# ─── Helpers ─────────────────────────────────────────────────────────────────

def _print_summary(stats: dict, dry_run: bool) -> None:
    prefix = "[DRY RUN] " if dry_run else ""
    console.print(f"\n[bold green]━━━ {prefix}Pipeline Complete ━━━[/bold green]")
    console.print(f"  Scraped:    {stats['scraped']:>5}")
    console.print(f"  Normalized: {stats['normalized']:>5}")
    console.print(f"  Upserted:   {stats['upserted']:>5}  {'← [dim]not written (dry run)[/dim]' if dry_run else ''}")
    console.print(f"  Skipped:    {stats['skipped']:>5}  [dim](missing required fields)[/dim]")
    console.print(f"  Errors:     {stats['errors']:>5}\n")


def _now() -> str:
    from datetime import datetime, timezone
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")


if __name__ == "__main__":
    cli()
