/**
 * LinkedIn Profile Analyzer — AI Engine
 *
 * Specifically analyzes LinkedIn profile text for:
 * - Professional network size and quality
 * - Employment history verification
 * - Skills and endorsements validation
 * - Recommendations and social proof
 * - Profile completeness and optimization
 */

export interface LinkedInAnalysisResult {
  category: "linkedin";
  overall_score: number;
  network_score: number;
  experience_score: number;
  credibility_score: number;
  completeness_score: number;
  extracted: {
    connections_count: number;
    recommendations_count: number;
    skills_count: number;
    endorsements_count: number;
    positions_count: number;
    education_count: number;
    years_of_experience: number;
    has_profile_photo: boolean;
    has_headline: boolean;
    has_summary: boolean;
    is_complete: boolean;
  };
  flags: string[];
  suggestions: Suggestion[];
}

export interface Suggestion {
  area: string;
  tip: string;
  impact: "high" | "medium" | "low";
  score_boost: string;
}

// LinkedIn-specific patterns
const LINKEDIN_SKILLS = new Set([
  "javascript", "python", "java", "react", "node.js", "aws", "docker", "kubernetes",
  "sql", "mongodb", "postgresql", "machine learning", "data science", "leadership",
  "project management", "agile", "scrum", "devops", "ci/cd", "git", "linux",
  "typescript", "angular", "vue.js", "django", "flask", "ruby", "go", "rust",
  "blockchain", "web3", "artificial intelligence", "deep learning", "nlp",
  "product management", "ux design", "ui design", "figma", "salesforce"
]);

const COMPANY_PATTERNS = [
  /\b(google|amazon|microsoft|apple|facebook|meta|netflix|tesla|uber|airbnb|linkedin|twitter|instagram|snapchat|spotify|adobe|oracle|salesforce|ibm|intel|nvidia|amd)\b/gi,
  /\b(accenture|deloitte|pwc|kpmg|ernst\s+&young|mckinsey|boston\s+consulting|bain|goldman\s+sachs|jpmorgan|morgan\s+stanley)\b/gi,
  /\b(startup|founder|co-?founder|entrepreneur|owner)\b/gi
];

const EDUCATION_PATTERNS = [
  /\b(bachelor|master|phd|b\.tech|m\.tech|mba|b\.sc|m\.sc|b\.e|m\.e)\b/gi,
  /\b(university|college|institute|institute\s+of\s+technology)\b/gi,
  /\b(iit|nit|iiit|bits|vit|mit|stanford|harvard|oxford|cambridge)\b/gi
];

const RECOMMENDATION_PATTERNS = [
  /\b(recommendation|recommended|endorsement|endorsed)\b/gi,
  /\b(\d+\s+(recommendations|recommend|endorsements|endorse))\b/gi,
  /\b(top\s+rated|expert|highly\s+recommended)\b/gi
];

