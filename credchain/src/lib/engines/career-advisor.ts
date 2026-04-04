import type { CareerIntelligenceResult } from "./career-intelligence";
import type { MatchEngineResult } from "./matching-engine";

export interface CareerAdvisorResult {
  advice: string;
}

interface CareerAdvisorPayload {
  match_result: MatchEngineResult;
  candidate_profile: Partial<CareerIntelligenceResult> & {
    name?: string;
  };
}

function normalizePayload(input: unknown): CareerAdvisorPayload {
  const source = typeof input === "object" && input !== null ? input as Record<string, unknown> : {};
  const matchResult = typeof source.match_result === "object" && source.match_result !== null
    ? source.match_result as Record<string, unknown>
    : {};
  const candidateProfile = typeof source.candidate_profile === "object" && source.candidate_profile !== null
    ? source.candidate_profile as Record<string, unknown>
    : {};
  const preferences = typeof candidateProfile.preferences === "object" && candidateProfile.preferences !== null
    ? candidateProfile.preferences as Record<string, unknown>
    : {};

  return {
    match_result: {
      match_score: typeof matchResult.match_score === "number" ? matchResult.match_score : 0,
      match_reason: Array.isArray(matchResult.match_reason) ? matchResult.match_reason.map(String) : [],
      mismatch_risks: Array.isArray(matchResult.mismatch_risks) ? matchResult.mismatch_risks.map(String) : [],
    },
    candidate_profile: {
      name: typeof candidateProfile.name === "string" ? candidateProfile.name : "",
      triggers: Array.isArray(candidateProfile.triggers) ? candidateProfile.triggers.map(String) : [],
      frustrations: Array.isArray(candidateProfile.frustrations) ? candidateProfile.frustrations.map(String) : [],
      preferences: {
        speed: typeof preferences.speed === "string" ? preferences.speed : "",
        ownership: typeof preferences.ownership === "string" ? preferences.ownership : "",
        structure: typeof preferences.structure === "string" ? preferences.structure : "",
        work_hours: typeof preferences.work_hours === "string" ? preferences.work_hours : "",
      },
      risk_appetite: typeof candidateProfile.risk_appetite === "string" ? candidateProfile.risk_appetite : "",
      growth_goal: typeof candidateProfile.growth_goal === "string" ? candidateProfile.growth_goal : "",
    },
  };
}

function formatDayToDay(profile: CareerAdvisorPayload["candidate_profile"]): string {
  const preferences = profile.preferences ?? {
    speed: "",
    ownership: "",
    structure: "",
    work_hours: "",
  };

  const pace =
    preferences.speed === "high" ? "a faster-moving role with quick decisions" :
    preferences.speed === "low" ? "a steadier environment with fewer fire drills" :
    "a mix of planning and execution";

  const ownership =
    preferences.ownership === "high" ? "You will probably be trusted to own problems end to end" :
    preferences.ownership === "low" ? "You will likely work with clearer instructions and tighter role boundaries" :
    "You will probably share ownership with teammates rather than carrying everything alone";

  const structure =
    preferences.structure === "structured" ? "Expect defined processes, clearer priorities, and less ambiguity" :
    preferences.structure === "flexible" ? "Expect changing priorities, some ambiguity, and more room to improvise" :
    "Expect some structure, but not enough to remove all ambiguity";

  return `${pace}. ${ownership}. ${structure}.`;
}

export function generateCareerAdvice(rawInput: unknown): CareerAdvisorResult {
  const { match_result, candidate_profile } = normalizePayload(rawInput);
  const name = candidate_profile.name?.trim();
  const intro =
    match_result.match_score >= 75
      ? "This looks like a genuinely good fit for you."
      : match_result.match_score >= 55
        ? "This could work for you, but it is not a clean match."
        : "This does not look like an easy fit, so you should go in with your eyes open.";

  const fitReasons = match_result.match_reason.length > 0
    ? `The main reason is that ${match_result.match_reason.slice(0, 2).join(" and ").replace(/^Candidate /, "you ").replace(/^Candidate profile /, "your profile ")}.`
    : "There is some fit here, but the reasons are not especially strong yet.";

  const dayToDay = `Day to day, ${formatDayToDay(candidate_profile)}`;

  const riskSentence = match_result.mismatch_risks.length > 0
    ? `The main risks are ${match_result.mismatch_risks.slice(0, 2).join(" and ").replace(/^Candidate /, "you ").replace(/^Role /, "the role ").replace(/^Company /, "the company ")}.`
    : "The obvious risk level looks manageable, although you should still validate expectations during interviews.";

  const growthSentence = candidate_profile.growth_goal
    ? `Given that you are aiming to ${candidate_profile.growth_goal.replace(/^move into /, "")}, ask direct questions about what success looks like in the first 3 to 6 months.`
    : "You should still ask direct questions about ownership, pace, and support before making a decision.";

  return {
    advice: `${name ? `${name}, ` : ""}${intro} ${fitReasons} ${dayToDay} ${riskSentence} ${growthSentence}`.replace(/\s+/g, " ").trim(),
  };
}
