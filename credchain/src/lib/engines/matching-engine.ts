import type { CompanyIntelligenceResult } from "./company-intelligence";
import type { CompanyFitScoreResult } from "./scoring-engine";

export interface MatchEngineResult {
  match_score: number;
  match_reason: string[];
  mismatch_risks: string[];
}

interface MatchingPayload {
  candidate_scores: CompanyFitScoreResult["scores"];
  company_profile: CompanyIntelligenceResult;
}

function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

function normalizePayload(input: unknown): MatchingPayload {
  const source = typeof input === "object" && input !== null ? input as Record<string, unknown> : {};
  const candidateScores = typeof source.candidate_scores === "object" && source.candidate_scores !== null
    ? source.candidate_scores as Record<string, unknown>
    : {};
  const companyProfile = typeof source.company_profile === "object" && source.company_profile !== null
    ? source.company_profile as Record<string, unknown>
    : {};

  return {
    candidate_scores: {
      startup: typeof candidateScores.startup === "number" ? candidateScores.startup : 0,
      growth_company: typeof candidateScores.growth_company === "number" ? candidateScores.growth_company : 0,
      corporate: typeof candidateScores.corporate === "number" ? candidateScores.corporate : 0,
    },
    company_profile: {
      company_type:
        companyProfile.company_type === "startup" ||
        companyProfile.company_type === "growth" ||
        companyProfile.company_type === "corporate"
          ? companyProfile.company_type
          : "",
      decision_speed:
        companyProfile.decision_speed === "fast" ||
        companyProfile.decision_speed === "medium" ||
        companyProfile.decision_speed === "slow"
          ? companyProfile.decision_speed
          : "",
      ownership_level:
        companyProfile.ownership_level === "high" ||
        companyProfile.ownership_level === "medium" ||
        companyProfile.ownership_level === "low"
          ? companyProfile.ownership_level
          : "",
      structure:
        companyProfile.structure === "structured" ||
        companyProfile.structure === "semi-structured" ||
        companyProfile.structure === "unstructured"
          ? companyProfile.structure
          : "",
    },
  };
}

export function computeMatchResult(rawInput: unknown): MatchEngineResult {
  const { candidate_scores, company_profile } = normalizePayload(rawInput);
  const match_reason: string[] = [];
  const mismatch_risks: string[] = [];

  let baseScore = 50;

  if (company_profile.company_type === "startup") {
    baseScore = candidate_scores.startup;
    if (candidate_scores.startup >= 70) {
      match_reason.push("Candidate shows strong alignment with startup-style speed, ambiguity, and ownership");
    } else {
      mismatch_risks.push("Candidate may struggle with the pace and ambiguity common in startup environments");
    }
  } else if (company_profile.company_type === "growth") {
    baseScore = candidate_scores.growth_company;
    if (candidate_scores.growth_company >= 70) {
      match_reason.push("Candidate is well aligned for a scaling company that mixes execution speed with growing process");
    } else {
      mismatch_risks.push("Candidate may not fully match the balance of speed and process expected in a growth-stage company");
    }
  } else if (company_profile.company_type === "corporate") {
    baseScore = candidate_scores.corporate;
    if (candidate_scores.corporate >= 70) {
      match_reason.push("Candidate appears aligned with structured environments and more predictable operating rhythms");
    } else {
      mismatch_risks.push("Candidate may feel constrained by the structure and slower pace of a corporate environment");
    }
  }

  if (company_profile.decision_speed === "fast") {
    if (candidate_scores.startup >= 65) {
      baseScore += 6;
      match_reason.push("Candidate profile suggests comfort with quick decisions and fast execution");
    } else {
      baseScore -= 6;
      mismatch_risks.push("Company moves quickly, while candidate fit signals suggest lower comfort with high-speed decisions");
    }
  } else if (company_profile.decision_speed === "slow") {
    if (candidate_scores.corporate >= 65) {
      baseScore += 6;
      match_reason.push("Candidate fit suggests tolerance for layered decisions and longer planning cycles");
    } else {
      baseScore -= 6;
      mismatch_risks.push("Candidate may become frustrated by slower decision cycles and heavier approvals");
    }
  } else if (company_profile.decision_speed === "medium") {
    if (candidate_scores.growth_company >= 65) {
      baseScore += 4;
      match_reason.push("Candidate profile fits a balanced operating rhythm with both speed and coordination");
    }
  }

  if (company_profile.ownership_level === "high") {
    if (candidate_scores.startup >= 70 || candidate_scores.growth_company >= 75) {
      baseScore += 5;
      match_reason.push("High ownership expectations align with the candidate's stronger autonomy profile");
    } else {
      baseScore -= 7;
      mismatch_risks.push("Role expects high ownership, which may exceed the candidate's current comfort zone");
    }
  } else if (company_profile.ownership_level === "low") {
    if (candidate_scores.corporate >= 65) {
      baseScore += 4;
      match_reason.push("Candidate appears comfortable in environments with clearer role boundaries");
    } else {
      baseScore -= 4;
      mismatch_risks.push("Candidate may want more ownership than this company typically offers");
    }
  }

  if (company_profile.structure === "unstructured") {
    if (candidate_scores.startup >= 70) {
      baseScore += 5;
      match_reason.push("Candidate is likely to handle ambiguity and evolving processes well");
    } else {
      baseScore -= 8;
      mismatch_risks.push("Candidate may find the company too ambiguous or lacking in process");
    }
  } else if (company_profile.structure === "structured") {
    if (candidate_scores.corporate >= 70) {
      baseScore += 5;
      match_reason.push("Candidate profile aligns with structured workflows and defined processes");
    } else {
      baseScore -= 6;
      mismatch_risks.push("Candidate may feel slowed down by highly structured workflows");
    }
  } else if (company_profile.structure === "semi-structured") {
    if (candidate_scores.growth_company >= 70) {
      baseScore += 4;
      match_reason.push("Candidate is well suited to an environment with some process but room for change");
    }
  }

  return {
    match_score: clamp(baseScore),
    match_reason: unique(match_reason),
    mismatch_risks: unique(mismatch_risks),
  };
}