export function analyzeLinkedInProfile(text: string): LinkedInAnalysisResult {
  const lowerText = text.toLowerCase();
  const lines = text.split("\n").filter((l) => l.trim().length > 0);

  // Extract LinkedIn-specific data
  const connections = extractConnections(lowerText);
  const recommendations = extractRecommendations(lowerText);
  const skills = extractLinkedInSkills(lowerText);
  const endorsements = extractEndorsements(lowerText);
  const positions = extractPositions(text);
  const education = extractEducation(text);
  const yearsExp = extractYearsExperience(text);
  
  // Profile completeness checks
  const hasProfilePhoto = checkProfilePhoto(text);
  const hasHeadline = checkHeadline(lines);
  const hasSummary = checkSummary(text);
  const isComplete = checkProfileCompleteness(text, lines);

  // Calculate scores
  const { network_score, networkFlags } = scoreNetwork(connections, recommendations, endorsements);
  const { experience_score, experienceFlags } = scoreLinkedInExperience(positions, yearsExp, skills);
  const { credibility_score, credibilityFlags } = scoreCredibility(recommendations, endorsements, positions, education);
  const { completeness_score, completenessFlags } = scoreCompleteness(hasProfilePhoto, hasHeadline, hasSummary, isComplete, skills);

  const overall_score = Math.round(
    network_score * 0.25 + 
    experience_score * 0.35 + 
    credibility_score * 0.25 + 
    completeness_score * 0.15
  );

  const flags = [...networkFlags, ...experienceFlags, ...credibilityFlags, ...completenessFlags];
  const suggestions = generateLinkedInSuggestions(
    network_score, experience_score, credibility_score, completeness_score,
    connections, recommendations, skills, endorsements, positions, hasHeadline, hasSummary
  );

  return {
    category: "linkedin",
    overall_score,
    network_score,
    experience_score,
    credibility_score,
    completeness_score,
    extracted: {
      connections_count: connections,
      recommendations_count: recommendations,
      skills_count: skills.length,
      endorsements_count: endorsements,
      positions_count: positions.length,
      education_count: education.length,
      years_of_experience: yearsExp,
      has_profile_photo: hasProfilePhoto,
      has_headline: hasHeadline,
      has_summary: hasSummary,
      is_complete: isComplete
    },
    flags,
    suggestions
  };
}

function extractConnections(text: string): number {
  // Look for connection count patterns
  const patterns = [
    /(\d+(?:,\d+)*)\s*(?:connections|contacts)/i,
    /(\d+(?:,\d+)*)\s*\+\s*(?:connections|contacts)/i,
    /(\d+)\s*(?:k|k\s*\+)\s*(?:connections|contacts)/i,
    /connections?\s*[:\-]\s*(\d+(?:,\d+)*)/i
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const num = match[1].replace(/,/g, '');
      if (num.includes('k')) {
        return parseInt(parseFloat(num.replace('k', '')) * 1000);
      }
      return parseInt(num);
    }
  }

  return 0; // Not found
}

function extractRecommendations(text: string): number {
  const patterns = [
    /(\d+(?:,\d+)*)\s*(?:recommendations|recommend|endorsements|endorse)/i,
    /recommendations?\s*[:\-]\s*(\d+(?:,\d+)*)/i
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      return parseInt(match[1].replace(/,/g, ''));
    }
  }

  // Count actual recommendation keywords
  const matches = text.match(RECOMMENDATION_PATTERNS[0]);
  return matches ? Math.min(matches.length, 20) : 0;
}

function extractLinkedInSkills(text: string): string[] {
  const found: string[] = [];
  for (const skill of LINKEDIN_SKILLS) {
    if (text.includes(skill)) found.push(skill);
  }
  return found.sort();
}

function extractEndorsements(text: string): number {
  // Look for endorsement patterns
  const patterns = [
    /(\d+(?:,\d+)*)\s*(?:endorsements|endorse)/i,
    /(\d+)\s*(?:people|connections)\s*(?:endorsed|recommended)\s+(?:this|these)/i
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      return parseInt(match[1].replace(/,/g, ''));
    }
  }

  return 0;
}

function extractPositions(text: string): string[] {
  const positionPatterns = [
    /\b(senior|junior|lead|principal|staff|intern)\s+(developer|engineer|designer|analyst|manager|consultant)\b/gi,
    /\b(developer|engineer|designer|analyst|scientist|consultant|manager|director)\s+(at|@)\s+[^,\n]+/gi,
    /\b(current|previous|past)\s*(?:position|role|job)\s*[:\-]\s*[^,\n]+/gi
  ];

  const positions: string[] = [];
  for (const pattern of positionPatterns) {
    const matches = text.match(pattern);
    if (matches) positions.push(...matches);
  }
  
  return [...new Set(positions.map(p => p.trim()))];
}

function extractEducation(text: string): string[] {
  const education: string[] = [];
  for (const pattern of EDUCATION_PATTERNS) {
    const matches = text.match(pattern);
    if (matches) education.push(...matches);
  }
  return [...new Set(education)];
}

