import type { BehavioralAnalysisResult } from "./behavioral-analyst";
import type { CareerIntelligenceResult } from "./career-intelligence";

export interface ValidationResult {
  contradictions_found: boolean;
  details: string[];
  risk_flag: "low" | "medium" | "high";
}

interface ValidationPayload {
  candidate_preferences: CareerIntelligenceResult["preferences"] & {
    risk_appetite?: string;
    growth_goal?: string;
  };
  behavioral_traits: BehavioralAnalysisResult["true_work_style"] & {
    contradictions?: string[];
    confidence_score?: number;
  };
}

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

function normalizePayload(input: unknown): ValidationPayload {
  const source = typeof input === "object" && input !== null ? input as Record<string, unknown> : {};
  const candidatePreferences = typeof source.candidate_preferences === "object" && source.candidate_preferences !== null
    ? source.candidate_preferences as Record<string, unknown>
    : {};
  const behavioralTraits = typeof source.behavioral_traits === "object" && source.behavioral_traits !== null
    ? source.behavioral_traits as Record<string, unknown>
    : {};

  return {
    candidate_preferences: {
      speed: typeof candidatePreferences.speed === "string" ? candidatePreferences.speed : "",
      ownership: typeof candidatePreferences.ownership === "string" ? candidatePreferences.ownership : "",
      structure: typeof candidatePreferences.structure === "string" ? candidatePreferences.structure : "",
      work_hours: typeof candidatePreferences.work_hours === "string" ? candidatePreferences.work_hours : "",
      risk_appetite: typeof candidatePreferences.risk_appetite === "string" ? candidatePreferences.risk_appetite : "",
      growth_goal: typeof candidatePreferences.growth_goal === "string" ? candidatePreferences.growth_goal : "",
    },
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
      contradictions: Array.isArray(behavioralTraits.contradictions)
        ? behavioralTraits.contradictions.map(String)
        : [],
      confidence_score: typeof behavioralTraits.confidence_score === "number"
        ? behavioralTraits.confidence_score
        : undefined,
    },
  };
}

export function validateCandidateSignals(rawInput: unknown): ValidationResult {
  const { candidate_preferences, behavioral_traits } = normalizePayload(rawInput);
  const details: string[] = [];

  if (candidate_preferences.speed === "low" && behavioral_traits.speed_preference === "fast") {
    details.push("Candidate says they prefer a slower pace, but behavior signals a fast decision-making style");
  }
  if (candidate_preferences.speed === "high" && behavioral_traits.speed_preference === "slow") {
    details.push("Candidate says they want speed, but behavior suggests preference for a slower and more controlled pace");
  }

  if (candidate_preferences.structure === "structured" && behavioral_traits.structure_preference === "unstructured") {
    details.push("Candidate says they want structure, but behavior suggests comfort with ambiguity and looser environments");
  }
  if (candidate_preferences.structure === "flexible" && behavioral_traits.structure_preference === "structured") {
    details.push("Candidate says they want flexibility, but behavior indicates need for clarity and defined processes");
  }

  if (candidate_preferences.ownership === "high" && behavioral_traits.ownership_level === "low") {
    details.push("Candidate says they want ownership, but behavior suggests preference for guidance and narrower responsibility");
  }
  if (candidate_preferences.ownership === "low" && behavioral_traits.ownership_level === "high") {
    details.push("Candidate says they prefer instructions, but behavior suggests they naturally seek ownership");
  }

  if (candidate_preferences.work_hours === "predictable" && candidate_preferences.risk_appetite === "high") {
    details.push("Candidate wants predictable hours while also signaling high tolerance for startup-like risk and volatility");
  }
  if (candidate_preferences.growth_goal === "move into leadership" && behavioral_traits.ownership_level === "low") {
    details.push("Candidate wants leadership growth, but current behavioral pattern suggests lower appetite for ownership load");
  }
  if (candidate_preferences.growth_goal === "learn faster" && behavioral_traits.structure_preference === "structured") {
    details.push("Candidate wants steep learning, but behavioral style points to stronger need for structured environments");
  }

  details.push(...behavioral_traits.contradictions ?? []);

  const uniqueDetails = unique(details);
  let riskFlag: ValidationResult["risk_flag"] = "low";

  if (uniqueDetails.length >= 4) {
    riskFlag = "high";
  } else if (uniqueDetails.length >= 2) {
    riskFlag = "medium";
  }

  return {
    contradictions_found: uniqueDetails.length > 0,
    details: uniqueDetails,
    risk_flag: riskFlag,
  };
}
