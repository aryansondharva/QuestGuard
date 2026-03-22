import { NextRequest, NextResponse } from "next/server";
import { analyzeGitHub } from "@/lib/engines/github-analyzer";
import { computeTrustScore } from "@/lib/engines/trust-score";
import { getPersonaConfig, calculatePersonaScore } from "@/lib/persona-scoring";
import { detectPersona } from "@/lib/persona-detection";
import { randomUUID } from "crypto";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, persona: manualPersona } = body;

    if (!username || typeof username !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'username' field" },
        { status: 400 }
      );
    }

    const trimmed = username.trim().replace(/^@/, "");
    if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/.test(trimmed)) {
      return NextResponse.json(
        { error: "Invalid GitHub username format" },
        { status: 400 }
      );
    }

    const result = await analyzeGitHub(trimmed);

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }

    // Auto-detect persona if not manually provided
    let persona = manualPersona;
    let personaDetection = null;
    
    if (!persona) {
      personaDetection = detectPersona({ github: result });
      persona = personaDetection.persona;
    }

    // Apply persona-based scoring
    let trustResult: any;
    if (persona) {
      const personaConfig = getPersonaConfig(persona);
      const baseTrustResult = computeTrustScore({ github: result });
      
      // Adjust scores based on persona
      const personaScoreResult = calculatePersonaScore(
        baseTrustResult.trust_score,
        persona,
        {
          github: result,
          positiveFactors: result.flags?.filter((f: string) => !f.includes('low') && !f.includes('missing')),
          negativeFactors: result.flags?.filter((f: string) => f.includes('low') || f.includes('missing'))
        }
      );

      let newTier = "Weak";
      if (personaScoreResult.score >= 85) newTier = "Exceptional";
      else if (personaScoreResult.score >= 70) newTier = "Strong";
      else if (personaScoreResult.score >= 50) newTier = "Average";

      trustResult = {
        ...baseTrustResult,
        trust_score: personaScoreResult.score,
        tier: newTier,
        persona_insights: personaScoreResult.insights,
        persona_breakdown: personaScoreResult.breakdown,
        persona_type: persona,
        persona_recommendations: personaScoreResult.recommendations
      };
      
      if (trustResult.breakdown?.github) {
        trustResult.breakdown.github.score = personaScoreResult.score;
      }
    } else {
      trustResult = computeTrustScore({ github: result });
    }

    return NextResponse.json({
      analysis_id: randomUUID(),
      trust_score: trustResult.trust_score,
      tier: trustResult.tier,
      breakdown: trustResult.breakdown,
      signals_provided: trustResult.signals_provided,
      top_suggestions: trustResult.top_suggestions,
      persona_insights: trustResult.persona_insights,
      persona_breakdown: trustResult.persona_breakdown,
      persona_type: trustResult.persona_type,
      persona_recommendations: trustResult.persona_recommendations,
      auto_detected_persona: personaDetection,
    });
  } catch (err) {
    console.error("GitHub analysis error:", err);
    return NextResponse.json(
      { error: "Internal server error during analysis" },
      { status: 500 }
    );
  }
}
