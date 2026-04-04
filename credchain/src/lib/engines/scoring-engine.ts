import type { BehavioralAnalysisResult } from "./behavioral-analyst";

export interface CompanyFitScoreResult {
  scores: {
    startup: number;
    growth_company: number;
    corporate: number;
  };
}

interface ScoringPayload {
  behavioral_traits: BehavioralAnalysisResult["true_work_style"];
  risk_appetite?: string;
  growth_goal?: string;
}

function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function normalizePayload(input: unknown): ScoringPayload {
  const source = typeof input === "object" && input !== null ? input as Record<string, unknown> : {};
  const behavioralTraits = typeof source.behavioral_traits === "object" && source.behavioral_traits !== null
    ? source.behavioral_traits as Record<string, unknown>
    : {};

  return {
    behavioral_traits: {
      speed_preference:
        behavioralTraits.speed_preference === "fast" ||
        behavioralTraits.speed_preference === "medium" ||
        behavioralTraits.speed_preference === "slow"
          ? behavioralTraits.speed_preference
          : "medium",
      structure_preference:
        behavioralTraits.structure_preference === "structured" ||
        behavioralTraits.structure_preference === "unstructured"
          ? behavioralTraits.structure_preference
          : "structured",
      ownership_level:
        behavioralTraits.ownership_level === "high" ||
        behavioralTraits.ownership_level === "medium" ||
        behavioralTraits.ownership_level === "low"
          ? behavioralTraits.ownership_level
          : "medium",
    },
    risk_appetite: typeof source.risk_appetite === "string" ? source.risk_appetite.toLowerCase() : "",
    growth_goal: typeof source.growth_goal === "string" ? source.growth_goal.toLowerCase() : "",
  };
}

export function scoreCandidateFit(rawInput: unknown): CompanyFitScoreResult {
  const { behavioral_traits, risk_appetite, growth_goal } = normalizePayload(rawInput);

  let startup = 50;
  let growthCompany = 50;
  let corporate = 50;

  if (behavioral_traits.speed_preference === "fast") {
    startup += 18;
    growthCompany += 10;
    corporate -= 10;
  } else if (behavioral_traits.speed_preference === "medium") {
    growthCompany += 10;
    corporate += 4;
  } else {
    startup -= 12;
    growthCompany -= 4;
    corporate += 16;
  }

  if (behavioral_traits.structure_preference === "unstructured") {
    startup += 18;
    growthCompany += 8;
    corporate -= 16;
  } else {
    startup -= 8;
    growthCompany += 6;
    corporate += 18;
  }

  if (behavioral_traits.ownership_level === "high") {
    startup += 16;
    growthCompany += 12;
    corporate -= 6;
  } else if (behavioral_traits.ownership_level === "medium") {
    growthCompany += 8;
    corporate += 2;
  } else {
    startup -= 12;
    growthCompany -= 6;
    corporate += 14;
  }

  if (risk_appetite === "high") {
    startup += 20;
    growthCompany += 8;
    corporate -= 18;
  } else if (risk_appetite === "medium") {
    growthCompany += 12;
    corporate += 4;
  } else if (risk_appetite === "low") {
    startup -= 18;
    growthCompany -= 4;
    corporate += 20;
  }

  if (growth_goal === "learn faster" || growth_goal === "work on high-impact problems") {
    startup += 10;
    growthCompany += 14;
    corporate -= 6;
  }
  if (growth_goal === "lead larger projects" || growth_goal === "move into leadership") {
    startup += 8;
    growthCompany += 16;
    corporate += 4;
  }
  if (growth_goal === "build deeper expertise") {
    growthCompany += 8;
    corporate += 10;
  }
  if (growth_goal === "join a stable long-term team") {
    startup -= 10;
    growthCompany += 4;
    corporate += 18;
  }
  if (growth_goal === "increase compensation") {
    growthCompany += 10;
    corporate += 8;
  }

  return {
    scores: {
      startup: clamp(startup),
      growth_company: clamp(growthCompany),
      corporate: clamp(corporate),
    },
  };
}
