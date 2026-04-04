import { NextRequest, NextResponse } from "next/server";

import { mockBfsiJobs } from "@/lib/matching/mock-bfsi-jobs";
import { computeRelevanceMatrix } from "@/lib/matching/relevance-matrix";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const resumeText = typeof body.resume_text === "string" ? body.resume_text.trim() : "";
    const chatSummary = typeof body.chat_summary === "string" ? body.chat_summary.trim() : "";
    const jobs = Array.isArray(body.jobs) && body.jobs.length ? body.jobs : mockBfsiJobs;

    if (!resumeText || resumeText.split(/\s+/).length < 20) {
      return NextResponse.json(
        { error: "Resume text is required and should be at least 20 words." },
        { status: 400 }
      );
    }

    if (!chatSummary || chatSummary.split(/\s+/).length < 10) {
      return NextResponse.json(
        { error: "Chat summary is required and should be at least 10 words." },
        { status: 400 }
      );
    }

    const result = computeRelevanceMatrix({
      candidate_name: body.candidate_name,
      resume_text: resumeText,
      chat_summary: chatSummary,
      jobs,
      candidate_preferences: body.candidate_preferences || {},
      candidate_profile: body.candidate_profile || {},
      top_k: body.top_k,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Job match analysis error:", error);
    return NextResponse.json(
      { error: "Failed to compute recruiter-candidate relevance matrix." },
      { status: 500 }
    );
  }
}
