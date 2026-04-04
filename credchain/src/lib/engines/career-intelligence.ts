export interface CareerIntelligenceResult {
  triggers: string[];
  frustrations: string[];
  preferences: {
    speed: string;
    ownership: string;
    structure: string;
    work_hours: string;
  };
  risk_appetite: string;
  growth_goal: string;
}

interface LabeledPattern {
  label: string;
  patterns: RegExp[];
}

const CHANGE_TRIGGERS: LabeledPattern[] = [
  {
    label: "low compensation",
    patterns: [/\blow pay\b/i, /\blow salary\b/i, /\bkam salary\b/i, /\bsalary (?:bahut )?kam\b/i, /\bunderpaid\b/i, /\bpay is stagnant\b/i],
  },
  {
    label: "limited growth",
    patterns: [/\bno growth\b/i, /\bgrowth nahin\b/i, /\blimited growth\b/i, /\bcareer stagn(?:ant|ation)\b/i, /\bnot learning\b/i],
  },
  {
    label: "poor leadership",
    patterns: [/\bbad manager\b/i, /\bpoor management\b/i, /\bmicromanag(?:e|ing|ement)\b/i, /\btoxic boss\b/i, /\bmanager support nahin\b/i],
  },
  {
    label: "toxic culture",
    patterns: [/\btoxic culture\b/i, /\bpolitics\b/i, /\bblame game\b/i, /\bunsafe environment\b/i, /\bunhealthy culture\b/i],
  },
  {
    label: "work-life imbalance",
    patterns: [/\bpoor work[ -]?life balance\b/i, /\bno work[ -]?life balance\b/i, /\bwork[ -]?life balance nahin\b/i, /\bno personal time\b/i, /\blong hours\b/i, /\boverwork(?:ed)?\b/i, /\bburn(?:ed)? ?out\b/i],
  },
  {
    label: "lack of ownership",
    patterns: [/\blimited ownership\b/i, /\bownership nahin\b/i, /\bonly support work\b/i, /\bno decision making\b/i],
  },
  {
    label: "slow environment",
    patterns: [/\bslow pace\b/i, /\btoo slow\b/i, /\bprocess bahut slow\b/i, /\bbureaucr(?:acy|atic)\b/i],
  },
  {
    label: "job insecurity",
    patterns: [/\blayoff\b/i, /\bno job security\b/i, /\bjob security nahin\b/i, /\bunstable company\b/i, /\bfunding issue\b/i, /\bcompany band ho sakti\b/i],
  },
  {
    label: "role mismatch",
    patterns: [/\brole mismatch\b/i, /\bnot aligned\b/i, /\bwrong role\b/i, /\bkaam profile se match nahin\b/i],
  },
  {
    label: "commute or location issues",
    patterns: [/\brelocat(?:e|ion)\b/i, /\bcommute\b/i, /\btravel bahut\b/i, /\blocation issue\b/i, /\bwfo problem\b/i],
  },
];

const FRUSTRATIONS: LabeledPattern[] = [
  {
    label: "micromanagement",
    patterns: [/\bmicromanag(?:e|ing|ement)\b/i, /\beverything needs approval\b/i, /\bconstant tracking\b/i],
  },
  {
    label: "unclear expectations",
    patterns: [/\bunclear\b/i, /\bno clarity\b/i, /\bexpectations keep changing\b/i, /\bconfusing requirements\b/i],
  },
  {
    label: "slow decision-making",
    patterns: [/\bslow decisions?\b/i, /\btoo many approvals\b/i, /\bdecision making bahut slow\b/i],
  },
  {
    label: "poor compensation",
    patterns: [/\bunderpaid\b/i, /\bpay is stagnant\b/i, /\bsalary issue\b/i, /\bincrement nahin\b/i],
  },
  {
    label: "long working hours",
    patterns: [/\blong hours\b/i, /\blate night\b/i, /\bweekend work\b/i, /\b12 hours\b/i, /\bovertime\b/i],
  },
  {
    label: "low learning",
    patterns: [/\bnot learning\b/i, /\brepetitive work\b/i, /\bboring work\b/i, /\bno mentorship\b/i],
  },
  {
    label: "lack of ownership",
    patterns: [/\bno ownership\b/i, /\bonly execution\b/i, /\bjust following orders\b/i],
  },
  {
    label: "office politics",
    patterns: [/\bpolitics\b/i, /\bfavoritism\b/i, /\bcredit chala jata\b/i, /\bblame game\b/i],
  },
];

