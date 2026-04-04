/**
 * QuestGuard API Client
 *
 * Calls the Next.js API routes (same origin, no CORS needed).
 * Includes tier utilities and localStorage storage for dashboard.
 */

// ─── Types ─────────────────────────────────────────────────────────

export interface TrustScoreResponse {
  analysis_id: string;
  trust_score: number;
  tier: "Exceptional" | "Strong" | "Average" | "Weak";
  breakdown: {
    github?: {
      score: number;
      activity_score?: number;
      contribution_score?: number;
      metrics: {
        total_repos?: number;
        total_commits_last_year?: number;
        total_stars?: number;
        total_prs?: number;
        languages?: string[];
        account_age_days?: number;
        avg_commits_per_week?: number;
        has_readme_ratio?: number;
        [key: string]: unknown;
      };
      flags: string[];
      suggestions: Suggestion[];
    };
    resume?: {
      score: number;
      consistency_score?: number;
      experience_score?: number;
      extracted?: Record<string, unknown>;
      flags: string[];
      suggestions: Suggestion[];
    };
    certificate?: {
      score: number;
      institution_recognized?: boolean;
      suggestions: Suggestion[];
    };
  };
  signals_provided?: string[];
  top_suggestions: Suggestion[];
}

export interface Suggestion {
  area: string;
  tip: string;
  impact: "high" | "medium" | "low";
  score_boost: string;
}

export interface CareerIntelligenceResponse {
  triggers: string[];
  frustrations: string[];
  preferences: {
    speed: string;
    ownership: string;
    structure: string;
    work_hours: string;
  };
  risk_appetite: string;
  growth_goal: string;
}

export interface BehavioralAnalysisResponse {
  true_work_style: {
    speed_preference: "fast" | "medium" | "slow";
    structure_preference: "structured" | "unstructured";
    ownership_level: "high" | "medium" | "low";
  };
  contradictions: string[];
  confidence_score: number;
}

// ─── Tier Logic ────────────────────────────────────────────────────

export function getTier(score: number): "Exceptional" | "Strong" | "Average" | "Weak" {
  if (score >= 85) return "Exceptional";
  if (score >= 70) return "Strong";
  if (score >= 50) return "Average";
  return "Weak";
}

export function getTierColor(tier: string): string {
  switch (tier) {
    case "Exceptional": return "#22c55e";
    case "Strong": return "#22c55e";
    case "Average": return "#f59e0b";
    case "Weak": return "#ef4444";
    default: return "#6366f1";
  }
}

export function getTierGradient(tier: string): string {
  switch (tier) {
    case "Exceptional": return "from-emerald-500 to-green-400";
    case "Strong": return "from-emerald-500 to-teal-400";
    case "Average": return "from-amber-500 to-yellow-400";
    case "Weak": return "from-red-500 to-rose-400";
    default: return "from-indigo-500 to-purple-500";
  }
}

export function getTierDescription(tier: string): string {
  switch (tier) {
    case "Exceptional": return "Top candidate. Highly recommended.";
    case "Strong": return "Solid profile. Ready for interviews.";
    case "Average": return "Some gaps. Review suggestions.";
    case "Weak": return "Significant improvements needed.";
    default: return "";
  }
}

// ─── API Functions (call real Next.js API routes) ──────────────────

export async function analyzeGithub(username: string): Promise<TrustScoreResponse> {
  const res = await fetch("/api/verify/github", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || `GitHub analysis failed (${res.status})`);
  }

  return res.json();
}

export async function analyzeResume(text: string): Promise<TrustScoreResponse> {
  const res = await fetch("/api/verify/resume", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || `Resume analysis failed (${res.status})`);
  }

  return res.json();
}

export async function analyzeCombined(username: string, resumeText: string, name?: string): Promise<TrustScoreResponse> {
  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      github_username: username,
      resume_text: resumeText,
      name: name || "User Name"
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || `Combined analysis failed (${res.status})`);
  }

  return res.json();
}

