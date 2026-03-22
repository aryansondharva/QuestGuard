import { NextRequest, NextResponse } from "next/server";
import { analyzeLinkedInProfile } from "@/lib/engines/linkedin-analyzer";
import { computeTrustScore } from "@/lib/engines/trust-score";
import { getPersonaConfig, calculatePersonaScore } from "@/lib/persona-scoring";
import { detectPersona } from "@/lib/persona-detection";
import { randomUUID } from "crypto";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, persona: manualPersona } = body;

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'text' field. Paste your LinkedIn profile text." },
        { status: 400 }
      );
    }

    if (text.trim().length < 50) {
      return NextResponse.json(
        { error: "LinkedIn text too short. Please provide at least a few sentences." },
        { status: 400 }
      );
    }

    if (text.length > 50000) {
      return NextResponse.json(
        { error: "LinkedIn text too long. Maximum 50,000 characters." },
        { status: 400 }
      );
    }

    const result = analyzeLinkedInProfile(text);

    // Auto-detect persona if not manually provided
    let persona = manualPersona;
    let personaDetection = null;
    
    if (!persona) {
      personaDetection = detectPersona({ linkedin: result });
      persona = personaDetection.persona;
    }

    // Apply persona-based scoring if persona is available
    let trustResult: any;
    if (persona) {
      const personaConfig = getPersonaConfig(persona);
      const baseTrustResult = computeTrustScore({ resume: result as any });
      
      // Adjust scores based on persona
      const personaScoreResult = calculatePersonaScore(
        baseTrustResult.trust_score,
        persona,
        {
          linkedin: result,
          positiveFactors: result.flags?.filter((f: string) => !f.includes('limited') && !f.includes('few')),
          negativeFactors: result.flags?.filter((f: string) => f.includes('limited') || f.includes('few'))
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

      if (trustResult.breakdown?.resume) {
        trustResult.breakdown.resume.score = personaScoreResult.score;
      }
    } else {
      trustResult = computeTrustScore({ resume: result as any });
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
      linkedin_analysis: {
        network_score: result.network_score,
        experience_score: result.experience_score,
        credibility_score: result.credibility_score,
        completeness_score: result.completeness_score,
        extracted: result.extracted
      }
    });
  } catch (err) {
    console.error("LinkedIn analysis error:", err);
    return NextResponse.json(
      { error: "Internal server error during analysis" },
      { status: 500 }
    );
  }
}
