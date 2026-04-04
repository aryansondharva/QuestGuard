"""
config.py — Central configuration for the BFSI Job Scraper Pipeline

All constants, source definitions, and shared settings live here.
"""
import os
from dotenv import load_dotenv

load_dotenv()

# ─── API Keys ──────────────────────────────────────────────────────────────────
FIRECRAWL_API_KEY: str = os.getenv("FIRECRAWL_API_KEY", "")
EXA_API_KEY: str = os.getenv("EXA_API_KEY", "")
SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
SUPABASE_SERVICE_KEY: str = os.getenv("SUPABASE_SERVICE_KEY", "")

# ─── Scraping Settings ─────────────────────────────────────────────────────────
MAX_JOBS_PER_SOURCE: int = int(os.getenv("MAX_JOBS_PER_SOURCE", "50"))
REQUEST_DELAY_SECONDS: float = float(os.getenv("REQUEST_DELAY_SECONDS", "2"))
JOB_STALENESS_DAYS: int = int(os.getenv("JOB_STALENESS_DAYS", "30"))

# ─── Supabase Table Name ───────────────────────────────────────────────────────
JOBS_TABLE = "job_postings"

# ─── Company Career Pages (Direct Crawl via Firecrawl) ────────────────────────
COMPANY_CAREER_PAGES = [
    # ── Fintech ──────────────────────────────────────────────────────────────
    {"company": "Razorpay",       "url": "https://razorpay.com/jobs/",              "type": "fintech"},
    {"company": "PhonePe",        "url": "https://www.phonepe.com/careers/",         "type": "fintech"},
    {"company": "Groww",          "url": "https://groww.in/careers",                 "type": "fintech"},
    {"company": "CRED",           "url": "https://careers.cred.club/",               "type": "fintech"},
    {"company": "BharatPe",       "url": "https://bharatpe.com/careers",             "type": "fintech"},
    {"company": "Jupiter",        "url": "https://jupiter.money/careers/",           "type": "fintech"},
    {"company": "Slice",          "url": "https://www.sliceit.com/careers.html",     "type": "fintech"},
    {"company": "Fi Money",       "url": "https://fi.money/careers",                 "type": "fintech"},
    {"company": "Navi",           "url": "https://navi.com/careers/",                "type": "fintech"},
    {"company": "Open (Fintech)", "url": "https://open.money/careers",               "type": "fintech"},
    # ── Banks ─────────────────────────────────────────────────────────────────
    {"company": "HDFC Bank",      "url": "https://www.hdfcbank.com/atm/help-center/careers", "type": "bank"},
    {"company": "Kotak Bank",     "url": "https://www.kotak.com/en/careers.html",    "type": "bank"},
    {"company": "ICICI Bank",     "url": "https://www.icicicareers.com/",            "type": "bank"},
    {"company": "Yes Bank",       "url": "https://www.yesbank.in/about-us/careers",  "type": "bank"},
    {"company": "IndusInd Bank",  "url": "https://www.indusind.com/iblogs/careers/", "type": "bank"},
    # ── Insurance ─────────────────────────────────────────────────────────────
    {"company": "PolicyBazaar",   "url": "https://www.policybazaar.com/corporate/careers/", "type": "insurance"},
    {"company": "Acko Insurance", "url": "https://www.acko.com/careers/",            "type": "insurance"},
    {"company": "Digit Insurance","url": "https://www.godigit.com/company/careers",  "type": "insurance"},
    # ── Brokerages ────────────────────────────────────────────────────────────
    {"company": "Zerodha",        "url": "https://zerodha.com/careers/",             "type": "brokerage"},
    {"company": "Upstox",         "url": "https://upstox.com/careers/",              "type": "brokerage"},
    {"company": "Angel One",      "url": "https://www.angelone.in/careers",          "type": "brokerage"},
    {"company": "Groww (Broking)","url": "https://groww.in/careers",                 "type": "brokerage"},
    # ── NBFCs ─────────────────────────────────────────────────────────────────
    {"company": "Bajaj Finance",  "url": "https://www.bajajfinserv.in/careers",      "type": "nbfc"},
    {"company": "Shriram Finance","url": "https://www.shriramfinance.in/career",     "type": "nbfc"},
    {"company": "Muthoot Finance","url": "https://www.muthootfinance.com/career-with-us", "type": "nbfc"},
]

