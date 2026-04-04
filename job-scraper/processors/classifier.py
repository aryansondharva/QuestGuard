"""
processors/classifier.py
— Classifies raw scraped job data into BFSI taxonomy
  and computes min_trust_score for each role.
"""
from __future__ import annotations
import re

from config import (
    BFSI_SECTOR_KEYWORDS,
    JOB_FUNCTION_KEYWORDS,
    ROLE_TRUST_MINIMUMS,
)


# ─── BFSI Sub-sector Detection ────────────────────────────────────────────────

def detect_bfsi_sector(title: str, description: str = "", company: str = "") -> str:
    """
    Returns the most likely bfsi_sub_sector string for this job.
    Checks title first (higher weight), then description.
    """
    combined = f"{title} {company} {description}".lower()
    scores: dict[str, int] = {}

    for sector, keywords in BFSI_SECTOR_KEYWORDS.items():
        score = 0
        for kw in keywords:
            if kw in title.lower():
                score += 3        # Title match = 3x weight
            elif kw in combined:
                score += 1        # Description match = 1x weight
        if score > 0:
            scores[sector] = score

    if not scores:
        return "banking"  # Safe default for BFSI platform

    return max(scores, key=lambda k: scores[k])


# ─── Job Function Detection ───────────────────────────────────────────────────

def detect_job_function(title: str, description: str = "") -> str:
    """Returns the job_function category for this role."""
    combined = f"{title} {description}".lower()
    scores: dict[str, int] = {}

    for function, keywords in JOB_FUNCTION_KEYWORDS.items():
        score = sum(
            2 if kw in title.lower() else (1 if kw in combined else 0)
            for kw in keywords
        )
        if score > 0:
            scores[function] = score

    if not scores:
        return "analyst"  # Generic default
    return max(scores, key=lambda k: scores[k])


# ─── Job Type Detection ───────────────────────────────────────────────────────

def detect_job_type(title: str, description: str = "", raw_type: str = "") -> str:
    """Returns 'internship' | 'full_time' | 'part_time' | 'contract'."""
    combined = f"{title} {raw_type} {description}".lower()

    if any(kw in combined for kw in ["intern", "internship", "apprentice", "trainee program"]):
        return "internship"
    if any(kw in combined for kw in ["contract", "freelance", "consultant", "project basis"]):
        return "contract"
    if any(kw in combined for kw in ["part time", "part-time", "hourly", "weekend"]):
        return "part_time"
    return "full_time"


# ─── Fresher Detection ────────────────────────────────────────────────────────

def is_fresher_role(title: str, description: str = "", experience_raw: str = "") -> bool:
    """Returns True if this job is suitable for a fresher (0-2 years experience)."""
    combined = f"{title} {experience_raw} {description}".lower()
    FRESHER_SIGNALS = [
        "fresher", "fresh graduate", "0 year", "0-1 year", "0-2 year",
        "no experience", "entry level", "entry-level", "campus hire",
        "campus recruitment", "graduate trainee", "management trainee",
        "trainee", "associate trainee", "junior",
    ]
    return any(sig in combined for sig in FRESHER_SIGNALS)


# ─── Company Type Detection ───────────────────────────────────────────────────

