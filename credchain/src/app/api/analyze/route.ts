/**
 * Multi-Agent Orchestrator Endpoint
 *
 * Accepts ALL signals at once, runs agents in parallel,
 * aggregates into a single Trust Score.
 *
 * POST /api/analyze
 * Body: {
 *   github_username?: string,
 *   resume_text?: string,
 *   linkedin_text?: string,
 *   certificate_text?: string,
 *   name?: string
 * }
 */

import { NextRequest, NextResponse } from "next/server";
import { analyzeGitHub } from "@/lib/engines/github-analyzer";
import { analyzeResume } from "@/lib/engines/resume-analyzer";
import { analyzeLinkedIn } from "@/lib/engines/linkedin-analyzer";
import { analyzeCertificate } from "@/lib/engines/certificate-analyzer";
import { computeTrustScore } from "@/lib/engines/trust-score";
import { randomUUID } from "crypto";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { github_username, resume_text, linkedin_text, certificate_text, name } = body;

    if (!github_username && !resume_text && !linkedin_text && !certificate_text) {
      return NextResponse.json(
        { error: "Provide at least one signal: github_username, resume_text, linkedin_text, or certificate_text" },
        { status: 400 }
      );
    }

    // Run ALL agents in parallel
    const [githubResult, resumeResult, linkedinResult, certResult] = await Promise.all([
      github_username
        ? analyzeGitHub(github_username.trim().replace(/^@/, ""))
        : Promise.resolve(null),
      resume_text
        ? Promise.resolve(analyzeResume(resume_text))
        : Promise.resolve(null),
      linkedin_text
        ? Promise.resolve(analyzeLinkedIn(linkedin_text))
        : Promise.resolve(null),
      certificate_text
        ? Promise.resolve(analyzeCertificate(certificate_text))
        : Promise.resolve(null),
    ]);

    // Build input for Trust Score engine
    const input: Parameters<typeof computeTrustScore>[0] = {};

    if (githubResult && !("error" in githubResult)) {
      input.github = githubResult;
    }
    // Use resume OR linkedin (whichever was provided — linkedin maps to resume signal)
    if (resumeResult) {
      input.resume = resumeResult;
    } else if (linkedinResult) {
      // Map LinkedIn analysis into resume signal format
      input.resume = {
        category: "resume",
        overall_score: linkedinResult.overall_score,
        consistency_score: linkedinResult.completeness_score,
        experience_score: linkedinResult.experience_score,
        extracted: {
          skills: [],
          job_count: linkedinResult.metrics.experience_entries,
          education_mentioned: linkedinResult.metrics.has_education,
          years_of_experience: linkedinResult.metrics.years_of_experience,
          has_quantifiable_achievements: false,
        },
        flags: linkedinResult.flags,
        suggestions: linkedinResult.suggestions,
      };
    }
    if (certResult) {
      input.certificate = {
        score: certResult.overall_score,
        suggestions: certResult.suggestions,
      };
    }

    const trustResult = computeTrustScore(input);

    // Build comprehensive breakdown
    const breakdown: Record<string, unknown> = { ...trustResult.breakdown };
    if (linkedinResult) {
      breakdown.linkedin = {
        score: linkedinResult.overall_score,
        completeness_score: linkedinResult.completeness_score,
        experience_score: linkedinResult.experience_score,
        metrics: linkedinResult.metrics,
        flags: linkedinResult.flags,
        suggestions: linkedinResult.suggestions,
      };
    }
    if (certResult) {
      breakdown.certificate = {
        score: certResult.overall_score,
        institution_score: certResult.institution_score,
        completeness_score: certResult.completeness_score,
        extracted: certResult.extracted,
        flags: certResult.flags,
        suggestions: certResult.suggestions,
      };
    }

    // Collect all signals provided
    const signals: string[] = [];
    if (githubResult && !("error" in githubResult)) signals.push("github");
    if (resumeResult) signals.push("resume");
    if (linkedinResult) signals.push("linkedin");
    if (certResult) signals.push("certificate");

    return NextResponse.json({
      analysis_id: randomUUID(),
      name: name || github_username || "Anonymous",
      trust_score: trustResult.trust_score,
      tier: trustResult.tier,
      breakdown,
      signals_provided: signals,
      top_suggestions: trustResult.top_suggestions,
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