# ─── Naukri Search URLs ────────────────────────────────────────────────────────
# 0-2 years experience filter for fresher BFSI roles
NAUKRI_SEARCH_URLS = [
    "https://www.naukri.com/banking-jobs-for-freshers?experienceRange=0to2&k=bank%20fresher",
    "https://www.naukri.com/finance-fresher-jobs?experienceRange=0to2&k=finance%20fresher",
    "https://www.naukri.com/fintech-jobs?experienceRange=0to2&k=fintech%20fresher",
    "https://www.naukri.com/credit-analyst-jobs?experienceRange=0to2&k=credit%20analyst%20fresher",
    "https://www.naukri.com/kyc-analyst-jobs?experienceRange=0to2&k=kyc%20aml%20fresher",
    "https://www.naukri.com/insurance-jobs?experienceRange=0to2&k=insurance%20fresher",
    "https://www.naukri.com/equity-research-analyst-jobs?experienceRange=0to2",
    "https://www.naukri.com/risk-analyst-jobs?experienceRange=0to2&k=risk%20analyst%20fresher",
]

# ─── Internshala Category URLs ─────────────────────────────────────────────────
INTERNSHALA_URLS = [
    "https://internshala.com/internships/finance-internship/",
    "https://internshala.com/internships/banking-internship/",
    "https://internshala.com/internships/accounting-and-finance-internship/",
    "https://internshala.com/internships/fintech-internship/",
    "https://internshala.com/internships/investment-banking-internship/",
    "https://internshala.com/internships/insurance-internship/",
    "https://internshala.com/internships/risk-management-internship/",
    "https://internshala.com/jobs/finance-jobs/",
    "https://internshala.com/jobs/banking-jobs/",
]

# ─── Exa Discovery Queries ────────────────────────────────────────────────────
EXA_SEARCH_QUERIES = [
    "BFSI fresher jobs India 2025 apply now",
    "banking operations fresher hiring India 2025",
    "fintech analyst fresher job Mumbai Bangalore 2025",
    "credit analyst trainee entry level India NBFC bank",
    "KYC AML compliance analyst fresher India hiring",
    "investment banking intern India 2025 apply",
    "insurance actuarial trainee fresher India",
    "equity research analyst intern India 2025",
    "financial analyst entry level India 0-2 years",
    "risk analyst junior fresher India hiring 2025",
    "relationship manager trainee bank India fresher",
    "payment fintech operations associate fresher India",
    "wealth management associate fresher India bank",
    "capital markets analyst intern India 2025",
    "microfinance credit officer fresher India",
]

# ─── BFSI Sub-sector Keyword Mapping ──────────────────────────────────────────
BFSI_SECTOR_KEYWORDS: dict[str, list[str]] = {
    "fintech": [
        "fintech", "payment", "upi", "wallet", "neobank", "digital bank",
        "lending tech", "insurtech", "wealthtech", "regtech", "paytech",
    ],
    "banking": [
        "bank", "banking", "relationship manager", "branch", "teller",
        "casa", "retail banking", "corporate banking", "trade finance",
    ],
    "credit_and_lending": [
        "credit", "loan", "lending", "credit analyst", "credit officer",
        "underwriting", "credit appraisal", "emi", "collections",
        "microfinance", "nbfc", "credit risk",
    ],
    "insurance": [
        "insurance", "actuarial", "actuary", "underwriter", "claims",
        "life insurance", "general insurance", "health insurance", "reinsurance",
    ],
    "capital_markets": [
        "equity", "research", "investment", "portfolio", "fund", "broker",
        "trading", "derivatives", "fixed income", "wealth management",
        "asset management", "ipo", "mutual fund", "aif", "pms",
    ],
    "risk_and_compliance": [
        "risk", "compliance", "kyc", "aml", "fraud", "audit", "regulatory",
        "anti-money laundering", "know your customer", "rbi", "sebi", "irdai",
    ],
    "banking_operations": [
        "operations", "back office", "clearing", "settlement", "reconciliation",
        "treasury operations", "transaction", "processing",
    ],
    "bfsi_tech": [
        "developer", "engineer", "data scientist", "machine learning",
        "python developer", "java developer", "cloud", "devops",
    ],
}

