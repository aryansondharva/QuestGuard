"""
processors/skill_extractor.py
— Extracts and normalizes skills from raw job text

Uses a curated BFSI + tech skill vocabulary that is ALIGNED with
QuestGuard's resume-analyzer skill dictionary so that overlap
matching is semantically correct.
"""
from __future__ import annotations
import re


# ─── Master Skill Vocabulary ──────────────────────────────────────────────────
# These are the exact normalized skill strings stored in skill_match_tags
# They must ALIGN with QuestGuard's resume-analyzer skill set (src/lib/engines/resume-analyzer.ts)

BFSI_SKILL_VOCABULARY: dict[str, list[str]] = {
    # ── Programming & Tech ────────────────────────────────────────────────────
    "python":               ["python", "python3", "python programming"],
    "sql":                  ["sql", "mysql", "postgresql", "postgres", "plsql", "t-sql"],
    "excel":                ["excel", "ms excel", "microsoft excel", "advanced excel", "vlookup", "pivot"],
    "r":                    [" r ", "r programming", "r language"],
    "vba":                  ["vba", "visual basic for applications"],
    "tableau":              ["tableau", "tableau desktop"],
    "power bi":             ["power bi", "powerbi", "microsoft power bi"],
    "javascript":           ["javascript", "js"],
    "java":                 ["java programming", "core java"],
    "c++":                  ["c++", "cpp"],

    # ── Data & Analytics ──────────────────────────────────────────────────────
    "data analysis":        ["data analysis", "data analytics", "data analyst", "analyzing data"],
    "financial modeling":   ["financial modeling", "financial model", "financial modelling", "dcf", "lbo", "three statement model"],
    "machine learning":     ["machine learning", "ml", "supervised learning", "unsupervised learning"],
    "deep learning":        ["deep learning", "dl", "neural network", "cnn", "rnn"],
    "statistics":           ["statistics", "statistical analysis", "statistical modeling", "econometrics"],
    "pandas":               ["pandas"],
    "numpy":                ["numpy"],
    "data science":         ["data science", "data scientist"],

    # ── Banking & Finance ─────────────────────────────────────────────────────
    "credit analysis":      ["credit analysis", "credit appraisal", "creditworthiness", "credit underwriting"],
    "risk management":      ["risk management", "risk assessment", "risk modeling", "market risk", "operational risk"],
    "kyc":                  ["kyc", "know your customer", "customer due diligence", "cdd"],
    "aml":                  ["aml", "anti-money laundering", "anti money laundering", "fiu", "suspicious activity"],
    "financial analysis":   ["financial analysis", "financial statement analysis", "balance sheet analysis", "p&l"],
    "banking":              ["banking", "retail banking", "corporate banking", "commercial banking"],
    "equity research":      ["equity research", "stock analysis", "fundamental analysis", "company research"],
    "investment banking":   ["investment banking", "ib", "mergers and acquisitions", "m&a", "capital markets"],
    "portfolio management": ["portfolio management", "portfolio analysis", "asset management"],
    "wealth management":    ["wealth management", "private banking", "hni", "relationship management"],
    "insurance":            ["insurance", "insurance products", "life insurance", "general insurance", "health insurance"],
    "actuarial":            ["actuarial", "actuary", "actuarial science", "pricing", "reserving"],
    "compliance":           ["compliance", "regulatory compliance", "rbi compliance", "sebi compliance"],
    "treasury":             ["treasury", "forex", "foreign exchange", "treasury operations"],
    "trade finance":        ["trade finance", "letter of credit", "lc", "bank guarantee"],
    "derivatives":          ["derivatives", "options", "futures", "f&o"],
    "fixed income":         ["fixed income", "bonds", "debt", "debentures", "g-sec"],

    # ── Fintech Specific ──────────────────────────────────────────────────────
    "payments":             ["payments", "payment gateway", "upi", "neft", "rtgs", "imps"],
    "blockchain":           ["blockchain", "web3", "defi", "smart contracts", "cryptocurrency", "crypto"],
    "api":                  ["api", "rest api", "restful", "api integration"],
    "product management":   ["product management", "product manager", "product roadmap"],

    # ── Regulatory Knowledge ──────────────────────────────────────────────────
    "sebi":                 ["sebi", "securities and exchange board"],
    "rbi":                  ["rbi", "reserve bank of india", "rbi guidelines", "rbi regulations"],
    "irdai":                ["irdai", "insurance regulatory"],
    "ifrs":                 ["ifrs", "international financial reporting"],
    "gaap":                 ["gaap", "us gaap", "ind as"],

    # ── Soft Skills (quantifiable in BFSI context) ────────────────────────────
    "communication":        ["communication", "verbal communication", "written communication", "presentation"],
    "sales":                ["sales", "cross-selling", "upselling", "business development", "lead generation"],
    "client relationship":  ["client relationship", "relationship management", "client servicing", "crm"],
    "analytical thinking":  ["analytical", "analytical thinking", "analytical skills", "problem solving"],
    "attention to detail":  ["attention to detail", "detail oriented", "accuracy"],

    # ── Tools & Platforms ─────────────────────────────────────────────────────
    "bloomberg":            ["bloomberg", "bloomberg terminal"],
    "ms office":            ["ms office", "microsoft office", "word", "powerpoint", "ppt"],
    "tally":                ["tally", "tally erp", "tally prime"],
    "salesforce":           ["salesforce", "crm software", "zoho crm"],
    "git":                  ["git", "github", "version control"],
    "aws":                  ["aws", "amazon web services"],
    "azure":                ["azure", "microsoft azure"],
    "docker":               ["docker", "containers", "kubernetes"],

    # ── Certifications / Degrees ──────────────────────────────────────────────
    "nism":                 ["nism", "nism certified", "nism series"],
    "cfa":                  ["cfa", "chartered financial analyst", "cfa level"],
    "ca":                   ["ca", "chartered accountant", "icai"],
    "frm":                  ["frm", "financial risk manager"],
    "cpa":                  ["cpa", "certified public accountant"],
    "mba":                  ["mba", "master of business administration", "pgdm", "post graduate"],
    "b.com":                ["b.com", "bachelor of commerce", "commerce graduate"],
    "bba":                  ["bba", "bachelor of business administration"],
    "b.tech":               ["b.tech", "btech", "b.e.", "be", "engineering graduate"],
}

