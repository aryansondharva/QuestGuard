import { NextRequest, NextResponse } from "next/server";
import { generateCareerAdvice } from "@/lib/engines/career-advisor";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const payload = body?.payload ?? body;

    const hasMatch = payload && typeof payload.match_result === "object";
    const hasProfile = payload && typeof payload.candidate_profile === "object";

    if (!hasMatch || !hasProfile) {
      return NextResponse.json(
        { error: "Missing input. Provide both 'match_result' and 'candidate_profile'." },
        { status: 400 }
      );
    }

    return NextResponse.json(generateCareerAdvice(payload));
  } catch (err) {
    console.error("Career advisor error:", err);
    return NextResponse.json(
      { error: "Internal server error during career advice generation" },
      { status: 500 }
    );
  }
}
