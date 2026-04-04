-- ============================================================================
-- BFSI Job Postings Database Schema
-- QuestGuard Hackathon — Run this in your Supabase SQL Editor
-- ============================================================================

-- Enable UUID extension (usually already enabled in Supabase)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── Main Job Postings Table ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS job_postings (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- ── Source & Dedup ────────────────────────────────────────────────────────
    source                  TEXT NOT NULL,
        -- Values: 'naukri' | 'internshala' | 'company_site' | 'exa_discovered' | 'linkedin' | 'indeed'
    source_url              TEXT NOT NULL,
        -- The canonical URL of this job posting — used as dedup key
    external_id             TEXT,
        -- Platform's own job ID (if extractable)

    -- ── Core Job Info ─────────────────────────────────────────────────────────
    title                   TEXT NOT NULL,
    company                 TEXT NOT NULL,
    company_type            TEXT,
        -- Values: 'bank' | 'nbfc' | 'insurance' | 'fintech' | 'brokerage' | 'mutual_fund' | 'consulting'

    -- ── Location ─────────────────────────────────────────────────────────────
    location_raw            TEXT,           -- Raw string from scraper, e.g. "Mumbai, India"
    city                    TEXT,
    state                   TEXT,
    is_remote               BOOLEAN DEFAULT false,
    is_hybrid               BOOLEAN DEFAULT false,

    -- ── BFSI Classification ───────────────────────────────────────────────────
    bfsi_sub_sector         TEXT NOT NULL DEFAULT 'banking',
        -- Values: 'banking' | 'fintech' | 'insurance' | 'capital_markets'
        --         'credit_and_lending' | 'risk_and_compliance' | 'banking_operations' | 'bfsi_tech'
    job_function            TEXT,
        -- Values: 'credit_risk' | 'compliance' | 'sales' | 'operations' | 'analyst'
        --         'technology' | 'customer_service' | 'product' | 'actuary' | 'investment'
    job_type                TEXT DEFAULT 'full_time',
        -- Values: 'full_time' | 'internship' | 'part_time' | 'contract'
    experience_level        TEXT DEFAULT 'entry',
        -- Values: 'fresher' | 'entry' | '0-2' | '2-5' | '5+'

    -- ── Student-Specific Fields ───────────────────────────────────────────────
    is_fresher_role         BOOLEAN DEFAULT false,
    is_internship           BOOLEAN DEFAULT false,
    stipend_min             INTEGER,        -- Monthly INR (internships)
    stipend_max             INTEGER,        -- Monthly INR (internships)
    salary_min              INTEGER,        -- Annual CTC INR (full-time)
    salary_max              INTEGER,        -- Annual CTC INR (full-time)
    salary_raw              TEXT,           -- Original string, e.g. "₹6-8 LPA"
    eligible_branches       TEXT[],         -- e.g. ['B.Tech', 'BBA', 'B.Com', 'MBA']
    eligible_batches        TEXT[],         -- e.g. ['2024', '2025', '2026']

    -- ── Skills (Critical for Trust Score matching) ────────────────────────────
    required_skills         TEXT[] DEFAULT '{}',
    preferred_skills        TEXT[] DEFAULT '{}',
    skill_match_tags        TEXT[] DEFAULT '{}',
        -- Normalized, lowercase, deduplicated union of required + preferred skills
        -- This is what QuestGuard queries against

    -- ── Certifications / Qualifications ──────────────────────────────────────
    min_education           TEXT,           -- e.g. 'B.Com', 'MBA', 'B.Tech', 'Any Graduate'
    certifications          TEXT[],         -- e.g. ['NISM', 'CFA Level 1', 'CA']

    -- ── Content ──────────────────────────────────────────────────────────────
    description             TEXT,
    responsibilities        TEXT[],
    perks                   TEXT[],

    -- ── Application ──────────────────────────────────────────────────────────
    apply_url               TEXT,
    posted_at               TIMESTAMPTZ,
    deadline                TIMESTAMPTZ,
    openings_count          INTEGER,

    -- ── QuestGuard Integration ────────────────────────────────────────────────
    min_trust_score         INTEGER DEFAULT 0,
        -- Minimum Trust Score (0-100) recommended for this role
        -- Computed by classifier based on seniority + company tier + role complexity),

    -- ── Lifecycle ────────────────────────────────────────────────────────────
    scraped_at              TIMESTAMPTZ DEFAULT now(),
    last_verified_at        TIMESTAMPTZ DEFAULT now(),
    is_active               BOOLEAN DEFAULT true,
    created_at              TIMESTAMPTZ DEFAULT now(),
    updated_at              TIMESTAMPTZ DEFAULT now()
);

-- ─── Indexes for Fast Querying ───────────────────────────────────────────────

-- Deduplication: the source_url must be unique
CREATE UNIQUE INDEX IF NOT EXISTS idx_job_postings_source_url
    ON job_postings (source_url);

-- Most common filter: active BFSI jobs by sub-sector
CREATE INDEX IF NOT EXISTS idx_job_postings_sector
    ON job_postings (bfsi_sub_sector, is_active);

-- Student-specific filter: fresher + internship roles
CREATE INDEX IF NOT EXISTS idx_job_postings_student
    ON job_postings (is_fresher_role, is_internship, job_type) WHERE is_active = true;

