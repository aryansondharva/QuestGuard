/**
 * QuestGuard API Client
 * 
 * Provides functions to interact with the Trust Score analysis backend.
 * Includes mock data for development before the real API is ready.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const USE_MOCK = !process.env.NEXT_PUBLIC_API_URL;

// ─── Types ─────────────────────────────────────────────────────────

export interface TrustScoreResponse {
  analysis_id: string;
  trust_score: number;
  tier: "Exceptional" | "Strong" | "Average" | "Weak";
  breakdown: {
    github?: {
      score: number;
      metrics: {
        total_repos: number;
        total_commits_last_year: number;
        total_stars: number;
        total_prs: number;
        languages: string[];
        account_age_days: number;
        avg_commits_per_week: number;
        has_readme_ratio: number;
      };
      flags: string[];
      suggestions: Suggestion[];
    };
    resume?: {
      score: number;
      flags: string[];
      suggestions: Suggestion[];
    };
    certificate?: {
      score: number;
      institution_recognized: boolean;
      suggestions: Suggestion[];
    };
  };
  top_suggestions: Suggestion[];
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

// ─── Mock Data ─────────────────────────────────────────────────────

function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function mockGithubAnalysis(username: string): Promise<TrustScoreResponse> {
  await delay(3000); // Simulate API call

  const repos = Math.floor(Math.random() * 40) + 10;
  const commits = Math.floor(Math.random() * 800) + 100;
  const stars = Math.floor(Math.random() * 200);
  const prs = Math.floor(Math.random() * 30);
  const readmeRatio = Math.random() * 0.5 + 0.4;
  
  const githubScore = Math.min(100, Math.floor(
    (repos / 50) * 20 +
    (commits / 1000) * 25 +
    (prs / 30) * 25 +
    (stars / 200) * 15 +
    readmeRatio * 15
  ));

  const flags: string[] = [];
  const suggestions: Suggestion[] = [];

  if (prs < 10) {
    flags.push("Low PR count relative to commits");
    suggestions.push({
      area: "Open Source Contributions",
      tip: "Submit PRs to 3-5 open source projects to demonstrate collaboration",
      impact: "high",
      score_boost: "+8 points",
    });
  }
  if (readmeRatio < 0.6) {
    flags.push(`Only ${Math.round(readmeRatio * 100)}% of repositories have README files`);
    suggestions.push({
      area: "Documentation",
      tip: "Add README files to repositories missing them — shows communication skills",
      impact: "medium",
      score_boost: "+5 points",
    });
  }
  if (repos < 20) {
    suggestions.push({
      area: "Portfolio Breadth",
      tip: "Create more diverse projects across different domains",
      impact: "medium",
      score_boost: "+4 points",
    });
  }

  const trustScore = githubScore;
  const tier = getTier(trustScore);

  return {
    analysis_id: generateId(),
    trust_score: trustScore,
    tier,
    breakdown: {
      github: {
        score: githubScore,
        metrics: {
          total_repos: repos,
          total_commits_last_year: commits,
          total_stars: stars,
          total_prs: prs,
          languages: ["JavaScript", "TypeScript", "Python", "Solidity"].slice(0, Math.floor(Math.random() * 3) + 2),
          account_age_days: Math.floor(Math.random() * 2000) + 365,
          avg_commits_per_week: Math.round((commits / 52) * 10) / 10,
          has_readme_ratio: Math.round(readmeRatio * 100) / 100,
        },
        flags,
        suggestions,
      },
    },
    top_suggestions: suggestions.slice(0, 3),
  };
}

async function mockResumeAnalysis(text: string): Promise<TrustScoreResponse> {
  await delay(2500);

  const wordCount = text.split(/\s+/).length;
  const hasGaps = text.toLowerCase().includes("gap") || Math.random() > 0.5;
  const hasSkillMismatch = Math.random() > 0.6;

  const resumeScore = Math.min(100, Math.floor(
    Math.min(wordCount / 300, 1) * 30 +
    (hasGaps ? 0 : 25) +
    (hasSkillMismatch ? 0 : 20) +
    Math.random() * 25
  ));

  const flags: string[] = [];
  const suggestions: Suggestion[] = [];

  if (hasGaps) {
    flags.push("Timeline gap: 8 months detected between positions (2023-2024)");
    suggestions.push({
      area: "Career Timeline",
      tip: "Address the 8-month gap — mention freelancing, courses, or personal projects during that period",
      impact: "high",
      score_boost: "+10 points",
    });
  }

  if (hasSkillMismatch) {
    flags.push("Skills list doesn't match claimed Senior role");
    suggestions.push({
      area: "Skills Alignment",
      tip: "For a Senior role, highlight leadership and architecture experience — not just coding",
      impact: "high",
      score_boost: "+7 points",
    });
  }

  if (wordCount < 200) {
    flags.push("Resume appears too brief");
    suggestions.push({
      area: "Content Depth",
      tip: "Expand descriptions with quantified achievements (e.g., 'improved performance by 40%')",
      impact: "medium",
      score_boost: "+6 points",
    });
  }

  const trustScore = resumeScore;
  const tier = getTier(trustScore);

  return {
    analysis_id: generateId(),
    trust_score: trustScore,
    tier,
    breakdown: {
      resume: {
        score: resumeScore,
        flags,
        suggestions,
      },
    },
    top_suggestions: suggestions.slice(0, 3),
  };
}

// ─── API Functions ─────────────────────────────────────────────────

export async function analyzeGithub(username: string): Promise<TrustScoreResponse> {
  if (USE_MOCK) {
    return mockGithubAnalysis(username);
  }

  const res = await fetch(`${API_URL}/api/verify/github`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username }),
  });
  if (!res.ok) throw new Error("GitHub analysis failed");
  return res.json();
}

export async function analyzeResume(text: string): Promise<TrustScoreResponse> {
  if (USE_MOCK) {
    return mockResumeAnalysis(text);
  }

  const res = await fetch(`${API_URL}/api/verify/resume`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error("Resume analysis failed");
  return res.json();
}

export async function getAnalysis(id: string): Promise<TrustScoreResponse | null> {
  // Check localStorage first (mock storage)
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem(`questguard_analysis_${id}`);
    if (stored) return JSON.parse(stored);
  }

  if (USE_MOCK) return null;

  const res = await fetch(`${API_URL}/api/analysis/${id}`);
  if (!res.ok) return null;
  return res.json();
}

export function storeAnalysis(data: TrustScoreResponse): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(`questguard_analysis_${data.analysis_id}`, JSON.stringify(data));
    
    // Also store in a list for the dashboard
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
