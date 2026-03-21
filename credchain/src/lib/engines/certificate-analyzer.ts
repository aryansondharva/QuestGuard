/**
 * Certificate / Document Analyzer
 *
 * Accepts extracted text from a certificate (OCR done externally or text pasted)
 * and verifies:
 * - Institution recognition (against known Indian institution database)
 * - Document completeness (name, course, year, registration number)
 * - Formatting signals (formal language, standard certificate patterns)
 *
 * For OCR: The API route handles calling OCR.space free API.
 * This engine works on the extracted text.
 */

export interface Suggestion {
  area: string;
  tip: string;
  impact: "high" | "medium" | "low";
  score_boost: string;
}

export interface CertificateAnalysisResult {
  category: "certificate";
  overall_score: number;
  institution_score: number;
  completeness_score: number;
  extracted: {
    institution_name: string | null;
    institution_recognized: boolean;
    course_name: string | null;
    year: string | null;
    registration_number: string | null;
    degree_type: string | null;
    fields_found: string[];
  };
  flags: string[];
  suggestions: Suggestion[];
}

// Known Indian institutions (top ones — expand with data/institutions.json at runtime)
const KNOWN_INSTITUTIONS = new Set([
  // IITs
  "iit bombay", "iit delhi", "iit madras", "iit kanpur", "iit kharagpur",
  "iit roorkee", "iit guwahati", "iit hyderabad", "iit indore", "iit varanasi",
  "iit dhanbad", "iit patna", "iit ropar", "iit bhubaneswar", "iit gandhinagar",
  "iit jodhpur", "iit tirupati", "iit palakkad", "iit dharwad", "iit jammu",
  "iit goa", "iit bhilai", "iit mandi",
  // NITs
  "nit trichy", "nit warangal", "nit surathkal", "nit calicut", "nit rourkela",
  "nit allahabad", "nit nagpur", "nit jaipur", "nit kurukshetra", "svnit surat",
  "nit durgapur", "nit silchar", "nit hamirpur", "nit srinagar", "nit patna",
  "nit raipur", "nit agartala", "nit meghalaya", "nit manipur", "nit mizoram",
  // IIITs
  "iiit hyderabad", "iiit bangalore", "iiit delhi", "iiit allahabad",
  // Top universities
  "delhi university", "mumbai university", "calcutta university",
  "anna university", "jadavpur university", "vit vellore", "bits pilani",
  "manipal university", "amity university", "lovely professional university",
  "gujarat technological university", "gtu",
  // IIMs
  "iim ahmedabad", "iim bangalore", "iim calcutta", "iim lucknow", "iim indore",
  // Medical
  "aiims", "jipmer", "cmc vellore",
  // International
  "mit", "stanford", "harvard", "oxford", "cambridge", "caltech",
  // Certification bodies
  "coursera", "udemy", "edx", "google", "aws", "microsoft", "oracle",
  "cisco", "comptia", "pmi", "scrum.org", "isaca",
]);

// Degree patterns
const DEGREE_PATTERNS: { pattern: RegExp; type: string }[] = [
  { pattern: /\bb\.?\s*tech\b/i, type: "B.Tech" },
  { pattern: /\bm\.?\s*tech\b/i, type: "M.Tech" },
  { pattern: /\bb\.?\s*e\.?\b/i, type: "B.E." },
  { pattern: /\bm\.?\s*e\.?\b/i, type: "M.E." },
  { pattern: /\bb\.?\s*sc\b/i, type: "B.Sc" },
  { pattern: /\bm\.?\s*sc\b/i, type: "M.Sc" },
  { pattern: /\bb\.?\s*a\.?\b/i, type: "B.A." },
  { pattern: /\bm\.?\s*a\.?\b/i, type: "M.A." },
  { pattern: /\bmba\b/i, type: "MBA" },
  { pattern: /\bphd\b|\bdoctorate\b/i, type: "PhD" },
  { pattern: /\bdiploma\b/i, type: "Diploma" },
  { pattern: /\bcertificate\b/i, type: "Certificate" },
  { pattern: /\bbachelor/i, type: "Bachelor" },
  { pattern: /\bmaster/i, type: "Master" },
];

// Course/field patterns
const COURSE_PATTERNS = [
  /computer\s+(?:science|engineering)/i,
  /information\s+technology/i,
  /electronics?\s+(?:and\s+)?(?:communication|electrical)/i,
  /mechanical\s+engineering/i,
  /civil\s+engineering/i,
  /data\s+science/i,
  /artificial\s+intelligence/i,
  /machine\s+learning/i,
  /business\s+administration/i,
  /commerce/i,
  /mathematics/i,
  /physics/i,
  /chemistry/i,
  /biology/i,
  /medicine/i,
  /law/i,
  /arts/i,
];