function extractYearsExperience(text: string): number {
  const years: number[] = [];
  const yearPattern = /\b(19|20)\d{2}\b/g;
  let match;
  
  while ((match = yearPattern.exec(text)) !== null) {
    const year = parseInt(match[0]);
    if (year >= 1950 && year <= new Date().getFullYear()) {
      years.push(year);
    }
  }

  if (years.length < 2) return 0;
  
  const currentYear = new Date().getFullYear();
  const minYear = Math.min(...years);
  const maxYear = Math.min(Math.max(...years), currentYear);
  return maxYear - minYear;
}

function checkProfilePhoto(text: string): boolean {
  // LinkedIn profiles usually mention profile photo or have image indicators
  return /\b(profile\s*photo|profile\s*picture|avatar|image)\b/i.test(text);
}

function checkHeadline(lines: string[]): boolean {
  // Look for headline patterns (usually first few lines)
  const headlinePatterns = [
    /\b(senior|junior|lead|principal)\b/i,
    /\b(developer|engineer|designer|analyst|scientist|consultant|manager)\b/i,
    /\b(at|@)\s+\w+/i,
    /\b(\|•\|)/i // LinkedIn separator
  ];

  return lines.slice(0, 3).some(line => 
    headlinePatterns.some(pattern => pattern.test(line))
  );
}

function checkSummary(text: string): boolean {
  // Look for summary/about section
  return /\b(about|summary|bio|introduction)\b/i.test(text) || text.length > 500;
}

function checkProfileCompleteness(text: string, lines: string[]): boolean {
  const hasContact = /\b(email|phone|contact)\b/i.test(text);
  const hasLocation = /\b(city|state|country|location)\b/i.test(text);
  const hasMultipleSections = lines.length > 10;
  
  return hasContact && hasLocation && hasMultipleSections;
}

function scoreNetwork(connections: number, recommendations: number, endorsements: number): 
  { network_score: number; networkFlags: string[] } {
  let score = 30;
  const flags: string[] = [];

  // Connection scoring
  if (connections >= 10000) score += 25;
  else if (connections >= 5000) score += 20;
  else if (connections >= 1000) score += 15;
  else if (connections >= 500) score += 10;
  else if (connections >= 100) score += 5;
  else {
    flags.push("Limited professional network - consider building more connections");
    score -= 10;
  }

  // Recommendation scoring
  if (recommendations >= 20) score += 20;
  else if (recommendations >= 10) score += 15;
  else if (recommendations >= 5) score += 10;
  else if (recommendations >= 2) score += 5;
  else {
    flags.push("Few or no recommendations - ask colleagues to recommend you");
    score -= 10;
  }

  // Endorsement scoring
  if (endorsements >= 50) score += 15;
  else if (endorsements >= 20) score += 10;
  else if (endorsements >= 10) score += 5;

  return { network_score: Math.max(Math.min(score, 100), 0), networkFlags: flags };
}

function scoreLinkedInExperience(positions: string[], yearsExp: number, skills: string[]): 
  { experience_score: number; experienceFlags: string[] } {
  let score = 30;
  const flags: string[] = [];

  // Position scoring
  if (positions.length >= 5) score += 20;
  else if (positions.length >= 3) score += 15;
  else if (positions.length >= 2) score += 10;
  else if (positions.length >= 1) score += 5;
  else {
    flags.push("No clear positions listed - add your work experience");
    score -= 15;
  }

  // Years of experience
  if (yearsExp >= 10) score += 15;
  else if (yearsExp >= 5) score += 12;
  else if (yearsExp >= 3) score += 8;
  else if (yearsExp >= 1) score += 5;

  // Skills scoring
  if (skills.length >= 15) score += 15;
  else if (skills.length >= 10) score += 12;
  else if (skills.length >= 5) score += 8;
  else if (skills.length >= 3) score += 5;
  else {
    flags.push("Few skills listed - add more relevant skills");
    score -= 8;
  }

  return { experience_score: Math.max(Math.min(score, 100), 0), experienceFlags: flags };
}

