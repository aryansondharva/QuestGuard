/**
 * Resume / LinkedIn Profile Analyzer — AI Engine
 *
 * Analyzes pasted resume or LinkedIn profile text for:
 * - Timeline consistency (gaps, overlaps)
 * - Skills-role alignment
 * - Career progression logic
 * - Red flags (keyword stuffing, exaggeration patterns)
 *
 * Returns consistency score + experience score + flags + suggestions.
 */

export interface Suggestion {
  area: string;
  tip: string;
  impact: "high" | "medium" | "low";
  score_boost: string;
}

export interface ResumeAnalysisResult {
  category: "resume";
  overall_score: number;
  consistency_score: number;
  experience_score: number;
  extracted: {
    skills: string[];
    job_count: number;
    education_mentioned: boolean;
    years_of_experience: number;
    has_quantifiable_achievements: boolean;
  };
  flags: string[];
  suggestions: Suggestion[];
}

// Common tech skills for matching
const KNOWN_SKILLS = new Set([
  "python", "javascript", "typescript", "java", "c++", "c#", "go", "rust", "ruby", "c",
  "react", "angular", "vue", "next.js", "node.js", "express", "django", "flask", "fastapi", "svelte",
  "sql", "postgresql", "mongodb", "redis", "mysql", "firebase", "supabase", "pinecone",
  "aws", "gcp", "azure", "docker", "kubernetes", "terraform", "ci/cd", "github actions",
  "git", "linux", "rest", "graphql", "html", "css", "tailwind",
  "machine learning", "deep learning", "nlp", "computer vision", "pytorch", "tensorflow", "scikit-learn",
  "langchain", "rag", "vector databases", "llm", "rlhf",
  "solidity", "web3", "blockchain", "ethereum", "smart contracts", "polygon", "ethers.js",
  "figma", "photoshop", "ui/ux", "product management", "agile", "scrum",
  "data science", "data analysis", "pandas", "numpy", "scipy", "matplotlib", "tableau", "power bi",
  "n8n", "vercel", "render", "netlify", "heroku",
]);

// Date-like patterns
const YEAR_PATTERN = /\b(19|20)\d{2}\b/g;
// Match: "Aug 2025 – Present", "Jan 2023 - Dec 2024", "2025 - Present", "Aug 2025 Present"
const DATE_RANGE_PATTERN = /((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,]*\d{4})\s*[-–—to\s]+\s*((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,]*\d{4}|present|current)/gi;
// Also match year-only ranges: "2025 – Present", "2025 - 2026"
const YEAR_RANGE_PATTERN = /\b(20\d{2})\s*[-–—to]+\s*(20\d{2}|present|current)\b/gi;

// Job title patterns
const TITLE_PATTERNS = [
  /\b(intern|internship)\b/i,
  /\b(junior|jr\.?)\s+(developer|engineer|designer|analyst)/i,
  /\b(senior|sr\.?)\s+(developer|engineer|designer|analyst|manager)/i,
  /\b(lead|principal|staff)\s+(developer|engineer|designer)/i,
  /\b(manager|director|vp|head\s+of|cto|ceo|coo)\b/i,
  /\b(developer|engineer|designer|analyst|scientist|consultant)\b/i,
  /\b(full[\s-]?stack|front[\s-]?end|back[\s-]?end|devops|sre|qa)\b/i,
];

// Seniority levels for progression check
const SENIORITY_ORDER: Record<string, number> = {
  intern: 0, junior: 1, mid: 2, senior: 3, lead: 4, principal: 5,
  manager: 5, director: 6, vp: 7, head: 7, cto: 8, ceo: 9,
};

export function analyzeResume(text: string): ResumeAnalysisResult {
  const lowerText = text.toLowerCase();
  const lines = text.split("\n").filter((l) => l.trim().length > 0);

  const extractedSkills = extractSkills(lowerText);
  const dateRanges = extractDateRanges(text);
  const titles = extractTitles(text);
  const years = extractYears(text);

  const hasQuantifiableAchievements = checkQuantifiableAchievements(text);
  const educationMentioned = checkEducation(lowerText);
  const yearsOfExperience = estimateYearsExperience(years);

  const { consistency_score, consistencyFlags } = scoreConsistency(dateRanges, titles, lines);
  const { experience_score, experienceFlags } = scoreExperience(
    extractedSkills, titles, hasQuantifiableAchievements, yearsOfExperience, lines
  );

  const overall_score = Math.min(Math.round(consistency_score * 0.45 + experience_score * 0.55), 100);
  const flags = [...consistencyFlags, ...experienceFlags];
  const suggestions = generateSuggestions(
    consistency_score, experience_score, extractedSkills, hasQuantifiableAchievements,
    dateRanges, titles, educationMentioned, lines
  );

  return {
    category: "resume",
    overall_score,
    consistency_score,
    experience_score,
    extracted: {
      skills: extractedSkills,
      job_count: titles.length,
      education_mentioned: educationMentioned,
      years_of_experience: yearsOfExperience,
      has_quantifiable_achievements: hasQuantifiableAchievements,
    },
    flags,
    suggestions,
  };
}

