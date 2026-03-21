/**
 * API Client for QuestGuard Trust Score
 *
 * Calls the Next.js API routes (same origin).
 * No CORS issues since everything runs in the same Next.js app.
 */

export interface TrustScoreResponse {
  analysis_id: string;
  trust_score: number;
  tier: "Exceptional" | "Strong" | "Average" | "Weak";
  breakdown: {
    github?: {
      score: number;
      activity_score: number;
      contribution_score: number;
      metrics: Record<string, unknown>;
      flags: string[];
      suggestions: Suggestion[];
    };
    resume?: {
      score: number;
      consistency_score: number;
      experience_score: number;
      extracted: Record<string, unknown>;
      flags: string[];
      suggestions: Suggestion[];
    };
    certificate?: {
      score: number;
      suggestions: Suggestion[];
    };
  };
  signals_provided: string[];
  top_suggestions: Suggestion[];
}

export interface Suggestion {
  area: string;
  tip: string;
  impact: "high" | "medium" | "low";
  score_boost: string;
}

export async function analyzeGitHub(username: string): Promise<TrustScoreResponse> {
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
