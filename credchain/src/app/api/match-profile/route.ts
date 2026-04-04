import { NextRequest, NextResponse } from "next/server";
import { computeMatchResult } from "@/lib/engines/matching-engine";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const payload = body?.payload ?? body;

    const hasScores = payload && typeof payload.candidate_scores === "object";
    const hasCompany = payload && typeof payload.company_profile === "object";

    if (!hasScores || !hasCompany) {
      return NextResponse.json(
        { error: "Missing input. Provide both 'candidate_scores' and 'company_profile'." },
        { status: 400 }
      );
    }

    return NextResponse.json(computeMatchResult(payload));
  } catch (err) {
    console.error("Matching engine error:", err);
    return NextResponse.json(
      { error: "Internal server error during candidate-company matching" },
      { status: 500 }
    );
  }
}