const GROWTH_GOALS: LabeledPattern[] = [
  {
    label: "lead larger projects",
    patterns: [/\blead projects?\b/i, /\bend[- ]to[- ]end ownership\b/i, /\bdrive initiatives?\b/i],
  },
  {
    label: "move into leadership",
    patterns: [/\bleadership\b/i, /\bmentor(?:ing)?\b/i, /\bmanage team\b/i, /\bpeople management\b/i],
  },
  {
    label: "learn faster",
    patterns: [/\blearn faster\b/i, /\bsteep learning\b/i, /\bgrow quickly\b/i, /\bfast growth\b/i],
  },
  {
    label: "increase compensation",
    patterns: [/\bhigher salary\b/i, /\bbetter compensation\b/i, /\bpackage\b/i, /\bsalary jump\b/i],
  },
  {
    label: "build deeper expertise",
    patterns: [/\bdeeper expertise\b/i, /\bspeciali[sz]e\b/i, /\bmaster\b/i, /\bstronger domain knowledge\b/i],
  },
  {
    label: "work on high-impact problems",
    patterns: [/\bimpact\b/i, /\bmeaningful work\b/i, /\bsolve bigger problems\b/i],
  },
  {
    label: "join a stable long-term team",
    patterns: [/\bstable company\b/i, /\blong[- ]term\b/i, /\bsustainable growth\b/i],
  },
];

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

function normalizeWhitespace(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function detectLabels(text: string, definitions: LabeledPattern[]): string[] {
  const matches = definitions
    .filter(({ patterns }) => patterns.some((pattern) => pattern.test(text)))
    .map(({ label }) => label);

  return unique(matches);
}

function inferSpeed(text: string): string {
  if (/\bfast[- ]paced\b/i.test(text) || /\bquick decisions?\b/i.test(text) || /\bspeed matters\b/i.test(text)) {
    return "high";
  }
  if (/\bslow pace\b/i.test(text) || /\bnot too hectic\b/i.test(text) || /\bcalm environment\b/i.test(text)) {
    return "low";
  }
  if (/\bbalanced pace\b/i.test(text) || /\bmoderate pace\b/i.test(text)) {
    return "balanced";
  }
  return "";
}

function inferOwnership(text: string): string {
  if (/\bhigh ownership\b/i.test(text) || /\bend[- ]to[- ]end ownership\b/i.test(text) || /\bown features?\b/i.test(text)) {
    return "high";
  }
  if (/\bguidance\b/i.test(text) || /\bsome ownership\b/i.test(text) || /\bcollaborative ownership\b/i.test(text)) {
    return "moderate";
  }
  if (/\bclear instructions\b/i.test(text) || /\bwell defined tasks?\b/i.test(text) || /\blow ownership\b/i.test(text)) {
    return "low";
  }
  return "";
}

function inferStructure(text: string): string {
  if (/\bstructured\b/i.test(text) || /\bclear process\b/i.test(text) || /\bdefined roadmap\b/i.test(text)) {
    return "structured";
  }
  if (/\bflexible\b/i.test(text) || /\bstartup\b/i.test(text) || /\bambiguity\b/i.test(text)) {
    return "flexible";
  }
  if (/\bbalance of structure\b/i.test(text) || /\bsemi-structured\b/i.test(text)) {
    return "balanced";
  }
  return "";
}

function inferWorkHours(text: string): string {
  if (/\bwork[- ]life balance\b/i.test(text) || /\bfixed hours\b/i.test(text) || /\bpredictable hours\b/i.test(text)) {
    return "predictable";
  }
  if (/\bflexible hours\b/i.test(text) || /\bhybrid\b/i.test(text) || /\bremote\b/i.test(text)) {
    return "flexible";
  }
  if (/\blong hours\b/i.test(text) || /\bweekend work\b/i.test(text) || /\blate nights?\b/i.test(text)) {
    return "intense";
  }
  return "";
}

function inferRiskAppetite(text: string): string {
  if (/\bstartup (?:okay|ok)\b/i.test(text) || /\b0 to 1\b/i.test(text) || /\bbuild from scratch\b/i.test(text) || /\brisk le sakta\b/i.test(text)) {
    return "high";
  }
  if (/\bstability\b/i.test(text) || /\bbrand name\b/i.test(text) || /\bsecure\b/i.test(text) || /\blow risk\b/i.test(text)) {
    return "low";
  }
  if (/\bbalanced risk\b/i.test(text) || /\bcalculated risk\b/i.test(text) || /\bmid[- ]stage\b/i.test(text)) {
    return "medium";
  }
  return "";
}

function inferGrowthGoal(text: string, triggers: string[]): string {
  const explicit = detectLabels(text, GROWTH_GOALS);
  if (explicit.length > 0) {
    return explicit[0];
  }

  if (triggers.includes("limited growth") || /\bgrow\b/i.test(text)) {
    return "learn faster";
  }
  if (triggers.includes("low compensation")) {
    return "increase compensation";
  }
  if (triggers.includes("lack of ownership")) {
    return "lead larger projects";
  }

  return "";
}

export function extractCareerIntelligence(rawInput: string): CareerIntelligenceResult {
  const text = normalizeWhitespace(rawInput);
  const lowered = text.toLowerCase();

  const triggers = detectLabels(lowered, CHANGE_TRIGGERS);
  const frustrations = detectLabels(lowered, FRUSTRATIONS);

  return {
    triggers,
    frustrations,
    preferences: {
      speed: inferSpeed(lowered),
      ownership: inferOwnership(lowered),
      structure: inferStructure(lowered),
      work_hours: inferWorkHours(lowered),
    },
    risk_appetite: inferRiskAppetite(lowered),
    growth_goal: inferGrowthGoal(lowered, triggers),
  };
}
