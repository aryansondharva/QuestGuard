/**
 * LinkedIn Profile Analyzer
 *
 * Accepts pasted LinkedIn profile text and analyzes:
 * - Profile completeness (headline, about, experience, education, skills)
 * - Experience depth (roles, tenure, progression)
 * - Network signals (connections count, recommendations)
 * - Content engagement (posts, articles mentioned)
 * - Skill endorsement signals
 *
 * Input: Pasted text from LinkedIn profile page
 * Output: Score (0-100) + metrics + flags + suggestions
 */

export interface Suggestion {
  area: string;
  tip: string;
  impact: "high" | "medium" | "low";
  score_boost: string;
}

export interface LinkedInAnalysisResult {
  category: "linkedin";
  overall_score: number;
  completeness_score: number;
  experience_score: number;
  metrics: {
    has_headline: boolean;
    has_about: boolean;
    has_experience: boolean;
    has_education: boolean;
    has_skills: boolean;
    has_certifications: boolean;
    has_recommendations: boolean;
    estimated_connections: string;
    experience_entries: number;
    skill_count: number;
    years_of_experience: number;
    profile_sections_found: string[];
  };
  flags: string[];
  suggestions: Suggestion[];
}

// LinkedIn section headers
const SECTION_PATTERNS: Record<string, RegExp> = {
  about: /\b(about|summary|bio)\b/i,
  experience: /\b(experience|work\s+history|employment)\b/i,
  education: /\b(education|academic|university|college|degree)\b/i,
  skills: /\b(skills|competencies|expertise|top\s+skills)\b/i,
  certifications: /\b(certifications?|licenses?|credentials?)\b/i,
  recommendations: /\b(recommendations?|endorsements?|testimonials?)\b/i,
  projects: /\b(projects?|portfolio)\b/i,
  publications: /\b(publications?|articles?|posts?)\b/i,
  volunteer: /\b(volunteer|volunteering)\b/i,
  honors: /\b(honors?|awards?|achievements?)\b/i,
};

const KNOWN_SKILLS = new Set([
  "python", "javascript", "typescript", "java", "c++", "go", "rust", "react",
  "angular", "vue", "next.js", "node.js", "django", "flask", "sql", "postgresql",
  "mongodb", "aws", "gcp", "azure", "docker", "kubernetes", "git", "linux",
  "machine learning", "deep learning", "nlp", "pytorch", "tensorflow",
  "solidity", "web3", "blockchain", "figma", "agile", "scrum",
  "data science", "data analysis", "pandas", "numpy", "product management",
  "project management", "leadership", "communication", "strategic planning",
  "marketing", "sales", "finance", "accounting", "consulting",
  "ux design", "ui design", "graphic design", "content writing",
  "devops", "ci/cd", "microservices", "rest api", "graphql",
  "excel", "powerpoint", "tableau", "power bi", "sap",
  "html", "css", "tailwind", "fastapi", "express",
  "langchain", "rag", "vector databases", "n8n", "supabase",
]);

// Connection count patterns
const CONNECTION_PATTERNS = [
  { pattern: /500\+\s*connections/i, value: "500+" },
  { pattern: /(\d+)\s*connections/i, value: null },
  { pattern: /(\d+)\s*followers/i, value: null },
];

// Job title seniority
const SENIORITY_MAP: Record<string, number> = {
  intern: 0, trainee: 0, apprentice: 0,
  junior: 1, associate: 1, assistant: 1,
  mid: 2, "software engineer": 2, developer: 2, analyst: 2, designer: 2,
  senior: 3, "sr.": 3, specialist: 3,
  lead: 4, principal: 4, staff: 4,
  manager: 5, director: 6, vp: 7, "vice president": 7,
  "head of": 7, cto: 8, ceo: 9, founder: 8, "co-founder": 8,
};

export function analyzeLinkedIn(text: string): LinkedInAnalysisResult {
  const lower = text.toLowerCase();
  const lines = text.split("\n").filter((l) => l.trim().length > 0);

  // Detect sections
  const sectionsFound: string[] = [];
  for (const [section, pattern] of Object.entries(SECTION_PATTERNS)) {
    if (pattern.test(lower)) sectionsFound.push(section);
  }

  // Extract metrics
  const hasHeadline = lines.length > 1 && lines[1]?.trim().length > 5;
  const hasAbout = sectionsFound.includes("about") || /summary|passionate about|i am|i'm a|professional with/i.test(lower);
  const hasExperience = sectionsFound.includes("experience");
  const hasEducation = sectionsFound.includes("education");
  const hasSkills = sectionsFound.includes("skills");
  const hasCertifications = sectionsFound.includes("certifications");
  const hasRecommendations = sectionsFound.includes("recommendations");

  // Count experience entries (look for date patterns near role-like text)
  const experienceEntries = countExperienceEntries(text);

  // Extract skills
  const foundSkills: string[] = [];
  for (const skill of KNOWN_SKILLS) {
    if (lower.includes(skill)) foundSkills.push(skill);
  }

  // Estimate connections
  let estimatedConnections = "unknown";
  for (const cp of CONNECTION_PATTERNS) {
    const match = text.match(cp.pattern);
    if (match) {
      estimatedConnections = cp.value || match[1];
      break;
    }
  }

  // Years of experience
  const years = [...new Set((text.match(/\b(19|20)\d{2}\b/g) || []).map(Number))].sort();
  const yearsExp = years.length >= 2
    ? Math.min(Math.max(...years), new Date().getFullYear()) - Math.min(...years)
    : 0;

  // Score
  const completenessScore = scoreCompleteness(
    hasHeadline, hasAbout, hasExperience, hasEducation,
    hasSkills, hasCertifications, hasRecommendations, sectionsFound.length
  );
  const experienceScoreVal = scoreExperience(
    experienceEntries, foundSkills.length, yearsExp, hasRecommendations, estimatedConnections
  );

  const overall = Math.min(Math.round(completenessScore * 0.45 + experienceScoreVal * 0.55), 100);

  const flags = generateFlags(
    hasAbout, hasSkills, experienceEntries, foundSkills.length, estimatedConnections, lines.length
  );
  const suggestions = generateSuggestions(
    hasHeadline, hasAbout, hasSkills, hasCertifications, hasRecommendations,
    foundSkills.length, experienceEntries, estimatedConnections
  );

  return {
    category: "linkedin",
    overall_score: overall,
    completeness_score: completenessScore,
    experience_score: experienceScoreVal,
    metrics: {
      has_headline: hasHeadline,
      has_about: hasAbout,
      has_experience: hasExperience,
      has_education: hasEducation,
      has_skills: hasSkills,
      has_certifications: hasCertifications,
      has_recommendations: hasRecommendations,
      estimated_connections: estimatedConnections,
      experience_entries: experienceEntries,
      skill_count: foundSkills.length,
      years_of_experience: yearsExp,
      profile_sections_found: sectionsFound,
    },
    flags,
    suggestions,
  };
}