export async function analyzeCareerIntelligence(text: string): Promise<CareerIntelligenceResponse> {
  const res = await fetch("/api/career-intelligence", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || `Career intelligence extraction failed (${res.status})`);
  }

  return res.json();
}

export async function analyzeBehavioralTraits(signals: CareerIntelligenceResponse): Promise<BehavioralAnalysisResponse> {
  const res = await fetch("/api/behavioral-analysis", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ signals }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || `Behavioral analysis failed (${res.status})`);
  }

  return res.json();
}

export async function verifyQR(payload: string, signature: string) {
  const res = await fetch("/api/verify-qr", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ payload, signature }),
  });

  return res.json();
}

export async function checkHealth() {
  const res = await fetch("/api/health");
  return res.json();
}

// ─── Analysis Storage (localStorage for dashboard) ─────────────────

export async function getAnalysis(id: string): Promise<TrustScoreResponse | null> {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem(`questguard_analysis_${id}`);
    if (stored) return JSON.parse(stored);
  }
  return null;
}

export function storeAnalysis(data: TrustScoreResponse): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(`questguard_analysis_${data.analysis_id}`, JSON.stringify(data));

    const list = JSON.parse(localStorage.getItem("questguard_analyses") || "[]");
    list.unshift({
      id: data.analysis_id,
      trust_score: data.trust_score,
      tier: data.tier,
      type: data.breakdown.github ? "github" : data.breakdown.resume ? "resume" : "certificate",
      created_at: new Date().toISOString(),
    });
    localStorage.setItem("questguard_analyses", JSON.stringify(list));
  }
}

export function getStoredAnalyses(): { id: string; trust_score: number; tier: string; type: string; created_at: string }[] {
  if (typeof window !== "undefined") {
    return JSON.parse(localStorage.getItem("questguard_analyses") || "[]");
  }
  return [];
}

// ─── Recruiter-Candidate Matching ─────────────────────────────────

export interface CandidateMatchRequest {
  candidate_name?: string;
  resume_text: string;
  chat_summary: string;
  top_k?: number;
  jobs?: Array<Record<string, unknown>>;
  candidate_profile?: {
    college?: string;
    gpa?: number | string;
    projects?: Array<{
      title?: string;
      summary?: string;
      skills?: string[];
    }>;
    skills?: string[];
  };
  candidate_preferences?: {
    first_job?: boolean;
    desired_role?: string;
    reasons?: string[];
    preferred_company_stage?: string[];
    locations?: string[];
    current_salary_bracket?: string;
    desired_salary_increase?: string;
    remote_ok?: boolean;
    culture_preferences?: string[];
    availability?: string;
  };
}

export interface CandidateMatchResponse {
  analysis_type: "bfsi_relevance_matrix";
  analysis_id: string;
  analyzed_at: string;
  candidate_summary: {
    name: string;
    first_job: boolean;
    desired_role: string;
    skills: string[];
    best_segments: string[];
    role_families: string[];
    college?: string;
    gpa_score?: number | null;
  };
  recruiter_summary: {
    jobs_received: number;
    jobs_ranked: number;
    scoring_mode: "first_job" | "job_change";
  };
  top_matches: Array<{
    job_id: string;
    title: string;
    company: string;
    location: string;
    segment: string;
    role_family: string;
    company_stage: string;
    source: string;
    apply_url: string;
    match_score: number;
    current_fit_score: number;
    aspirational_fit_score: number;
    constraint_fit_score: number;
    recommendation: "Strong Fit" | "Growth Fit" | "Stretch Fit" | "Low Fit";
    why_matched: string[];
    missing_skills: string[];
    risk_flags: string[];
    score_breakdown: Record<string, number>;
  }>;
  matrix_profile: {
    current_fit_weight: number;
    aspirational_fit_weight: number;
    constraint_fit_weight: number;
    risk_penalty_max: number;
  };
}

export async function analyzeCandidateMatch(payload: CandidateMatchRequest): Promise<CandidateMatchResponse> {
  const res = await fetch("/api/match", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || `Candidate-job match failed (${res.status})`);
  }

  return res.json();
}
