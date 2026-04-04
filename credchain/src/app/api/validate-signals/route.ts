import { NextRequest, NextResponse } from "next/server";
import { validateCandidateSignals } from "@/lib/engines/validation-engine";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const payload = body?.payload ?? body;

    const hasPreferences = payload && typeof payload.candidate_preferences === "object";
    const hasBehavior = payload && typeof payload.behavioral_traits === "object";

    if (!hasPreferences || !hasBehavior) {
      return NextResponse.json(
        { error: "Missing input. Provide both 'candidate_preferences' and 'behavioral_traits'." },
        { status: 400 }
      );
    }

    return NextResponse.json(validateCandidateSignals(payload));
  } catch (err) {
    console.error("Validation engine error:", err);
    return NextResponse.json(
      { error: "Internal server error during contradiction validation" },
      { status: 500 }
    );
  }
}
