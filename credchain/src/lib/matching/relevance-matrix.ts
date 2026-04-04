export type BfsiSegment = "banking" | "financial_services" | "insurance";
export type RoleFamily =
  | "risk_compliance"
  | "credit_lending"
  | "operations"
  | "sales_relationship"
  | "finance_analytics"
  | "data_ai"
  | "product"
  | "software_engineering"
  | "insurance_ops"
  | "treasury_markets";
export type CompanyStage =
  | "startups"
  | "series_a"
  | "well_funded_startups"
  | "banks"
  | "unknown";
export type CandidateReason =
  | "better_monetary_advantage"
  | "better_company_culture"
  | "better_location"
  | "better_work_market_leader";

export interface CandidateProject {
  title?: string;
  summary?: string;
  skills?: string[];
}

export interface CandidatePreferences {
  first_job?: boolean;
  desired_role?: string;
  reasons?: string[];
  preferred_company_stage?: string[];
  locations?: string[];
  current_salary_bracket?: string;
  desired_salary_increase?: string;
  remote_ok?: boolean;
  work_mode?: string;
  culture_preferences?: string[];
  availability?: string;
}

export interface CandidateProfileInput {
  college?: string;
  gpa?: number | string;
  projects?: CandidateProject[];
  skills?: string[];
  summary?: string;
  headline?: string;
}

export interface JobPostingInput {
  id?: string;
  job_id?: string;
  title?: string;
  company?: string;
  company_name?: string;
  location?: string;
  description?: string;
  skills?: string[];
  source?: string;
  apply_url?: string;
  employment_type?: string;
  salary?: string;
  salary_range?: string;
  compensation?: string;
  salary_min?: number;
  salary_max?: number;
  experience_min?: number;
  experience_max?: number;
  company_stage?: string;
  company_type?: string;
  work_mode?: string;
  culture_tags?: string[];
}

export interface RelevanceMatrixInput {
  candidate_name?: string;
  resume_text: string;
  chat_summary: string;
  jobs: JobPostingInput[];
  candidate_preferences?: CandidatePreferences;
  candidate_profile?: CandidateProfileInput;
  top_k?: number;
}

export interface MatchedJobResult {
  job_id: string;
  title: string;
  company: string;
  location: string;
  segment: BfsiSegment;
  role_family: RoleFamily;
  company_stage: CompanyStage;
  source: string;
  apply_url: string;
  match_score: number;
  current_fit_score: number;
  aspirational_fit_score: number;
  constraint_fit_score: number;
  recommendation: "Strong Fit" | "Growth Fit" | "Stretch Fit" | "Low Fit";
  why_matched: string[];
  missing_skills: string[];
  risk_flags: string[];
  score_breakdown: Record<string, number>;
}

export interface RelevanceMatrixResult {
  analysis_type: "bfsi_relevance_matrix";
  analysis_id: string;
  analyzed_at: string;
  candidate_summary: {
    name: string;
    first_job: boolean;
    desired_role: string;
    skills: string[];
    best_segments: BfsiSegment[];
    role_families: RoleFamily[];
    college?: string;
    gpa_score?: number | null;
  };
  recruiter_summary: {
    jobs_received: number;
    jobs_ranked: number;
    scoring_mode: "first_job" | "job_change";
  };
  top_matches: MatchedJobResult[];
  matrix_profile: {
    current_fit_weight: number;
    aspirational_fit_weight: number;
    constraint_fit_weight: number;
    risk_penalty_max: number;
  };
}

