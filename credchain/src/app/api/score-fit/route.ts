import { NextRequest, NextResponse } from "next/server";
import { scoreCandidateFit } from "@/lib/engines/scoring-engine";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const payload = body?.payload ?? body;

    const hasBehavior = payload && typeof payload.behavioral_traits === "object";

    if (!hasBehavior) {
      return NextResponse.json(
        { error: "Missing input. Provide 'behavioral_traits' with optional 'risk_appetite' and 'growth_goal'." },
        { status: 400 }
      );
    }

    return NextResponse.json(scoreCandidateFit(payload));
  } catch (err) {
    console.error("Scoring engine error:", err);
    return NextResponse.json(
      { error: "Internal server error during fit scoring" },
      { status: 500 }
    );
  }
}
