/**
 * Multi-Agent Orchestrator Endpoint
 *
 * Accepts multiple signals at once, runs agents in parallel,
 * aggregates into a single Trust Score. This mirrors what n8n does
 * but runs natively in Next.js as a fallback.
 *
 * POST /api/analyze
 * Body: {
 *   github_username?: string,
 *   resume_text?: string,
 *   name?: string
 * }
 */

import { NextRequest, NextResponse } from "next/server";
import { analyzeGitHub } from "@/lib/engines/github-analyzer";
import { analyzeResume } from "@/lib/engines/resume-analyzer";
import { computeTrustScore } from "@/lib/engines/trust-score";
import { randomUUID } from "crypto";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { github_username, resume_text, name } = body;

    if (!github_username && !resume_text) {
      return NextResponse.json(
        { error: "Provide at least one signal: github_username or resume_text" },
        { status: 400 }
      );
    }

    // Run agents in parallel
    const [githubResult, resumeResult] = await Promise.all([
      github_username
        ? analyzeGitHub(github_username.trim().replace(/^@/, ""))
        : Promise.resolve(null),
      resume_text
        ? Promise.resolve(analyzeResume(resume_text))
        : Promise.resolve(null),
    ]);

    // Build input for Trust Score engine
    const input: Parameters<typeof computeTrustScore>[0] = {};

    if (githubResult && !("error" in githubResult)) {
      input.github = githubResult;
    }
    if (resumeResult) {
      input.resume = resumeResult;
    }

    const trustResult = computeTrustScore(input);

    return NextResponse.json({
      analysis_id: randomUUID(),
      name: name || github_username || "Anonymous",
      ...trustResult,
      analyzed_at: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Multi-agent analysis error:", err);
    return NextResponse.json(
      { error: "Analysis pipeline failed" },
      { status: 500 }
    );
  }
}