const SKILL_KEYWORDS = [
  "sql",
  "python",
  "excel",
  "power bi",
  "tableau",
  "pandas",
  "numpy",
  "machine learning",
  "financial modeling",
  "valuation",
  "accounting",
  "gaap",
  "ifrs",
  "credit analysis",
  "credit risk",
  "risk management",
  "market risk",
  "operational risk",
  "fraud detection",
  "aml",
  "kyc",
  "compliance",
  "regulatory reporting",
  "loan underwriting",
  "loan origination",
  "collections",
  "reconciliation",
  "payments",
  "upi",
  "cards",
  "lending",
  "retail banking",
  "corporate banking",
  "treasury",
  "trade finance",
  "wealth management",
  "portfolio management",
  "investment banking",
  "capital markets",
  "insurance underwriting",
  "claims processing",
  "actuarial",
  "policy servicing",
  "relationship management",
  "salesforce",
  "sap",
  "crm",
  "product management",
  "data analysis",
  "java",
  "javascript",
  "typescript",
  "react",
  "node.js",
  "aws",
  "docker",
  "api",
  "microservices",
];

const ROLE_KEYWORDS: Record<RoleFamily, string[]> = {
  risk_compliance: ["risk analyst", "risk manager", "compliance", "aml", "kyc", "fraud analyst", "audit"],
  credit_lending: ["credit analyst", "loan officer", "loan underwriting", "lending", "collections", "credit manager"],
  operations: ["operations", "back office", "payment operations", "reconciliation", "loan operations"],
  sales_relationship: ["relationship manager", "sales", "business development", "rm", "inside sales"],
  finance_analytics: ["financial analyst", "fp&a", "treasury analyst", "investment analyst", "business analyst"],
  data_ai: ["data analyst", "data scientist", "analytics", "bi analyst", "ml engineer"],
  product: ["product manager", "product analyst", "program manager"],
  software_engineering: ["software engineer", "backend", "frontend", "full stack", "developer", "sde"],
  insurance_ops: ["underwriter", "claims", "actuarial", "policy servicing", "insurance operations"],
  treasury_markets: ["treasury", "trader", "markets", "capital markets", "dealer"],
};

const SEGMENT_KEYWORDS: Record<BfsiSegment, string[]> = {
  banking: ["bank", "banking", "retail banking", "corporate banking", "branch", "casa", "trade finance", "treasury"],
  financial_services: ["fintech", "financial services", "payments", "lending", "wealth", "brokerage", "nbfc", "cards", "upi"],
  insurance: ["insurance", "insurtech", "underwriting", "claims", "actuarial", "policy", "bancassurance"],
};

const STAGE_ALIASES: Record<CompanyStage, string[]> = {
  startups: ["startup", "startups", "seed", "pre-seed", "early stage"],
  series_a: ["series a", "growth company", "growth companies"],
  well_funded_startups: ["well funded startup", "well-funded startup", "unicorn", "late stage startup", "series b", "series c"],
  banks: ["bank", "banks", "private bank", "public sector bank"],
  unknown: [],
};

const STAGE_CULTURE: Record<CompanyStage, string[]> = {
  startups: ["ownership", "fast-paced", "learning", "experimentation"],
  series_a: ["growth", "ownership", "learning", "impact"],
  well_funded_startups: ["growth", "brand", "structured", "scale"],
  banks: ["stability", "structured", "brand", "process"],
  unknown: [],
};

function normalizeText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeList(values: unknown): string[] {
  return Array.isArray(values)
    ? values.map((value) => String(value).trim().toLowerCase()).filter(Boolean)
    : [];
}

function unique<T>(values: T[]): T[] {
  return [...new Set(values)];
}

