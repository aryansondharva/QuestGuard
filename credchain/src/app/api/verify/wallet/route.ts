import { NextRequest, NextResponse } from "next/server";
import { analyzeWallet } from "@/lib/engines/wallet-analyzer";
import { computeTrustScore } from "@/lib/engines/trust-score";
import { randomUUID } from "crypto";
import { getPersonaConfig, calculatePersonaScore } from "@/lib/persona-scoring";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { address, persona: manualPersona } = body;

    if (!address || typeof address !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'address' field. Provide an Ethereum address or ENS name." },
        { status: 400 }
      );
    }

    const result = await analyzeWallet(address);

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    // Usually personas are Student/Industry/Mentor
    let persona = manualPersona;

    let trustResult: any;
    if (persona) {
      const personaConfig = getPersonaConfig(persona);
      const baseTrustResult = computeTrustScore({ wallet: result });
      
      const personaScoreResult = calculatePersonaScore(
        baseTrustResult.trust_score,
        persona,
        {
          wallet: result,
          positiveFactors: result.flags?.filter((f: string) => !f.toLowerCase().includes('no') && !f.toLowerCase().includes('empty')),
          negativeFactors: result.flags?.filter((f: string) => f.toLowerCase().includes('no') || f.toLowerCase().includes('empty'))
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

      if (trustResult.breakdown?.wallet) {
        trustResult.breakdown.wallet.score = personaScoreResult.score;
      }
    } else {
      trustResult = computeTrustScore({ wallet: result });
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
    });
  } catch (err: any) {
    console.error("Wallet analysis error:", err);
    return NextResponse.json(
      { error: "Internal server error during analysis. " + err.message },
      { status: 500 }
    );
  }
}
