/**
 * QuestGuard API Client
 * 
 * Handles communication with the FastAPI backend.
 * Provides mock data for hackathon demo development.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface AnalysisResponse {
  analysis_id: string;
  trust_score: number;
  tier: string;
  breakdown: {
    github?: {
      score: number;
      metrics: any;
      flags: string[];
      suggestions: any[];
    };
    resume?: {
      score: number;
      flags: string[];
      suggestions: any[];
    };
    certificate?: {
      score: number;
      institution_recognized: boolean;
      suggestions: any[];
    };
  };
  top_suggestions: string[];
}

const MOCK_RESPONSE: AnalysisResponse = {
  analysis_id: "mock-123",
  trust_score: 78,
  tier: "Strong",
  breakdown: {
    github: {
      score: 82,
      metrics: {
        total_repos: 42,
        total_commits_last_year: 847,
        total_stars: 156,
        total_prs: 23,
        languages: ["Python", "TypeScript", "Solidity"],
        account_age_days: 1825,
        avg_commits_per_week: 16.3,
        has_readme_ratio: 0.7
      },
      flags: ["Low PR count relative to commits"],
      suggestions: [
        {
          area: "Open Source Contributions",
          tip: "Submit PRs to 3-5 open source projects to demonstrate collaboration",
          impact: "high",
          score_boost: "+8 points"
        },
        {
          area: "Documentation",
          tip: "Add README files to repositories missing them (30% of yours lack one)",
          impact: "medium",
          score_boost: "+5 points"
        }
      ]
    },
    resume: {
      score: 65,
      flags: [
        "Timeline gap: 8 months between positions (2023-2024)",
        "Skills list doesn't match claimed Senior role"
      ],
      suggestions: [
        {
          area: "Career Timeline",
          tip: "Address the 8-month gap — mention freelancing, courses, or personal projects",
          impact: "high",
          score_boost: "+10 points"
        },
        {
          area: "Skills Alignment",
          tip: "For a Senior role, highlight leadership and architecture experience",
          impact: "high",
          score_boost: "+7 points"
        }
      ]
    },
    certificate: {
      score: 92,
      institution_recognized: true,
      suggestions: []
    }
  },
  top_suggestions: [
    "Address resume timeline gap (+10 pts)",
    "Contribute to open source (+8 pts)",
    "Align skills with target role (+7 pts)"
  ]
};

async function simulateDelay(ms: number = 2000) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function analyzeGithub(username: string): Promise<AnalysisResponse> {
  // Try real API first
  try {
    const res = await fetch(`${API_URL}/api/verify/github`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username }),
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn("Real API failed, falling back to mock data", err);
  }

  // Fallback to mock
  await simulateDelay(2500);
  return MOCK_RESPONSE;
}

export async function analyzeResume(text: string): Promise<AnalysisResponse> {
  try {
    const res = await fetch(`${API_URL}/api/verify/resume`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn("Real API failed, falling back to mock data", err);
  }

  await simulateDelay(3000);
  return MOCK_RESPONSE;
}

export async function getAnalysis(id: string): Promise<AnalysisResponse> {
  try {
    const res = await fetch(`${API_URL}/api/analysis/${id}`);
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn("Real API failed, falling back to mock data", err);
  }

  return MOCK_RESPONSE;
}
