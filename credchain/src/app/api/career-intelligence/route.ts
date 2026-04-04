import { NextRequest, NextResponse } from "next/server";
import { extractCareerIntelligence } from "@/lib/engines/career-intelligence";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, input } = body;
    const rawText = typeof text === "string" ? text : typeof input === "string" ? input : "";

    if (!rawText.trim()) {
      return NextResponse.json(
        { error: "Missing input text. Provide candidate responses in 'text' or 'input'." },
        { status: 400 }
      );
    }

    if (rawText.length > 20000) {
      return NextResponse.json(
        { error: "Input text too long. Maximum 20,000 characters." },
        { status: 400 }
      );
    }

    return NextResponse.json(extractCareerIntelligence(rawText));
  } catch (err) {
    console.error("Career intelligence extraction error:", err);
    return NextResponse.json(
      { error: "Internal server error during career intelligence extraction" },
      { status: 500 }
    );
  }
}
