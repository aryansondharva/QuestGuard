export interface CompanyIntelligenceResult {
  company_type: "startup" | "growth" | "corporate" | "";
  decision_speed: "fast" | "medium" | "slow" | "";
  ownership_level: "high" | "medium" | "low" | "";
  structure: "structured" | "semi-structured" | "unstructured" | "";
}

interface KeywordRule {
  label: string;
  patterns: RegExp[];
}

const COMPANY_TYPE_RULES: KeywordRule[] = [
  {
    label: "startup",
    patterns: [/\bstartup\b/i, /\bseed stage\b/i, /\bpre-seed\b/i, /\b0 to 1\b/i, /\bearly stage\b/i, /\bfounders?\b/i],
  },
  {
    label: "growth",
    patterns: [/\bseries a\b/i, /\bseries b\b/i, /\bseries c\b/i, /\bscaling\b/i, /\bhypergrowth\b/i, /\bgrowth stage\b/i],
  },
  {
    label: "corporate",
    patterns: [/\bcorporate\b/i, /\benterprise\b/i, /\bglobal company\b/i, /\bmultinational\b/i, /\bbank\b/i, /\bestablished org(?:anization)?\b/i],
  },
];

const SPEED_RULES: KeywordRule[] = [
  {
    label: "fast",
    patterns: [/\bfast[- ]paced\b/i, /\bquick decisions?\b/i, /\bmove fast\b/i, /\bhigh velocity\b/i, /\brapid iteration\b/i],
  },
  {
    label: "medium",
    patterns: [/\bbalanced pace\b/i, /\bmoderate pace\b/i, /\bhybrid process\b/i, /\bscaling with process\b/i],
  },
  {
    label: "slow",
    patterns: [/\bmultiple approvals\b/i, /\blong approval chain\b/i, /\bslow decisions?\b/i, /\bbureaucr(?:acy|atic)\b/i, /\bprocess-heavy\b/i],
  },
];

const OWNERSHIP_RULES: KeywordRule[] = [
  {
    label: "high",
    patterns: [/\bhigh ownership\b/i, /\bend[- ]to[- ]end\b/i, /\bwear many hats\b/i, /\bown outcomes\b/i, /\bdrive from scratch\b/i],
  },
  {
    label: "medium",
    patterns: [/\bcross-functional\b/i, /\bcollaborative ownership\b/i, /\bpartner with teams\b/i],
  },
  {
    label: "low",
    patterns: [/\bwell-defined responsibilities\b/i, /\bclear hierarchy\b/i, /\bexecute against roadmap\b/i, /\bspecialized role\b/i],
  },
];

const STRUCTURE_RULES: KeywordRule[] = [
  {
    label: "structured",
    patterns: [/\bstructured\b/i, /\bclear processes?\b/i, /\bdefined roadmap\b/i, /\bstrong governance\b/i, /\bcompliance-led\b/i],
  },
  {
    label: "semi-structured",
    patterns: [/\bsemi-structured\b/i, /\bscaling processes?\b/i, /\bevolving processes?\b/i, /\bbalance of speed and process\b/i],
  },
  {
    label: "unstructured",
    patterns: [/\bambiguous\b/i, /\bchaotic\b/i, /\bbuild as we go\b/i, /\bno playbook\b/i, /\bfluid environment\b/i],
  },
];

function normalizeWhitespace(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function detectByRules(text: string, rules: KeywordRule[]): string {
  const matched = rules.find(({ patterns }) => patterns.some((pattern) => pattern.test(text)));
  return matched?.label ?? "";
}

function inferCompanyType(text: string): CompanyIntelligenceResult["company_type"] {
  const direct = detectByRules(text, COMPANY_TYPE_RULES) as CompanyIntelligenceResult["company_type"];
  if (direct) return direct;

  if (/\bownership\b/i.test(text) && /\bambiguity\b/i.test(text)) return "startup";
  if (/\bscale\b/i.test(text) && /\bprocess\b/i.test(text)) return "growth";
  if (/\bstability\b/i.test(text) && /\bgovernance\b/i.test(text)) return "corporate";

  return "";
}

function inferDecisionSpeed(text: string, companyType: CompanyIntelligenceResult["company_type"]): CompanyIntelligenceResult["decision_speed"] {
  const direct = detectByRules(text, SPEED_RULES) as CompanyIntelligenceResult["decision_speed"];
  if (direct) return direct;

  if (companyType === "startup") return "fast";
  if (companyType === "growth") return "medium";
  if (companyType === "corporate") return "slow";

  return "";
}

function inferOwnershipLevel(text: string, companyType: CompanyIntelligenceResult["company_type"]): CompanyIntelligenceResult["ownership_level"] {
  const direct = detectByRules(text, OWNERSHIP_RULES) as CompanyIntelligenceResult["ownership_level"];
  if (direct) return direct;

  if (companyType === "startup") return "high";
  if (companyType === "growth") return "medium";
  if (companyType === "corporate") return "low";

  return "";
}

function inferStructure(text: string, companyType: CompanyIntelligenceResult["company_type"]): CompanyIntelligenceResult["structure"] {
  const direct = detectByRules(text, STRUCTURE_RULES) as CompanyIntelligenceResult["structure"];
  if (direct) return direct;

  if (companyType === "startup") return "unstructured";
  if (companyType === "growth") return "semi-structured";
  if (companyType === "corporate") return "structured";

  return "";
}

export function analyzeCompanyIntelligence(rawInput: string): CompanyIntelligenceResult {
  const text = normalizeWhitespace(rawInput);
  const companyType = inferCompanyType(text);

  return {
    company_type: companyType,
    decision_speed: inferDecisionSpeed(text, companyType),
    ownership_level: inferOwnershipLevel(text, companyType),
    structure: inferStructure(text, companyType),
  };
}
