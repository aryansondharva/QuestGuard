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
    wallet?: {
      score: number;
      activity_score?: number;
      wealth_score?: number;
      metrics: {
        address: string;
        balance_eth: string;
        tx_count: number;
        has_ens: boolean;
        ens_name: string | null;
        [key: string]: unknown;
      };
      flags: string[];
      suggestions: Suggestion[];
    };
  };
  signals_provided?: string[];
  top_suggestions: Suggestion[];
  persona_insights?: string[];
  persona_breakdown?: Record<string, number>;
  persona_type?: 'student' | 'industry' | 'mentor';
  persona_recommendations?: string[];
}

export interface Suggestion {
  area: string;
  tip: string;
  impact: "high" | "medium" | "low";
  score_boost: string;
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

export async function analyzeGithub(username: string, persona?: 'student' | 'industry' | 'mentor'): Promise<TrustScoreResponse> {
  const res = await fetch("/api/verify/github", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, persona }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || `GitHub analysis failed (${res.status})`);
  }

  return res.json();
}

export async function analyzeResume(text: string, persona?: 'student' | 'industry' | 'mentor'): Promise<TrustScoreResponse> {
  const res = await fetch("/api/verify/resume", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, persona }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || `Resume analysis failed (${res.status})`);
  }

  return res.json();
}

export async function analyzeLinkedIn(text: string, persona?: 'student' | 'industry' | 'mentor'): Promise<TrustScoreResponse> {
  const res = await fetch("/api/verify/linkedin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, persona }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || `LinkedIn analysis failed (${res.status})`);
  }

  return res.json();
}

export async function analyzeWallet(address: string, persona?: 'student' | 'industry' | 'mentor'): Promise<TrustScoreResponse> {
  const res = await fetch("/api/verify/wallet", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ address, persona }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || `Wallet analysis failed (${res.status})`);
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
    // Save the full analysis object
    localStorage.setItem(`questguard_analysis_${data.analysis_id}`, JSON.stringify(data));

    // Derive a display name: github username → ENS → wallet address → fallback
    const ghUser    = (data.breakdown.github?.metrics?.username || data.breakdown.github?.metrics?.login) as string | undefined;
    const ensName   = data.breakdown.wallet?.metrics?.ens_name as string | undefined;
    const walletAddr= data.breakdown.wallet?.metrics?.address as string | undefined;
    const displayName = (data as any).name
      || ensName
      || ghUser
      || (walletAddr ? `${walletAddr.slice(0, 6)}…${walletAddr.slice(-4)}` : 'Anonymous');

    // Determine which signals were provided
    const signals = Object.keys(data.breakdown).filter((k) => !!(data.breakdown as any)[k]);

    const list = JSON.parse(localStorage.getItem("questguard_analyses") || "[]");

    // Avoid duplicate IDs
    const deduped = list.filter((x: any) => x.id !== data.analysis_id);
    deduped.unshift({
      id:           data.analysis_id,
      name:         displayName,
      trust_score:  data.trust_score,
      tier:         data.tier,
      persona_type: data.persona_type || null,
      signals,
      type: data.breakdown.github ? "github" : data.breakdown.resume ? "resume" : data.breakdown.wallet ? "wallet" : "certificate",
      created_at: new Date().toISOString(),
    });
    localStorage.setItem("questguard_analyses", JSON.stringify(deduped));
  }
}

export function getStoredAnalyses(): { id: string; trust_score: number; tier: string; type: string; created_at: string }[] {
  if (typeof window !== "undefined") {
    return JSON.parse(localStorage.getItem("questguard_analyses") || "[]");
  }
  return [];
}
