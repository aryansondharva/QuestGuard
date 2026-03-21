import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "QuestGuard Trust Score API",
    version: "1.0.0",
    engines: ["github", "resume"],
    timestamp: new Date().toISOString(),
  });
}
