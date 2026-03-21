import { NextRequest, NextResponse } from "next/server";
import { analyzeResume } from "@/lib/engines/resume-analyzer";
import { computeTrustScore } from "@/lib/engines/trust-score";
import { randomUUID } from "crypto";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text } = body;

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'text' field. Paste your resume or LinkedIn profile text." },
        { status: 400 }
      );
    }

    if (text.trim().length < 50) {
      return NextResponse.json(
        { error: "Resume text too short. Please provide at least a few sentences." },
        { status: 400 }
      );
    }

    if (text.length > 50000) {
      return NextResponse.json(
        { error: "Resume text too long. Maximum 50,000 characters." },
        { status: 400 }
      );
    }

    const result = analyzeResume(text);

    // Compute Trust Score with just resume signal
    const trustResult = computeTrustScore({ resume: result });

    return NextResponse.json({
      analysis_id: randomUUID(),
      trust_score: trustResult.trust_score,
      tier: trustResult.tier,
      breakdown: trustResult.breakdown,
      signals_provided: trustResult.signals_provided,
      top_suggestions: trustResult.top_suggestions,
    });
  } catch (err) {
    console.error("Resume analysis error:", err);
    return NextResponse.json(
      { error: "Internal server error during analysis" },
      { status: 500 }
    );
  }
}
