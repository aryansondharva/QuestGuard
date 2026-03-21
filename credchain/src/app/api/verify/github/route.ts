import { NextRequest, NextResponse } from "next/server";
import { analyzeGitHub } from "@/lib/engines/github-analyzer";
import { computeTrustScore } from "@/lib/engines/trust-score";
import { randomUUID } from "crypto";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username } = body;

    if (!username || typeof username !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'username' field" },
        { status: 400 }
      );
    }

    const trimmed = username.trim().replace(/^@/, "");
    if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/.test(trimmed)) {
      return NextResponse.json(
        { error: "Invalid GitHub username format" },
        { status: 400 }
      );
    }

    const result = await analyzeGitHub(trimmed);

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }

    // Compute Trust Score with just GitHub signal
    const trustResult = computeTrustScore({ github: result });

    return NextResponse.json({
      analysis_id: randomUUID(),
      trust_score: trustResult.trust_score,
      tier: trustResult.tier,
      breakdown: trustResult.breakdown,
      signals_provided: trustResult.signals_provided,
      top_suggestions: trustResult.top_suggestions,
    });
  } catch (err) {
    console.error("GitHub analysis error:", err);
    return NextResponse.json(
      { error: "Internal server error during analysis" },
      { status: 500 }
    );
  }
}
