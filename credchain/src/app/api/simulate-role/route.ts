import { NextRequest, NextResponse } from "next/server";
import { simulateWeeklySchedule } from "@/lib/engines/simulation-engine";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const payload = body?.payload ?? body;
    const { job_role, company_type } = payload ?? {};

    if (typeof job_role !== "string" || !job_role.trim()) {
      return NextResponse.json(
        { error: "Missing input. Provide a non-empty 'job_role'." },
        { status: 400 }
      );
    }

    return NextResponse.json(simulateWeeklySchedule({ job_role, company_type }));
  } catch (err) {
    console.error("Simulation engine error:", err);
    return NextResponse.json(
      { error: "Internal server error during role simulation" },
      { status: 500 }
    );
  }
}