-- Trust Score matching: find jobs within score range
CREATE INDEX IF NOT EXISTS idx_job_postings_trust
    ON job_postings (min_trust_score) WHERE is_active = true;

-- Location-based search
CREATE INDEX IF NOT EXISTS idx_job_postings_city
    ON job_postings (city) WHERE is_active = true;

-- GIN index for fast array queries on skill_match_tags
CREATE INDEX IF NOT EXISTS idx_job_postings_skills
    ON job_postings USING GIN (skill_match_tags);

-- General active jobs (most queries filter by is_active)
CREATE INDEX IF NOT EXISTS idx_job_postings_active
    ON job_postings (is_active, created_at DESC);

-- ─── Auto-update updated_at ───────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_job_postings_updated_at ON job_postings;
CREATE TRIGGER trg_job_postings_updated_at
    BEFORE UPDATE ON job_postings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── Row Level Security ───────────────────────────────────────────────────────
ALTER TABLE job_postings ENABLE ROW LEVEL SECURITY;

-- Allow anyone to READ active job postings (public platform)
CREATE POLICY "Public read active jobs"
    ON job_postings FOR SELECT
    USING (is_active = true);

-- Only service_role (our Python scraper) can INSERT/UPDATE/DELETE
CREATE POLICY "Service role full access"
    ON job_postings FOR ALL
    USING (auth.role() = 'service_role')
    WITH CHECK (auth.role() = 'service_role');

-- ─── Helpful views ────────────────────────────────────────────────────────────
-- Quick summary view for the dashboard
CREATE OR REPLACE VIEW job_stats AS
SELECT
    bfsi_sub_sector,
    COUNT(*) AS total_jobs,
    COUNT(*) FILTER (WHERE is_fresher_role = true) AS fresher_jobs,
    COUNT(*) FILTER (WHERE is_internship = true) AS internships,
    AVG(min_trust_score) AS avg_min_trust_score
FROM job_postings
WHERE is_active = true
GROUP BY bfsi_sub_sector;

-- ─── Sample Seed Data (comment out after running scraper) ─────────────────────
-- Uncomment below to insert 5 demo jobs for testing the platform immediately

/*
INSERT INTO job_postings (
    source, source_url, title, company, company_type,
    city, bfsi_sub_sector, job_function, job_type,
    is_fresher_role, salary_min, salary_max, salary_raw,
    required_skills, skill_match_tags, description, min_trust_score
) VALUES
(
    'seed', 'https://razorpay.com/jobs/credit-analyst-fresher',
    'Junior Credit Analyst', 'Razorpay', 'fintech',
    'Bangalore', 'credit_and_lending', 'credit_risk', 'full_time',
    true, 600000, 900000, '₹6-9 LPA',
    ARRAY['python', 'sql', 'excel', 'financial modeling'],
    ARRAY['python', 'sql', 'excel', 'financial modeling', 'credit analysis'],
    'Join Razorpay''s credit team as a fresher analyst. Analyze creditworthiness, build models, and support loan decisioning.',
    45
),
(
    'seed', 'https://groww.in/careers/compliance-analyst',
    'Compliance & KYC Analyst', 'Groww', 'fintech',
    'Mumbai', 'risk_and_compliance', 'compliance', 'full_time',
    true, 500000, 800000, '₹5-8 LPA',
    ARRAY['kyc', 'aml', 'regulatory compliance', 'excel'],
    ARRAY['kyc', 'aml', 'regulatory compliance', 'excel', 'sebi', 'risk'],
    'Ensure KYC/AML compliance for Groww''s growing user base. Work with regulatory data and risk frameworks.',
    35
),
(
    'seed', 'https://internshala.com/internships/finance-internship-groww-123',
    'Investment Research Intern', 'Zerodha', 'brokerage',
    'Bangalore', 'capital_markets', 'analyst', 'internship',
    true, 15000, 25000, '₹15,000-25,000/month',
    ARRAY['excel', 'financial modeling', 'equity research', 'python'],
    ARRAY['excel', 'financial modeling', 'equity research', 'python', 'bloomberg'],
    '3-month internship in Zerodha''s research team. Work on equity reports, sector analysis, and market commentary.',
    40
),
(
    'seed', 'https://hdfcbank.com/careers/relationship-manager',
    'Relationship Manager Trainee', 'HDFC Bank', 'bank',
    'Mumbai', 'banking', 'sales', 'full_time',
    true, 400000, 700000, '₹4-7 LPA',
    ARRAY['communication', 'sales', 'banking products', 'customer relationship'],
    ARRAY['communication', 'sales', 'banking', 'customer relationship', 'cross-selling'],
    'HDFC Bank Management Trainee program for freshers. Rotate across retail banking, wealth, and trade finance teams.',
    20
),
(
    'seed', 'https://policybazaar.com/careers/insurance-analyst',
    'Insurance Analytics Intern', 'PolicyBazaar', 'insurance',
    'Gurugram', 'insurance', 'analyst', 'internship',
    true, 10000, 20000, '₹10,000-20,000/month',
    ARRAY['python', 'data analysis', 'sql', 'insurance'],
    ARRAY['python', 'data analysis', 'sql', 'insurance', 'statistics', 'excel'],
    'Work with PolicyBazaar''s data science team to analyze insurance claim patterns and pricing models.',
    50
);
*/
