import { NextRequest, NextResponse } from "next/server";
import { analyzeBehavioralTraits } from "@/lib/engines/behavioral-analyst";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const signals = body?.signals ?? body?.input ?? body;

    if (!signals || typeof signals !== "object") {
      return NextResponse.json(
        { error: "Missing structured candidate signals. Provide them in 'signals' or 'input'." },
        { status: 400 }
      );
    }

    return NextResponse.json(analyzeBehavioralTraits(signals));
  } catch (err) {
    console.error("Behavioral analysis error:", err);
    return NextResponse.json(
      { error: "Internal server error during behavioral analysis" },
      { status: 500 }
    );
  }
}