function scoreCredibility(recommendations: number, endorsements: number, positions: string[], education: string[]): 
  { credibility_score: number; credibilityFlags: string[] } {
  let score = 40;
  const flags: string[] = [];

  // Social proof scoring
  if (recommendations >= 10 && endorsements >= 20) score += 25;
  else if (recommendations >= 5 && endorsements >= 10) score += 20;
  else if (recommendations >= 2 && endorsements >= 5) score += 15;
  else if (recommendations >= 1) score += 10;
  else {
    flags.push("Limited social proof - recommendations build credibility");
    score -= 15;
  }

  // Position credibility
  if (positions.length >= 3) score += 15;
  else if (positions.length >= 2) score += 10;
  else if (positions.length >= 1) score += 5;

  // Education credibility
  if (education.length >= 2) score += 10;
  else if (education.length >= 1) score += 5;

  return { credibility_score: Math.max(Math.min(score, 100), 0), credibilityFlags: flags };
}

function scoreCompleteness(hasPhoto: boolean, hasHeadline: boolean, hasSummary: boolean, isComplete: boolean, skills: string[]): 
  { completeness_score: number; completenessFlags: string[] } {
  let score = 30;
  const flags: string[] = [];

  if (hasPhoto) score += 15;
  else flags.push("Add a professional profile photo");

  if (hasHeadline) score += 20;
  else flags.push("Add a compelling headline");

  if (hasSummary) score += 20;
  else flags.push("Add an about/summary section");

  if (isComplete) score += 15;
  else flags.push("Complete your profile with contact info and location");

  if (skills.length >= 10) score += 10;
  else if (skills.length >= 5) score += 5;

  return { completeness_score: Math.max(Math.min(score, 100), 0), completenessFlags: flags };
}

function generateLinkedInSuggestions(
  networkScore: number, experienceScore: number, credibilityScore: number, completenessScore: number,
  connections: number, recommendations: number, skills: string[], endorsements: number,
  positions: string[], hasHeadline: boolean, hasSummary: boolean
): Suggestion[] {
  const suggestions: Suggestion[] = [];

  if (connections < 500) {
    suggestions.push({
      area: "Build Your Network",
      tip: "Connect with colleagues, classmates, and industry professionals. Aim for 500+ connections to appear more established.",
      impact: "high",
      score_boost: "+15 points"
    });
  }

  if (recommendations < 5) {
    suggestions.push({
      area: "Get Recommendations",
      tip: "Request recommendations from managers, colleagues, and clients. Quality recommendations significantly boost credibility.",
      impact: "high", 
      score_boost: "+20 points"
    });
  }

  if (skills.length < 10) {
    suggestions.push({
      area: "Add More Skills",
      tip: "List all relevant technical and soft skills. Endorsed skills carry more weight on LinkedIn.",
      impact: "medium",
      score_boost: "+10 points"
    });
  }

  if (!hasHeadline) {
    suggestions.push({
      area: "Create a Headline",
      tip: "Add a compelling headline under your name. Example: 'Senior Software Engineer | AWS Certified | Building Scalable Solutions'",
      impact: "high",
      score_boost: "+12 points"
    });
  }

  if (!hasSummary) {
    suggestions.push({
      area: "Add About Section",
      tip: "Write a summary that showcases your expertise, achievements, and career goals. This is your professional story.",
      impact: "high",
      score_boost: "+15 points"
    });
  }

  if (positions.length < 2) {
    suggestions.push({
      area: "Detail Experience",
      tip: "Add all relevant positions with descriptions. Include achievements and metrics for each role.",
      impact: "medium",
      score_boost: "+10 points"
    });
  }

  if (endorsements < 10) {
    suggestions.push({
      area: "Increase Endorsements",
      tip: "Endorse skills of connections and they'll likely endorse you back. Focus on your strongest skills.",
      impact: "low",
      score_boost: "+5 points"
    });
  }

  // Sort by impact
  const impactOrder = { high: 0, medium: 1, low: 2 };
  suggestions.sort((a, b) => impactOrder[a.impact] - impactOrder[b.impact]);

  return suggestions;
}
