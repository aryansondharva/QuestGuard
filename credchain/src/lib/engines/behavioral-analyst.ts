import type { CareerIntelligenceResult } from "./career-intelligence";

export interface BehavioralAnalysisResult {
  true_work_style: {
    speed_preference: "fast" | "medium" | "slow";
    structure_preference: "structured" | "unstructured";
    ownership_level: "high" | "medium" | "low";
  };
  contradictions: string[];
  confidence_score: number;
}

type StructuredSignals = CareerIntelligenceResult;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

function normalizeSignals(input: unknown): StructuredSignals {
  const source = typeof input === "object" && input !== null ? input as Record<string, unknown> : {};
  const preferences = typeof source.preferences === "object" && source.preferences !== null
    ? source.preferences as Record<string, unknown>
    : {};

  return {
    triggers: Array.isArray(source.triggers) ? source.triggers.map(String) : [],
    frustrations: Array.isArray(source.frustrations) ? source.frustrations.map(String) : [],
    preferences: {
      speed: typeof preferences.speed === "string" ? preferences.speed : "",
      ownership: typeof preferences.ownership === "string" ? preferences.ownership : "",
      structure: typeof preferences.structure === "string" ? preferences.structure : "",
      work_hours: typeof preferences.work_hours === "string" ? preferences.work_hours : "",
    },
    risk_appetite: typeof source.risk_appetite === "string" ? source.risk_appetite : "",
    growth_goal: typeof source.growth_goal === "string" ? source.growth_goal : "",
  };
}

export function analyzeBehavioralTraits(rawSignals: unknown): BehavioralAnalysisResult {
  const signals = normalizeSignals(rawSignals);
  const triggers = signals.triggers.map((item) => item.toLowerCase());
  const frustrations = signals.frustrations.map((item) => item.toLowerCase());
  const growthGoal = signals.growth_goal.toLowerCase();
  const riskAppetite = signals.risk_appetite.toLowerCase();

  let speedScore = 0;
  let structureScore = 0;
  let ownershipScore = 0;
  let confidence = 35;
  const contradictions: string[] = [];

  if (signals.preferences.speed === "high") speedScore += 2;
  if (signals.preferences.speed === "balanced") speedScore += 1;
  if (signals.preferences.speed === "low") speedScore -= 2;

  if (triggers.includes("slow environment") || frustrations.includes("slow decision-making")) {
    speedScore += 2;
    confidence += 12;
  }
  if (triggers.includes("work-life imbalance") || frustrations.includes("long working hours")) {
    speedScore -= 1;
    confidence += 6;
  }
  if (growthGoal === "learn faster" || riskAppetite === "high") {
    speedScore += 1;
    confidence += 8;
  }

  if (signals.preferences.structure === "structured") structureScore += 2;
  if (signals.preferences.structure === "balanced") structureScore += 1;
  if (signals.preferences.structure === "flexible") structureScore -= 2;

  if (frustrations.includes("unclear expectations")) {
    structureScore += 2;
    confidence += 10;
  }
  if (riskAppetite === "high" || growthGoal === "learn faster") {
    structureScore -= 1;
    confidence += 8;
  }
  if (triggers.includes("poor leadership") || frustrations.includes("office politics")) {
    structureScore += 1;
    confidence += 6;
  }

  if (signals.preferences.ownership === "high") ownershipScore += 2;
  if (signals.preferences.ownership === "moderate") ownershipScore += 1;
  if (signals.preferences.ownership === "low") ownershipScore -= 2;

  if (triggers.includes("lack of ownership") || frustrations.includes("lack of ownership")) {
    ownershipScore += 2;
    confidence += 12;
  }
  if (growthGoal === "lead larger projects" || growthGoal === "move into leadership") {
    ownershipScore += 2;
    confidence += 10;
  }
  if (riskAppetite === "low" && growthGoal === "join a stable long-term team") {
    ownershipScore -= 1;
    confidence += 4;
  }

  if ((signals.preferences.speed === "low" || signals.preferences.work_hours === "predictable") && riskAppetite === "high") {
    contradictions.push("Wants predictability but also signals comfort with high-risk, fast-changing environments");
  }
  if (signals.preferences.structure === "structured" && growthGoal === "learn faster") {
    contradictions.push("Seeks clear structure while also signaling willingness to grow in ambiguous environments");
  }
  if ((signals.preferences.ownership === "low" || triggers.includes("work-life imbalance")) && growthGoal === "move into leadership") {
    contradictions.push("Leadership aspiration is present, but current signals suggest caution around responsibility load");
  }
  if (signals.preferences.structure === "flexible" && frustrations.includes("unclear expectations")) {
    contradictions.push("Claims comfort with flexibility, yet reacts negatively to ambiguity and shifting expectations");
  }

  const true_work_style = {
    speed_preference: speedScore >= 2 ? "fast" : speedScore <= -1 ? "slow" : "medium",
    structure_preference: structureScore >= 1 ? "structured" : "unstructured",
    ownership_level: ownershipScore >= 2 ? "high" : ownershipScore <= -1 ? "low" : "medium",
  } as const;

  const evidencePoints = unique([
    ...signals.triggers,
    ...signals.frustrations,
    signals.preferences.speed,
    signals.preferences.ownership,
    signals.preferences.structure,
    signals.preferences.work_hours,
    signals.risk_appetite,
    signals.growth_goal,
  ].filter(Boolean)).length;

  confidence += evidencePoints * 4;
  confidence -= contradictions.length * 6;

  return {
    true_work_style,
    contradictions: unique(contradictions),
    confidence_score: clamp(confidence, 0, 100),
  };
}