KNOWN_COMPANY_TYPES: dict[str, str] = {
    # Banks
    "hdfc":        "bank", "axis":        "bank", "icici":       "bank",
    "kotak":       "bank", "sbi":         "bank", "yes bank":    "bank",
    "indusind":    "bank", "rbl":         "bank", "idfc":        "bank",
    "federal bank":"bank", "bandhan":     "bank",
    # Fintechs
    "razorpay":    "fintech", "phonepe":   "fintech", "paytm":    "fintech",
    "groww":       "fintech", "cred":      "fintech", "bharatpe": "fintech",
    "jupiter":     "fintech", "slice":     "fintech", "navi":     "fintech",
    "fi money":    "fintech", "open":      "fintech", "cashfree": "fintech",
    "instamojo":   "fintech", "lendingkart":"fintech","faircent":  "fintech",
    # Insurance
    "policybazaar":"insurance", "acko":    "insurance", "digit":  "insurance",
    "hdfc life":   "insurance", "lic":     "insurance", "icici lombard":"insurance",
    # Brokerages
    "zerodha":     "brokerage", "upstox":  "brokerage", "angel one":"brokerage",
    "fyers":       "brokerage", "5paisa":  "brokerage", "iifl":    "brokerage",
    # NBFCs
    "bajaj finance":"nbfc", "muthoot":    "nbfc", "shriram":  "nbfc",
    "mahindra finance":"nbfc", "manappuram":"nbfc",
    # Asset Managers
    "sbi mutual":  "mutual_fund", "hdfc amc":"mutual_fund", "nippon":"mutual_fund",
}

def detect_company_type(company: str, description: str = "") -> str:
    """Returns company type based on known company names or description signals."""
    lower = company.lower()
    for name, ctype in KNOWN_COMPANY_TYPES.items():
        if name in lower:
            return ctype

    # Fallback: infer from description
    desc = description.lower()
    if any(kw in desc for kw in ["insurance", "actuarial", "claims"]):
        return "insurance"
    if any(kw in desc for kw in ["fintech", "neobank", "payment gateway", "upi"]):
        return "fintech"
    if any(kw in desc for kw in ["mutual fund", "amc", "nav", "nfo"]):
        return "mutual_fund"
    return "bank"  # Default


# ─── Salary Parsing ───────────────────────────────────────────────────────────

def parse_salary(salary_raw: str, is_internship: bool = False) -> tuple[int | None, int | None]:
    """
    Parse salary/stipend string into (min, max) in INR.
    Handles formats: ₹6-8 LPA, 6 to 8 lakhs, ₹15,000/month, 15k-25k/month
    Returns (salary_min, salary_max) as integers.
    For full-time: Annual CTC. For internships: Monthly stipend.
    """
    if not salary_raw:
        return None, None

    text = salary_raw.lower().replace(",", "").replace("₹", "").replace("inr", "").strip()

    # Extract numbers
    numbers = re.findall(r"\d+(?:\.\d+)?", text)
    if not numbers:
        return None, None

    nums = [float(n) for n in numbers[:2]]

    # Determine multiplier
    if "lpa" in text or "lakh" in text or "lac" in text or "l p.a" in text:
        multiplier = 100_000  # Lakhs
    elif "cr" in text or "crore" in text:
        multiplier = 10_000_000
    elif "/month" in text or "month" in text or "monthly" in text or "stipend" in text:
        multiplier = 1  # Already monthly
    elif "k" in text and not "lakh" in text:
        multiplier = 1_000
    else:
        multiplier = 100_000  # Default to lakhs for BFSI context

    min_val = int(nums[0] * multiplier) if nums else None
    max_val = int(nums[1] * multiplier) if len(nums) > 1 else min_val

    return min_val, max_val


# ─── Trust Score Minimum Computation ──────────────────────────────────────────