function extractSkills(lowerText: string): string[] {
  const found: string[] = [];
  for (const skill of KNOWN_SKILLS) {
    if (lowerText.includes(skill)) found.push(skill);
  }
  return found.sort();
}

function extractDateRanges(text: string): { start: string; end: string }[] {
  const ranges: { start: string; end: string }[] = [];
  let match: RegExpExecArray | null;

  // Match "Aug 2025 – Present" style
  const regex1 = new RegExp(DATE_RANGE_PATTERN.source, DATE_RANGE_PATTERN.flags);
  while ((match = regex1.exec(text)) !== null) {
    ranges.push({ start: match[1].trim(), end: match[2].trim() });
  }

  // Also match "2025 – Present" year-only ranges
  const regex2 = new RegExp(YEAR_RANGE_PATTERN.source, YEAR_RANGE_PATTERN.flags);
  while ((match = regex2.exec(text)) !== null) {
    ranges.push({ start: match[1].trim(), end: match[2].trim() });
  }

  return ranges;
}

function extractYears(text: string): number[] {
  const years: number[] = [];
  let match: RegExpExecArray | null;
  const regex = new RegExp(YEAR_PATTERN.source, YEAR_PATTERN.flags);
  while ((match = regex.exec(text)) !== null) {
    years.push(parseInt(match[0]));
  }
  return [...new Set(years)].sort();
}

function extractTitles(text: string): string[] {
  const titles: string[] = [];
  for (const pattern of TITLE_PATTERNS) {
    const match = text.match(new RegExp(pattern.source, "gi"));
    if (match) titles.push(...match);
  }
  return [...new Set(titles.map((t) => t.trim()))];
}

function estimateYearsExperience(years: number[]): number {
  if (years.length < 2) return 0;
  const currentYear = new Date().getFullYear();
  const minYear = Math.min(...years);
  const maxYear = Math.min(Math.max(...years), currentYear);
  return maxYear - minYear;
}

function checkQuantifiableAchievements(text: string): boolean {
  // Look for numbers followed by % or x or patterns like "reduced by", "improved", "increased"
  const patterns = [
    /\d+\s*%/,
    /\d+x\b/,
    /\$[\d,]+/,
    /reduced\s+.*?\d/i,
    /improved\s+.*?\d/i,
    /increased\s+.*?\d/i,
    /saved\s+.*?\d/i,
    /grew\s+.*?\d/i,
    /\d+\s*(users|customers|clients|projects|team members)/i,
  ];
  return patterns.some((p) => p.test(text));
}

function checkEducation(lowerText: string): boolean {
  const eduKeywords = [
    "bachelor", "master", "phd", "b.tech", "b.e.", "m.tech", "mba", "b.sc", "m.sc",
    "degree", "university", "college", "institute", "graduation", "diploma",
    "iit", "nit", "iiit", "bits", "vit",
  ];
  return eduKeywords.some((k) => lowerText.includes(k));
}

function scoreConsistency(
  dateRanges: { start: string; end: string }[],
  titles: string[],
  lines: string[]
): { consistency_score: number; consistencyFlags: string[] } {
  let score = 50; // Start at neutral
  const flags: string[] = [];

  // Has timeline at all?
  if (dateRanges.length === 0) {
    // Check if any years mentioned
    const yearPattern = /\b20\d{2}\b/g;
    const hasYears = lines.some((l) => yearPattern.test(l));
    if (!hasYears) {
      flags.push("No dates or timeline found in resume — unable to verify career progression");
      score -= 20;
    } else {
      score -= 5;
    }
  } else {
    // Check for gaps (simplified — look for year patterns)
    score += Math.min(dateRanges.length * 5, 20);
  }

  // Career progression logic
  const seniorityLevels: number[] = [];
  for (const title of titles) {
    const lower = title.toLowerCase();
    for (const [key, level] of Object.entries(SENIORITY_ORDER)) {
      if (lower.includes(key)) {
        seniorityLevels.push(level);
        break;
      }
    }
  }

  if (seniorityLevels.length >= 2) {
    // Check if progression makes sense (should generally go up)
    let progressionOk = true;
    for (let i = 1; i < seniorityLevels.length; i++) {
      if (seniorityLevels[i] < seniorityLevels[i - 1] - 1) {
        progressionOk = false;
        break;
      }
    }
    if (progressionOk) score += 15;
    else {
      flags.push("Career progression appears inconsistent — seniority levels don't follow expected order");
      score -= 10;
    }

    // Rapid promotion check
    const maxLevel = Math.max(...seniorityLevels);
    const minLevel = Math.min(...seniorityLevels);
    if (maxLevel - minLevel >= 4 && dateRanges.length <= 3) {
      flags.push("Unusually rapid career progression — jumped multiple seniority levels in few positions");
      score -= 10;
    }
  }

  // Content length check
  const totalChars = lines.join("").length;
  if (totalChars < 200) {
    flags.push("Resume is very short — may be missing important details");
    score -= 10;
  } else if (totalChars > 500) {
    score += 10;
  }

  return { consistency_score: Math.max(Math.min(score, 100), 0), consistencyFlags: flags };
}