# ─── Job Function Keyword Mapping ──────────────────────────────────────────────
JOB_FUNCTION_KEYWORDS: dict[str, list[str]] = {
    "credit_risk":   ["credit analyst", "credit officer", "credit risk", "loan officer", "credit appraisal"],
    "compliance":    ["compliance", "kyc", "aml", "regulatory", "audit", "risk"],
    "sales":         ["sales", "relationship manager", "business development", "bde", "bdo", "rm"],
    "operations":    ["operations", "op associate", "back office", "processing", "clearing"],
    "analyst":       ["analyst", "research", "data analyst", "financial analyst", "equity research"],
    "technology":    ["developer", "engineer", "software", "data engineer", "ml engineer"],
    "customer_service": ["customer service", "customer support", "teller", "front desk", "branch"],
    "product":       ["product manager", "product analyst", "pm", "product owner"],
    "actuary":       ["actuary", "actuarial", "pricing actuary"],
    "investment":    ["investment", "portfolio", "fund manager", "wealth"],
}

# ─── Trust Score Minimums by Role Type ────────────────────────────────────────
# Used to compute min_trust_score for each job during classification
ROLE_TRUST_MINIMUMS: dict[str, int] = {
    "internship_basic":     0,
    "operations_entry":     15,
    "sales_entry":          20,
    "kyc_aml_entry":        30,
    "credit_trainee":       40,
    "analyst_junior":       50,
    "tech_fintech":         55,
    "analyst_mid":          65,
    "research_analyst":     60,
    "compliance_officer":   55,
    "senior_any":           75,
}

# ─── Firecrawl Extraction Schema ──────────────────────────────────────────────
FIRECRAWL_JOB_SCHEMA = {
    "type": "object",
    "properties": {
        "job_title":               {"type": "string"},
        "company_name":            {"type": "string"},
        "location":                {"type": "string"},
        "job_type":                {"type": "string", "description": "full_time, internship, part_time, contract"},
        "experience_required":     {"type": "string", "description": "e.g. '0-2 years', 'Fresher', '1 year'"},
        "salary_or_stipend":       {"type": "string", "description": "e.g. '₹6-8 LPA', '₹15,000/month stipend'"},
        "required_skills":         {"type": "array",  "items": {"type": "string"}},
        "preferred_skills":        {"type": "array",  "items": {"type": "string"}},
        "job_description":         {"type": "string"},
        "responsibilities":        {"type": "array",  "items": {"type": "string"}},
        "qualifications":          {"type": "string"},
        "is_fresher_role":         {"type": "boolean"},
        "apply_url":               {"type": "string"},
        "posted_date":             {"type": "string"},
        "application_deadline":    {"type": "string"},
        "number_of_openings":      {"type": "integer"},
        "perks_and_benefits":      {"type": "array",  "items": {"type": "string"}},
        "eligible_graduation_year":{"type": "string", "description": "e.g. '2024, 2025, 2026'"},
    },
    "required": ["job_title", "company_name"],
}

FIRECRAWL_EXTRACTION_PROMPT = """
Extract ALL job postings visible on this page. For each job, extract:
- Job title and company name
- Location (city, remote status)
- Job type (full-time / internship / contract / part-time)  
- Experience required (fresher-friendly? years?)
- Salary or stipend amount in INR
- Required and preferred skills as a list
- Full job description
- Key responsibilities as a list
- Qualification requirements (degree, branch)
- Whether this is open to freshers (0-2 years experience)
- Application URL
- Posted date and application deadline
- Number of openings
- Perks/benefits

Focus on BFSI, finance, banking, fintech, insurance, and investment roles.
Return a JSON array of job objects even if only one job is found.
"""