# Inverted index: alias → canonical skill name
_ALIAS_MAP: dict[str, str] = {}
for canonical, aliases in BFSI_SKILL_VOCABULARY.items():
    for alias in aliases:
        _ALIAS_MAP[alias.lower().strip()] = canonical


def extract_skills(text: str) -> list[str]:
    """
    Extract normalized skills from any job description text.
    Returns sorted list of canonical skill names.
    """
    if not text:
        return []

    lower = text.lower()
    found: set[str] = set()

    for alias, canonical in _ALIAS_MAP.items():
        # Use word boundary matching for short/ambiguous terms
        if len(alias) <= 3:
            pattern = rf"\b{re.escape(alias)}\b"
            if re.search(pattern, lower):
                found.add(canonical)
        else:
            if alias in lower:
                found.add(canonical)

    return sorted(found)


def normalize_skills_list(raw_skills: list[str]) -> list[str]:
    """
    Normalize a list of skill strings (from scraper output) into canonical form.
    Input: ["Python", "SQL", "Advanced Excel", "KYC/AML"]
    Output: ["aml", "excel", "kyc", "python", "sql"]
    """
    if not raw_skills:
        return []

    found: set[str] = set()
    for skill in raw_skills:
        lower = skill.lower().strip()
        # Direct alias match
        if lower in _ALIAS_MAP:
            found.add(_ALIAS_MAP[lower])
        else:
            # Partial match within the alias
            for alias, canonical in _ALIAS_MAP.items():
                if alias in lower or lower in alias:
                    found.add(canonical)
                    break

    return sorted(found)


def build_skill_match_tags(
    required_skills: list[str],
    preferred_skills: list[str],
    description: str = "",
) -> list[str]:
    """
    Build the final skill_match_tags array — the deduplicated, normalized
    union of ALL skills associated with this job. This is what QuestGuard
    queries against when matching a user's skill profile.
    """
    all_skills: set[str] = set()

    # From structured skills arrays
    all_skills.update(normalize_skills_list(required_skills))
    all_skills.update(normalize_skills_list(preferred_skills))

    # Additional skills extracted from the description text
    all_skills.update(extract_skills(description))

    return sorted(all_skills)
