import { NextRequest, NextResponse } from "next/server";
import { analyzeLinkedIn } from "@/lib/engines/linkedin-analyzer";
import { computeTrustScore } from "@/lib/engines/trust-score";
import { randomUUID } from "crypto";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, url } = body;

    // Accept either pasted text or URL (URL scraping is stretch — for now text only)
    const profileText = text || "";

    if (!profileText || profileText.trim().length < 30) {
      return NextResponse.json(
        { error: "Paste your LinkedIn profile text (copy from your LinkedIn page). Minimum 30 characters." },
        { status: 400 }
      );
    }

    const result = analyzeLinkedIn(profileText);

    // Compute Trust Score with LinkedIn as a signal
    // Map LinkedIn score into the trust score engine format
    const trustResult = computeTrustScore({
      // LinkedIn maps to "resume" signal for now in the trust engine
      // since it's similar content
      resume: {
        category: "resume",
        overall_score: result.overall_score,
        consistency_score: result.completeness_score,
        experience_score: result.experience_score,
        extracted: {
          skills: [],
          job_count: result.metrics.experience_entries,
          education_mentioned: result.metrics.has_education,
          years_of_experience: result.metrics.years_of_experience,
          has_quantifiable_achievements: false,
        },
        flags: result.flags,
        suggestions: result.suggestions,
      },
    });

    return NextResponse.json({
      analysis_id: randomUUID(),
      trust_score: trustResult.trust_score,
      tier: trustResult.tier,
      breakdown: {
        linkedin: {
          score: result.overall_score,
          completeness_score: result.completeness_score,
          experience_score: result.experience_score,
          metrics: result.metrics,
          flags: result.flags,
          suggestions: result.suggestions,
        },
      },
      signals_provided: ["linkedin"],
      top_suggestions: result.suggestions.slice(0, 5),
    });
  } catch (err) {
    console.error("LinkedIn analysis error:", err);
    return NextResponse.json(
      { error: "LinkedIn analysis failed" },
      { status: 500 }
    );
  }
}