function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function words(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function normalizeReason(value: string): CandidateReason | null {
  const lower = value.toLowerCase();
  if (lower.includes("salary") || lower.includes("money") || lower.includes("monetary")) return "better_monetary_advantage";
  if (lower.includes("culture")) return "better_company_culture";
  if (lower.includes("location")) return "better_location";
  if (lower.includes("leader") || lower.includes("brand") || lower.includes("market")) return "better_work_market_leader";
  return null;
}

function normalizeStage(value: string): CompanyStage {
  const lower = value.toLowerCase();
  for (const [stage, aliases] of Object.entries(STAGE_ALIASES) as [CompanyStage, string[]][]) {
    if (aliases.some((alias) => lower.includes(alias))) return stage;
  }
  return "unknown";
}

function extractSkills(text: string, seeded: string[] = []): string[] {
  const lower = text.toLowerCase();
  return unique([...seeded, ...SKILL_KEYWORDS.filter((skill) => lower.includes(skill))]);
}

function detectRoleFamilies(text: string): RoleFamily[] {
  const lower = text.toLowerCase();
  return unique(
    Object.entries(ROLE_KEYWORDS)
      .filter(([, keywords]) => keywords.some((keyword) => lower.includes(keyword)))
      .map(([role]) => role as RoleFamily)
  );
}

function detectSegments(text: string): Record<BfsiSegment, number> {
  const lower = text.toLowerCase();
  return Object.fromEntries(
    Object.entries(SEGMENT_KEYWORDS).map(([segment, keywords]) => {
      const hits = keywords.filter((keyword) => lower.includes(keyword)).length;
      return [segment, clamp(hits * 20)];
    })
  ) as Record<BfsiSegment, number>;
}

function bestSegments(scores: Record<BfsiSegment, number>): BfsiSegment[] {
  return (Object.entries(scores) as [BfsiSegment, number][])
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([segment]) => segment)
    .slice(0, 3);
}

function parseYearsExperience(text: string): number {
  const years = [...new Set((text.match(/\b(?:19|20)\d{2}\b/g) || []).map(Number))].sort((a, b) => a - b);
  return years.length >= 2 ? Math.max(0, Math.min(new Date().getFullYear(), years[years.length - 1]) - years[0]) : 0;
}

function parseGpaScore(value: unknown): number | null {
  if (typeof value !== "number" && typeof value !== "string") return null;
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return null;
  if (numeric <= 4.1) return clamp((numeric / 4) * 100);
  if (numeric <= 10.1) return clamp((numeric / 10) * 100);
  if (numeric <= 100) return clamp(numeric);
  return null;
}

function detectCollegeTier(college?: string): number {
  const lower = normalizeText(college).toLowerCase();
  if (!lower) return 55;
  if (/\biit\b|\biim\b|\bbits\b/.test(lower)) return 90;
  if (/\bnit\b|\biiit\b|\btop\b/.test(lower)) return 80;
  if (/\buniversity\b|\binstitute\b|\bcollege\b/.test(lower)) return 68;
  return 60;
}

function parseSalaryRange(text: string, min?: number, max?: number): { min: number | null; max: number | null } {
  if (Number.isFinite(min) || Number.isFinite(max)) {
    return {
      min: Number.isFinite(min) ? Number(min) : Number.isFinite(max) ? Number(max) : null,
      max: Number.isFinite(max) ? Number(max) : Number.isFinite(min) ? Number(min) : null,
    };
  }
  const raw = normalizeText(text).toLowerCase();
  if (!raw) return { min: null, max: null };
  const values = (raw.match(/\d+(?:\.\d+)?/g) || []).map(Number);
  if (!values.length) return { min: null, max: null };
  if (values.length === 1) return { min: values[0], max: values[0] };
  return {
    min: Math.min(values[0], values[1]),
    max: Math.max(values[0], values[1]),
  };
}

function parseDesiredIncrease(value?: string): number | null {
  const raw = normalizeText(value);
  if (!raw) return null;
  const numbers = (raw.match(/\d+/g) || []).map(Number);
  if (!numbers.length) return null;
  if (numbers.length === 1) return numbers[0];
  return Math.round((numbers[0] + numbers[1]) / 2);
}

function scoreOverlap(candidateItems: string[], jobItems: string[], fallback = 60): number {
  if (!jobItems.length) return fallback;
  const overlap = jobItems.filter((item) => candidateItems.includes(item));
  return clamp((overlap.length / jobItems.length) * 100);
}