function countExperienceEntries(text: string): number {
  // Count date ranges (each likely represents a position)
  const dateRanges = text.match(
    /((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,]*\d{4})\s*[-–—to\s]+\s*((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,]*\d{4}|present|current)/gi
  );
  const yearRanges = text.match(/\b(20\d{2})\s*[-–—]+\s*(20\d{2}|present|current)\b/gi);
  return (dateRanges?.length || 0) + (yearRanges?.length || 0);
}

function scoreCompleteness(
  headline: boolean, about: boolean, experience: boolean, education: boolean,
  skills: boolean, certifications: boolean, recommendations: boolean, sectionCount: number
): number {
  let score = 20; // base
  if (headline) score += 10;
  if (about) score += 15;
  if (experience) score += 20;
  if (education) score += 10;
  if (skills) score += 10;
  if (certifications) score += 8;
  if (recommendations) score += 7;
  // Bonus for having many sections
  score += Math.min(sectionCount * 2, 10);
  return Math.min(score, 100);
}

function scoreExperience(
  entries: number, skillCount: number, yearsExp: number,
  hasRecs: boolean, connections: string
): number {
  let score = 20;

  // Experience entries
  if (entries >= 4) score += 25;
  else if (entries >= 2) score += 18;
  else if (entries >= 1) score += 10;

  // Skills
  if (skillCount >= 15) score += 20;
  else if (skillCount >= 8) score += 15;
  else if (skillCount >= 3) score += 8;

  // Years
  if (yearsExp >= 5) score += 15;
  else if (yearsExp >= 2) score += 10;
  else if (yearsExp >= 1) score += 5;

  // Recommendations
  if (hasRecs) score += 10;

  // Connections
  if (connections === "500+") score += 10;
  else if (connections !== "unknown") {
    const num = parseInt(connections);
    if (num >= 200) score += 8;
    else if (num >= 50) score += 5;
  }

  return Math.min(score, 100);
}

function generateFlags(
  hasAbout: boolean, hasSkills: boolean, entries: number,
  skillCount: number, connections: string, lineCount: number
): string[] {
  const flags: string[] = [];
  if (!hasAbout) flags.push("No About/Summary section — profile appears incomplete");
  if (entries === 0) flags.push("No experience entries with dates found");
  if (skillCount < 3) flags.push("Very few skills detected — profile may be sparse");
  if (lineCount < 10) flags.push("Very short profile text — may be missing sections");
  return flags;
}

function generateSuggestions(
  hasHeadline: boolean, hasAbout: boolean, hasSkills: boolean,
  hasCerts: boolean, hasRecs: boolean, skillCount: number,
  entries: number, connections: string
): Suggestion[] {
  const sug: Suggestion[] = [];

  if (!hasAbout) {
    sug.push({
      area: "About Section",
      tip: "Write a compelling About section (3-5 sentences). Summarize your expertise, what you're building, and what you're looking for.",
      impact: "high",
      score_boost: "+12 points",
    });
  }

  if (!hasRecs) {
    sug.push({
      area: "Recommendations",
      tip: "Request 2-3 recommendations from colleagues or managers. Recommendations from real people massively boost credibility.",
      impact: "high",
      score_boost: "+8 points",
    });
  }

  if (skillCount < 8) {
    sug.push({
      area: "Skills List",
      tip: "Add more skills to your profile. LinkedIn allows up to 50 — list all relevant technologies, tools, and soft skills.",
      impact: "medium",
      score_boost: "+6 points",
    });
  }

  if (!hasCerts) {
    sug.push({
      area: "Certifications",
      tip: "Add relevant certifications (AWS, Google Cloud, Coursera, etc.). Even free certifications add credibility.",
      impact: "medium",
      score_boost: "+5 points",
    });
  }

  if (entries < 2) {
    sug.push({
      area: "Experience Detail",
      tip: "Add more detail to your experience entries — include dates, responsibilities, and achievements for each role.",
      impact: "high",
      score_boost: "+10 points",
    });
  }

  if (!hasHeadline) {
    sug.push({
      area: "Headline",
      tip: "Craft a strong headline beyond just your job title. Example: 'Full-Stack Developer | Building AI-powered platforms | Open Source Contributor'",
      impact: "medium",
      score_boost: "+4 points",
    });
  }

  const impactOrder = { high: 0, medium: 1, low: 2 };
  sug.sort((a, b) => impactOrder[a.impact] - impactOrder[b.impact]);
  return sug;
}