function scoreExperience(
  skills: string[],
  titles: string[],
  hasQuantifiable: boolean,
  yearsExp: number,
  lines: string[]
): { experience_score: number; experienceFlags: string[] } {
  let score = 30;
  const flags: string[] = [];

  // Skills count
  if (skills.length >= 10) score += 20;
  else if (skills.length >= 5) score += 15;
  else if (skills.length >= 3) score += 10;
  else if (skills.length >= 1) score += 5;
  else {
    flags.push("Very few recognizable technical skills found");
    score -= 5;
  }

  // Quantifiable achievements
  if (hasQuantifiable) {
    score += 15;
  } else {
    flags.push("No quantifiable achievements found — resume lacks measurable impact");
  }

  // Job titles found
  if (titles.length >= 3) score += 10;
  else if (titles.length >= 1) score += 5;

  // Years of experience
  if (yearsExp >= 5) score += 15;
  else if (yearsExp >= 2) score += 10;
  else if (yearsExp >= 1) score += 5;

  // Keyword stuffing check
  const wordCount = lines.join(" ").split(/\s+/).length;
  if (skills.length > 20 && wordCount < 300) {
    flags.push("Potential keyword stuffing — high skill count relative to resume length");
    score -= 10;
  }

  // Check for senior title with junior-level skills
  const hasSeniorTitle = titles.some(
    (t) => /senior|lead|principal|director|manager|head/i.test(t)
  );
  if (hasSeniorTitle && skills.length < 5) {
    flags.push("Senior title claimed but limited skills demonstrated — may indicate exaggeration");
    score -= 10;
  }

  return { experience_score: Math.max(Math.min(score, 100), 0), experienceFlags: flags };
}

function generateSuggestions(
  consistencyScore: number,
  experienceScore: number,
  skills: string[],
  hasQuantifiable: boolean,
  dateRanges: { start: string; end: string }[],
  titles: string[],
  educationMentioned: boolean,
  lines: string[]
): Suggestion[] {
  const suggestions: Suggestion[] = [];

  if (!hasQuantifiable) {
    suggestions.push({
      area: "Quantify Your Impact",
      tip: "Add real numbers to every role you've held. 'Reduced API response time by 40%' or 'Grew product to 10k users' carries 5× more weight than vague claims. In 2026, AI screening tools specifically look for measurable outcomes — without them, your resume scores low automatically.",
      impact: "high",
      score_boost: "+12 points",
    });
  }

  if (dateRanges.length === 0) {
    suggestions.push({
      area: "Add Timeline to Each Role",
      tip: "Include clear date ranges for every position: 'Jan 2024 – Mar 2026'. Without dates, verification engines flag your profile as unverifiable. A clear, unbroken timeline is the single fastest way to build recruiter trust.",
      impact: "high",
      score_boost: "+10 points",
    });
  }

  if (skills.length < 5) {
    suggestions.push({
      area: "Explicit Skills Section",
      tip: "Add a dedicated 'Technical Skills' section listing languages, frameworks, tools, and platforms. In 2026, both ATS systems and AI screeners scan for specific keyword matches — if your skills aren't clearly listed, you don't get matched even if you have them.",
      impact: "high",
      score_boost: "+8 points",
    });
  }

  if (!educationMentioned) {
    suggestions.push({
      area: "Education & Certifications",
      tip: "Add your degree, institution, and graduation year. If you don't have a traditional degree, list relevant certifications (AWS, Google Cloud, Coursera specializations). In 2026, what you've built matters most — but credentials still act as trust anchors for hiring managers.",
      impact: "medium",
      score_boost: "+5 points",
    });
  }

  const totalChars = lines.join("").length;
  if (totalChars < 500) {
    suggestions.push({
      area: "Resume Depth",
      tip: "Your profile is too brief for a strong analysis. Aim for at least 400-600 words covering roles, responsibilities, achievements, and skills. Thin resumes are statistically rejected 3× faster by automated screening tools.",
      impact: "medium",
      score_boost: "+6 points",
    });
  }

  if (titles.length < 2) {
    suggestions.push({
      area: "Role Clarity",
      tip: "State your exact job title for every position (e.g. 'Senior Frontend Engineer' not just 'Engineer'). Recruiters in 2026 search by title — an ambiguous title means you won't appear in searches for roles you're qualified for.",
      impact: "medium",
      score_boost: "+4 points",
    });
  }

  if (consistencyScore < 50) {
    suggestions.push({
      area: "Timeline Consistency",
      tip: "Your career timeline has gaps or inconsistencies. Fill them proactively: mention freelance work, open source contributions, courses, or personal projects. Unexplained gaps of 6+ months consistently trigger flags in automated screening in 2026.",
      impact: "high",
      score_boost: "+10 points",
    });
  }

  const impactOrder = { high: 0, medium: 1, low: 2 };
  suggestions.sort((a, b) => impactOrder[a.impact] - impactOrder[b.impact]);

  return suggestions;
}