function detectCultureSignals(text: string, seeded: string[] = []): string[] {
  const lower = text.toLowerCase();
  const signals = [
    "ownership",
    "fast-paced",
    "learning",
    "structured",
    "stability",
    "brand",
    "growth",
    "impact",
    "collaborative",
    "remote",
    "hybrid",
  ].filter((signal) => lower.includes(signal));
  return unique([...seeded, ...signals]);
}

function inferRecommendation(score: number): MatchedJobResult["recommendation"] {
  if (score >= 80) return "Strong Fit";
  if (score >= 65) return "Growth Fit";
  if (score >= 50) return "Stretch Fit";
  return "Low Fit";
}

export function computeRelevanceMatrix(input: RelevanceMatrixInput): RelevanceMatrixResult {
  const preferences = input.candidate_preferences || {};
  const profile = input.candidate_profile || {};
  const resumeText = normalizeText(input.resume_text);
  const chatSummary = normalizeText(input.chat_summary);
  const projectText = (profile.projects || [])
    .map((project) => [project.title, project.summary, ...(project.skills || [])].filter(Boolean).join(" "))
    .join(" ");
  const combinedHaveText = [resumeText, normalizeText(profile.summary), normalizeText(profile.headline), projectText].filter(Boolean).join(" ");
  const combinedWantText = chatSummary;
  const combinedAllText = [combinedHaveText, combinedWantText].filter(Boolean).join(" ");

  const seededSkills = normalizeList(profile.skills);
  const projectSkills = unique((profile.projects || []).flatMap((project) => normalizeList(project.skills)));
  const candidateSkills = extractSkills([combinedHaveText, projectText].filter(Boolean).join(" "), [...seededSkills, ...projectSkills]);
  const roleFamilies = detectRoleFamilies([combinedHaveText, combinedWantText, normalizeText(preferences.desired_role)].join(" "));
  const segmentScores = detectSegments([combinedAllText, normalizeText(preferences.desired_role)].join(" "));
  const desiredRole = normalizeText(preferences.desired_role) || "Not specified";
  const reasons = unique((preferences.reasons || []).map(normalizeReason).filter(Boolean)) as CandidateReason[];
  const preferredStages = unique(normalizeList(preferences.preferred_company_stage).map(normalizeStage).filter((stage) => stage !== "unknown"));
  const preferredLocations = normalizeList(preferences.locations);
  const firstJob = Boolean(preferences.first_job || /\bfresher\b|\bfirst job\b|\bentry level\b|\bgraduate\b/.test(combinedAllText.toLowerCase()));
  const yearsExperience = firstJob ? 0 : parseYearsExperience(combinedHaveText);
  const gpaScore = parseGpaScore(profile.gpa);
  const collegeTier = detectCollegeTier(profile.college);
  const currentSalary = parseSalaryRange(normalizeText(preferences.current_salary_bracket));
  const desiredIncrease = parseDesiredIncrease(preferences.desired_salary_increase);
  const culturePreferences = normalizeList(preferences.culture_preferences);
  const candidateAvailability = normalizeText(preferences.availability).toLowerCase();
  const bestSegmentList = bestSegments(segmentScores);

  const jobs = input.jobs.map((job, index) => {
    const title = normalizeText(job.title);
    const company = normalizeText(job.company || job.company_name) || "Unknown company";
    const location = normalizeText(job.location) || "Not specified";
    const description = normalizeText(job.description);
    const requiredSkills = extractSkills([title, description, normalizeList(job.skills).join(" ")].join(" "), normalizeList(job.skills));
    const roleFamily = detectRoleFamilies([title, description].join(" "))[0] || "operations";
    const segments = detectSegments([company, title, description].join(" "));
    const primarySegment = bestSegments(segments)[0] || "financial_services";
    const companyStage = normalizeStage(
      normalizeText(job.company_stage || job.company_type) || [company, description].join(" ")
    );
    const workMode = normalizeText(job.work_mode).toLowerCase() || (/\bremote\b/.test(description.toLowerCase()) ? "remote" : /\bhybrid\b/.test(description.toLowerCase()) ? "hybrid" : "onsite");
    const cultureSignals = detectCultureSignals(description, [...normalizeList(job.culture_tags), ...STAGE_CULTURE[companyStage]]);
    const salaryRange = parseSalaryRange(normalizeText(job.salary || job.salary_range || job.compensation), job.salary_min, job.salary_max);
    const experienceRange = {
      min: Number.isFinite(job.experience_min) ? Number(job.experience_min) : /\b0[- ]?1\b|\bfresher\b|\bgraduate\b/.test(description.toLowerCase()) ? 0 : 1,
      max: Number.isFinite(job.experience_max) ? Number(job.experience_max) : Number.isFinite(job.experience_min) ? Number(job.experience_min) + 2 : 4,
    };
    const fresherFriendly = experienceRange.min <= 1 || /\bfresher\b|\bgraduate\b|\btrainee\b|\bintern\b/.test(description.toLowerCase());
    const availabilityUrgency = /\bimmediate\b|\bjoin immediately\b/.test(description.toLowerCase()) ? "immediate" : "standard";

    return {
      job_id: normalizeText(job.id || job.job_id) || String(index + 1),
      title,
      company,
      location,
      description,
      source: normalizeText(job.source) || "mock_feed",
      apply_url: normalizeText(job.apply_url),
      role_family: roleFamily,
      primary_segment: primarySegment,
      required_skills: requiredSkills,
      company_stage: companyStage,
      work_mode: workMode,
      culture_signals: cultureSignals,
      salary_range: salaryRange,
      experience_range: experienceRange,
      fresher_friendly: fresherFriendly,
      availability_urgency: availabilityUrgency,
    };
  });

  const scoredJobs = jobs.map((job) => {
    const roleMatch = (() => {
      const titleLower = job.title.toLowerCase();
      if (desiredRole && titleLower.includes(desiredRole.toLowerCase())) return 100;
      if (roleFamilies.includes(job.role_family)) return 92;
      return scoreOverlap(roleFamilies, [job.role_family], 55);
    })();

    const skillMatch = scoreOverlap(candidateSkills, job.required_skills, 58);
    const domainMatch = Math.max(segmentScores[job.primary_segment], bestSegmentList.includes(job.primary_segment) ? 85 : 45);
    const experienceMatch = firstJob
      ? job.fresher_friendly ? 95 : 55
      : yearsExperience >= job.experience_range.min && yearsExperience <= job.experience_range.max + 2
        ? 100
        : yearsExperience + 1 >= job.experience_range.min
          ? 70
          : 35;
    const proofOfWork = clamp((scoreOverlap(projectSkills, job.required_skills, 55) * 0.6) + (/\d/.test(resumeText) ? 25 : 10));
    const targetRoleAspiration = desiredRole && job.title.toLowerCase().includes(desiredRole.toLowerCase()) ? 100 : roleMatch;
    const careerDirection = clamp(roleMatch * 0.65 + domainMatch * 0.35);
    const companyStageFit = preferredStages.length
      ? preferredStages.some((stage) => stage === job.company_stage)
        ? 100
        : job.company_stage === "unknown"
          ? 50
          : 55
      : 70;
    const motivationAlignment = clamp(
      (reasons.includes("better_monetary_advantage") ? 22 : 0) +
      (reasons.includes("better_company_culture") && job.culture_signals.length ? 22 : reasons.includes("better_company_culture") ? 12 : 0) +
      (reasons.includes("better_location") && preferredLocations.some((location) => job.location.toLowerCase().includes(location)) ? 22 : reasons.includes("better_location") ? 10 : 0) +
      (reasons.includes("better_work_market_leader") && (job.company_stage === "banks" || job.company_stage === "well_funded_startups") ? 24 : reasons.includes("better_work_market_leader") ? 12 : 0) +
      (reasons.length === 0 ? 70 : 0)
    );
    const locationFit = preferredLocations.length
      ? preferredLocations.some((location) => job.location.toLowerCase().includes(location))
        ? 100
        : preferences.remote_ok && (job.work_mode === "remote" || job.work_mode === "hybrid")
          ? 85
          : 40
      : preferences.remote_ok && (job.work_mode === "remote" || job.work_mode === "hybrid")
        ? 92
        : 70;
    const compensationFit = (() => {
      if (firstJob) return 65;
      if (currentSalary.max == null || job.salary_range.max == null) return 58;
      const target = desiredIncrease != null ? currentSalary.max * (1 + desiredIncrease / 100) : currentSalary.max;
      if (job.salary_range.max >= target) return 100;
      if (job.salary_range.max >= currentSalary.max) return 75;
      return 45;
    })();
    const cultureFit = culturePreferences.length
      ? scoreOverlap(culturePreferences, job.culture_signals, 55)
      : job.culture_signals.length
        ? 78
        : 60;
    const availabilityFit = candidateAvailability
      ? candidateAvailability.includes("immediate") && job.availability_urgency === "immediate"
        ? 100
        : 72
      : 70;
    const projectsRelevance = scoreOverlap(projectSkills, job.required_skills, 50);
    const educationFit = gpaScore == null ? collegeTier : clamp((gpaScore * 0.65) + (collegeTier * 0.35));
    const learningPotential = clamp((words(chatSummary) >= 20 ? 75 : 55) + (bestSegmentList.length ? 10 : 0) + (desiredRole !== "Not specified" ? 10 : 0));
    const domainIntent = Math.max(domainMatch, bestSegmentList.includes(job.primary_segment) ? 90 : 50);

    const currentFitScore = clamp((roleMatch * 0.22) + (skillMatch * 0.33) + (domainMatch * 0.18) + (experienceMatch * 0.15) + (proofOfWork * 0.12));
    const aspirationalFitScore = clamp((targetRoleAspiration * 0.4) + (careerDirection * 0.28) + (motivationAlignment * 0.2) + (companyStageFit * 0.12));
    const constraintFitScore = clamp((locationFit * 0.3) + (compensationFit * 0.3) + (cultureFit * 0.15) + (availabilityFit * 0.25));

    const scoreBreakdown: Record<string, number> = firstJob
      ? {
          skills_from_resume: skillMatch,
          projects_relevance: projectsRelevance,
          education_fit: educationFit,
          role_aspiration: targetRoleAspiration,
          domain_intent: domainIntent,
          learning_potential: learningPotential,
          location_fit: locationFit,
          compensation_fit: compensationFit,
          company_stage_fit: companyStageFit,
          culture_motivation_fit: clamp((cultureFit * 0.5) + (motivationAlignment * 0.5)),
        }
      : {
          current_role_relevance: roleMatch,
          skill_match: skillMatch,
          domain_match: domainMatch,
          experience_match: experienceMatch,
          achievements_proof: proofOfWork,
          role_aspiration: targetRoleAspiration,
          switch_motivation: motivationAlignment,
          location_fit: locationFit,
          compensation_fit: compensationFit,
          company_stage_culture_fit: clamp((companyStageFit * 0.5) + (cultureFit * 0.5)),
        };

    const weightedScore = firstJob
      ? (skillMatch * 0.15) +
        (projectsRelevance * 0.20) +
        (educationFit * 0.15) +
        (targetRoleAspiration * 0.15) +
        (domainIntent * 0.10) +
        (learningPotential * 0.10) +
        (locationFit * 0.05) +
        (compensationFit * 0.03) +
        (companyStageFit * 0.04) +
        (clamp((cultureFit * 0.5) + (motivationAlignment * 0.5)) * 0.03)
      : (roleMatch * 0.15) +
        (skillMatch * 0.18) +
        (domainMatch * 0.12) +
        (experienceMatch * 0.10) +
        (proofOfWork * 0.10) +
        (targetRoleAspiration * 0.10) +
        (motivationAlignment * 0.05) +
        (locationFit * 0.05) +
        (compensationFit * 0.07) +
        (clamp((companyStageFit * 0.5) + (cultureFit * 0.5)) * 0.08);

    let riskPenalty = 0;
    const riskFlags: string[] = [];
    if (job.required_skills.length >= 4 && skillMatch < 45) {
      riskPenalty += 5;
      riskFlags.push("Mandatory skill gap is still high");
    }
    if (!firstJob && experienceMatch < 45) {
      riskPenalty += 4;
      riskFlags.push("Experience level is below the stated job range");
    }
    if (reasons.includes("better_monetary_advantage") && compensationFit < 50) {
      riskPenalty += 3;
      riskFlags.push("Compensation may not satisfy the expected move");
    }
    if (reasons.includes("better_location") && locationFit < 50) {
      riskPenalty += 3;
      riskFlags.push("Location preference is not strongly aligned");
    }
    riskPenalty = Math.min(riskPenalty, 10);

    const matchScore = clamp(weightedScore - riskPenalty);
    const missingSkills = job.required_skills.filter((skill) => !candidateSkills.includes(skill)).slice(0, 8);
    const whyMatched = [
      `Role fit: ${job.role_family.replace(/_/g, " ")}`,
      `Segment fit: ${job.primary_segment.replace(/_/g, " ")}`,
    ];
    if (desiredRole !== "Not specified") whyMatched.push(`Aspiration aligned to ${desiredRole}`);
    if (projectSkills.length && projectsRelevance >= 65) whyMatched.push("Projects support this role transition");
    if (companyStageFit >= 85) whyMatched.push(`Company stage aligns with ${job.company_stage.replace(/_/g, " ")}`);
    if (locationFit >= 85) whyMatched.push("Location or work mode aligns well");
    if (!whyMatched.length) whyMatched.push("Balanced fit across present profile and future aspiration");

    return {
      job_id: job.job_id,
      title: job.title,
      company: job.company,
      location: job.location,
      segment: job.primary_segment,
      role_family: job.role_family,
      company_stage: job.company_stage,
      source: job.source,
      apply_url: job.apply_url,
      match_score: matchScore,
      current_fit_score: currentFitScore,
      aspirational_fit_score: aspirationalFitScore,
      constraint_fit_score: constraintFitScore,
      recommendation: inferRecommendation(matchScore),
      why_matched: whyMatched,
      missing_skills: missingSkills,
      risk_flags: riskFlags,
      score_breakdown: scoreBreakdown,
    } satisfies MatchedJobResult;
  });

  const topMatches = scoredJobs.sort((a, b) => b.match_score - a.match_score).slice(0, Math.max(1, Math.min(input.top_k || 5, 10)));

  return {
    analysis_type: "bfsi_relevance_matrix",
    analysis_id: `match-${Date.now().toString(36)}`,
    analyzed_at: new Date().toISOString(),
    candidate_summary: {
      name: normalizeText(input.candidate_name) || "Candidate",
      first_job: firstJob,
      desired_role: desiredRole,
      skills: candidateSkills.slice(0, 20),
      best_segments: bestSegmentList,
      role_families: roleFamilies,
      college: normalizeText(profile.college) || undefined,
      gpa_score: gpaScore,
    },
    recruiter_summary: {
      jobs_received: input.jobs.length,
      jobs_ranked: topMatches.length,
      scoring_mode: firstJob ? "first_job" : "job_change",
    },
    top_matches: topMatches,
    matrix_profile: {
      current_fit_weight: 55,
      aspirational_fit_weight: 25,
      constraint_fit_weight: 20,
      risk_penalty_max: 10,
    },
  };
}
