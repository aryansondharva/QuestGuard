import { NextRequest, NextResponse } from "next/server";
import { analyzeCompanyIntelligence } from "@/lib/engines/company-intelligence";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, input, company_description } = body;
    const rawText =
      typeof text === "string" ? text :
      typeof input === "string" ? input :
      typeof company_description === "string" ? company_description :
      "";

    if (!rawText.trim()) {
      return NextResponse.json(
        { error: "Missing company text. Provide it in 'text', 'input', or 'company_description'." },
        { status: 400 }
      );
    }

    if (rawText.length > 20000) {
      return NextResponse.json(
        { error: "Input text too long. Maximum 20,000 characters." },
        { status: 400 }
      );
    }

    return NextResponse.json(analyzeCompanyIntelligence(rawText));
  } catch (err) {
    console.error("Company intelligence error:", err);
    return NextResponse.json(
      { error: "Internal server error during company classification" },
      { status: 500 }
    );
  }
}