def compute_min_trust_score(
    job_function: str,
    bfsi_sector: str,
    experience_level: str,
    is_fresher: bool,
    is_internship: bool,
    company_type: str,
) -> int:
    """
    Compute the recommended minimum Trust Score (0–100) for this role.

    Logic:
    - Internships start low (0-30) — any engaged student can apply
    - Entry-level starts at 20-50 based on domain complexity
    - Tech roles at top fintechs require higher scores
    - Risk/compliance requires proven skills → higher bar
    - Simple ops/sales roles are accessible to lower scorers
    """
    # Base score from role type
    if is_internship:
        base = ROLE_TRUST_MINIMUMS["internship_basic"]
    elif is_fresher:
        if job_function == "operations":
            base = ROLE_TRUST_MINIMUMS["operations_entry"]
        elif job_function == "sales":
            base = ROLE_TRUST_MINIMUMS["sales_entry"]
        elif job_function in ("credit_risk", "compliance"):
            base = ROLE_TRUST_MINIMUMS["credit_trainee"]
        elif job_function == "analyst":
            base = ROLE_TRUST_MINIMUMS["analyst_junior"]
        elif job_function == "technology":
            base = ROLE_TRUST_MINIMUMS["tech_fintech"]
        elif job_function == "investment":
            base = ROLE_TRUST_MINIMUMS["research_analyst"]
        else:
            base = ROLE_TRUST_MINIMUMS["operations_entry"]
    else:
        base = ROLE_TRUST_MINIMUMS["analyst_mid"]

    # Sector modifier
    sector_modifier: dict[str, int] = {
        "fintech":             +5,   # Fintechs value tech-savvy candidates
        "capital_markets":    +10,   # High-finance roles expect strong profiles
        "risk_and_compliance": +8,   # Regulatory roles need demonstrated rigor
        "bfsi_tech":          +10,   # Tech roles in BFSI demand real skills
        "banking":             +0,
        "insurance":           -5,   # Insurance tends to be more accessible
        "credit_and_lending":  +3,
        "banking_operations": -10,   # Ops roles most accessible
    }
    base += sector_modifier.get(bfsi_sector, 0)

    # Company type modifier (top companies attract better candidates)
    company_modifier: dict[str, int] = {
        "fintech":     +5,
        "brokerage":   +5,
        "bank":        +0,
        "nbfc":        -5,
        "insurance":   -3,
        "mutual_fund": +3,
    }
    base += company_modifier.get(company_type, 0)

    # Clamp to [0, 100]
    return max(0, min(100, base))


# ─── Main Classification Function ────────────────────────────────────────────

def classify_job(raw: dict) -> dict:
    """
    Takes raw scraped job data and returns a fully classified, enriched dict
    ready for insertion into Supabase.
    """
    title       = raw.get("job_title") or raw.get("title", "")
    company     = raw.get("company_name") or raw.get("company", "")
    description = raw.get("job_description") or raw.get("description", "")
    exp_raw     = raw.get("experience_required") or raw.get("experience_level", "")
    type_raw    = raw.get("job_type", "")
    salary_raw  = raw.get("salary_or_stipend") or raw.get("salary_raw", "")
    source_company_type = raw.get("company_type", "")

    bfsi_sector  = detect_bfsi_sector(title, description, company)
    job_function = detect_job_function(title, description)
    job_type     = detect_job_type(title, description, type_raw)
    fresher      = is_fresher_role(title, description, exp_raw) or job_type == "internship"
    company_type = source_company_type or detect_company_type(company, description)
    is_intern    = job_type == "internship"

    salary_min, salary_max = parse_salary(salary_raw, is_internship=is_intern)

    min_trust = compute_min_trust_score(
        job_function=job_function,
        bfsi_sector=bfsi_sector,
        experience_level=exp_raw,
        is_fresher=fresher,
        is_internship=is_intern,
        company_type=company_type,
    )

    # Experience level label
    if is_intern:
        exp_level = "fresher"
    elif "0" in exp_raw or "fresher" in exp_raw.lower() or "entry" in exp_raw.lower():
        exp_level = "0-2"
    elif "2" in exp_raw and "5" in exp_raw:
        exp_level = "2-5"
    elif "5" in exp_raw:
        exp_level = "5+"
    else:
        exp_level = "entry"

    classified = {
        "bfsi_sub_sector":  bfsi_sector,
        "job_function":     job_function,
        "job_type":         job_type,
        "experience_level": exp_level,
        "is_fresher_role":  fresher,
        "is_internship":    is_intern,
        "company_type":     company_type,
        "min_trust_score":  min_trust,
        "salary_raw":       salary_raw,
    }

    if is_intern:
        classified["stipend_min"] = salary_min
        classified["stipend_max"] = salary_max
    else:
        classified["salary_min"] = salary_min
        classified["salary_max"] = salary_max

    return classified