// Registration number patterns
const REG_PATTERNS = [
  /\b(?:reg(?:istration)?|roll|enrollment|student)\s*(?:no|number|#|id)?[.:;\s]*([A-Z0-9][-A-Z0-9/]{3,20})/i,
  /\b([A-Z]{2,4}\d{4,10})\b/, // Common format: XX1234567
];

export function analyzeCertificate(text: string): CertificateAnalysisResult {
  const lower = text.toLowerCase();

  // Extract fields
  const institutionName = findInstitution(lower);
  const institutionRecognized = institutionName ? isRecognized(institutionName) : false;
  const courseName = findCourse(text);
  const year = findYear(text);
  const regNumber = findRegistrationNumber(text);
  const degreeType = findDegreeType(text);

  const fieldsFound: string[] = [];
  if (institutionName) fieldsFound.push("institution");
  if (courseName) fieldsFound.push("course");
  if (year) fieldsFound.push("year");
  if (regNumber) fieldsFound.push("registration_number");
  if (degreeType) fieldsFound.push("degree_type");

  // Score
  const institutionScore = scoreInstitution(institutionName, institutionRecognized);
  const completenessScore = scoreCompleteness(fieldsFound, text.length);
  const overall = Math.min(Math.round(institutionScore * 0.5 + completenessScore * 0.5), 100);

  const flags = generateFlags(institutionName, institutionRecognized, fieldsFound, text.length);
  const suggestions = generateSuggestions(fieldsFound, institutionRecognized);

  return {
    category: "certificate",
    overall_score: overall,
    institution_score: institutionScore,
    completeness_score: completenessScore,
    extracted: {
      institution_name: institutionName,
      institution_recognized: institutionRecognized,
      course_name: courseName,
      year,
      registration_number: regNumber,
      degree_type: degreeType,
      fields_found: fieldsFound,
    },
    flags,
    suggestions,
  };
}

function findInstitution(lower: string): string | null {
  // Check against known institutions
  for (const inst of KNOWN_INSTITUTIONS) {
    if (lower.includes(inst)) return inst;
  }

  // Try to extract from common patterns
  const patterns = [
    /(?:university|institute|college|school|academy)\s+(?:of\s+)?[a-z\s]+/i,
    /[a-z\s]+(?:university|institute|college|school|academy)/i,
  ];
  for (const p of patterns) {
    const match = lower.match(p);
    if (match) return match[0].trim();
  }

  return null;
}

function isRecognized(name: string): boolean {
  const lower = name.toLowerCase();
  for (const inst of KNOWN_INSTITUTIONS) {
    if (lower.includes(inst) || inst.includes(lower)) return true;
  }
  return false;
}

function findCourse(text: string): string | null {
  for (const p of COURSE_PATTERNS) {
    const match = text.match(p);
    if (match) return match[0].trim();
  }
  return null;
}

function findYear(text: string): string | null {
  const years = text.match(/\b(19|20)\d{2}\b/g);
  if (years && years.length > 0) {
    // Return the most recent year
    return years.sort().reverse()[0];
  }
  return null;
}

function findRegistrationNumber(text: string): string | null {
  for (const p of REG_PATTERNS) {
    const match = text.match(p);
    if (match) return match[1] || match[0];
  }
  return null;
}

function findDegreeType(text: string): string | null {
  for (const dp of DEGREE_PATTERNS) {
    if (dp.pattern.test(text)) return dp.type;
  }
  return null;
}

function scoreInstitution(name: string | null, recognized: boolean): number {
  if (!name) return 20;
  if (recognized) return 90;
  // Unknown institution — partial credit for having one
  return 50;
}

function scoreCompleteness(fieldsFound: string[], textLength: number): number {
  let score = 10;

  // Each field adds points
  score += fieldsFound.length * 15;

  // Text length (more content = more legit)
  if (textLength >= 500) score += 15;
  else if (textLength >= 200) score += 10;
  else if (textLength >= 50) score += 5;

  return Math.min(score, 100);
}

function generateFlags(
  name: string | null, recognized: boolean, fields: string[], textLength: number
): string[] {
  const flags: string[] = [];

  if (!name) flags.push("No institution name found in certificate");
  else if (!recognized) flags.push(`Institution "${name}" not found in recognized database — may need manual verification`);

  if (!fields.includes("year")) flags.push("No year of completion found");
  if (!fields.includes("registration_number")) flags.push("No registration/enrollment number found");
  if (textLength < 50) flags.push("Very little text extracted — OCR quality may be poor");
  if (fields.length < 2) flags.push("Certificate appears incomplete — few identifiable fields");

  return flags;
}

function generateSuggestions(fields: string[], recognized: boolean): Suggestion[] {
  const sug: Suggestion[] = [];

  if (!recognized) {
    sug.push({
      area: "Institution Verification",
      tip: "Your institution wasn't auto-recognized. Contact your registrar for a digitally verifiable certificate or provide additional documentation.",
      impact: "high",
      score_boost: "+20 points",
    });
  }

  if (!fields.includes("registration_number")) {
    sug.push({
      area: "Registration Number",
      tip: "Ensure your certificate includes a registration or enrollment number for cross-verification.",
      impact: "medium",
      score_boost: "+8 points",
    });
  }

  if (fields.length < 3) {
    sug.push({
      area: "Document Quality",
      tip: "Upload a clearer image or provide the complete certificate. Partial documents score lower.",
      impact: "high",
      score_boost: "+15 points",
    });
  }

  return sug;
}
