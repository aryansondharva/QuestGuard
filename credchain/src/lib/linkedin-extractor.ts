/**
 * LinkedIn Profile Extractor
 * 
 * This module provides utilities to extract structured data from LinkedIn profiles
 * Note: This is for educational purposes and respects LinkedIn's terms of service
 */

export interface LinkedInProfile {
  name: string;
  headline: string;
  location: string;
  summary: string;
  connections: number;
  recommendations: number;
  skills: string[];
  endorsements: Record<string, number>;
  experience: Experience[];
  education: Education[];
  profileUrl: string;
  profilePhoto?: string;
}

export interface Experience {
  title: string;
  company: string;
  duration: string;
  description: string;
  location?: string;
}

export interface Education {
  school: string;
  degree: string;
  field: string;
  duration: string;
}

/**
 * Extract LinkedIn profile data from profile text
 * This simulates what a LinkedIn scraper would extract
 */
export function extractLinkedInProfile(profileText: string): LinkedInProfile {
  const lines = profileText.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  // Extract basic info
  const name = extractName(lines);
  const headline = extractHeadline(lines);
  const location = extractLocation(lines);
  const summary = extractSummary(lines);
  const connections = extractConnections(profileText);
  const recommendations = extractRecommendations(profileText);
  
  // Extract skills and endorsements
  const { skills, endorsements } = extractSkillsAndEndorsements(profileText);
  
  // Extract experience and education
  const experience = extractExperience(lines);
  const education = extractEducation(lines);
  
  // Extract profile URL
  const profileUrl = extractProfileUrl(profileText);
  
  return {
    name,
    headline,
    location,
    summary,
    connections,
    recommendations,
    skills,
    endorsements,
    experience,
    education,
    profileUrl
  };
}

function extractName(lines: string[]): string {
  // Name is typically the first line
  if (lines.length > 0) {
    const firstLine = lines[0];
    // Remove common LinkedIn indicators
    return firstLine.replace(/\b(LinkedIn|Profile|of)\b/gi, '').trim();
  }
  return "Unknown";
}

function extractHeadline(lines: string[]): string {
  // Headline is usually the second line or contains job title keywords
  const headlinePatterns = [
    /\b(senior|junior|lead|principal|staff|intern)\s+(developer|engineer|designer|analyst|manager|consultant)/i,
    /\b(developer|engineer|designer|analyst|scientist|consultant|manager|director)/i,
    /\b(at|@)\s+[\w\s]+/i
  ];

  for (let i = 1; i < Math.min(lines.length, 5); i++) {
    const line = lines[i];
    if (headlinePatterns.some(pattern => pattern.test(line))) {
      return line;
    }
  }
  
  return "";
}

function extractLocation(lines: string[]): string {
  const locationPatterns = [
    /\b([A-Z][a-z\s,]+(?:[A-Z]{2}|USA|United States|Canada|UK|India))\b/,
    /\b([A-Z][a-z\s,]+(?:City|State|Province|Country))\b/,
    /\b(Remote|Fully Remote|Hybrid)\b/i
  ];

  for (const line of lines) {
    for (const pattern of locationPatterns) {
      const match = line.match(pattern);
      if (match) {
        return match[1] || match[0];
      }
    }
  }
  
  return "";
}

function extractSummary(lines: string[]): string {
  // Look for summary/about section
  let summaryStart = -1;
  let summaryEnd = -1;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toLowerCase();
    if (line.includes('about') || line.includes('summary') || line.includes('bio')) {
      summaryStart = i + 1;
      continue;
    }
    
    if (summaryStart !== -1 && (
      line.includes('experience') || 
      line.includes('education') ||
      line.includes('skills') ||
      line.includes('recommendations')
    )) {
      summaryEnd = i;
      break;
    }
  }
  
  if (summaryStart !== -1) {
    if (summaryEnd === -1) summaryEnd = lines.length;
    return lines.slice(summaryStart, summaryEnd).join(' ').trim();
  }
  
  // If no explicit summary, use first few lines as summary
  return lines.slice(1, 4).join(' ').trim().substring(0, 500);
}

function extractConnections(text: string): number {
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
        return Math.floor(parseFloat(num.replace('k', '')) * 1000);
      }
      return parseInt(num);
    }
  }

  return 0;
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

  // Count recommendation keywords
  const recommendationKeywords = /\b(recommendation|recommended|endorsement|endorsed)\b/gi;
  const matches = text.match(recommendationKeywords);
  return matches ? Math.min(matches.length, 50) : 0;
}

function extractSkillsAndEndorsements(text: string): { skills: string[]; endorsements: Record<string, number> } {
  const knownSkills = [
    "javascript", "python", "java", "react", "node.js", "aws", "docker", "kubernetes",
    "sql", "mongodb", "postgresql", "machine learning", "data science", "leadership",
    "project management", "agile", "scrum", "devops", "ci/cd", "git", "linux",
    "typescript", "angular", "vue.js", "django", "flask", "ruby", "go", "rust",
    "blockchain", "web3", "artificial intelligence", "deep learning", "nlp",
    "product management", "ux design", "ui design", "figma", "salesforce",
    "html", "css", "tailwind", "mongodb", "redis", "mysql", "firebase"
  ];

  const skills: string[] = [];
  const endorsements: Record<string, number> = {};

  const lowerText = text.toLowerCase();
  
  // Find skills
  for (const skill of knownSkills) {
    if (lowerText.includes(skill)) {
      skills.push(skill);
      
      // Look for endorsement counts
      const endorsementPattern = new RegExp(`${skill}\\s*[:\\-]\\s*(\\d+)`, 'i');
      const match = text.match(endorsementPattern);
      if (match) {
        endorsements[skill] = parseInt(match[1]);
      } else {
        endorsements[skill] = 0;
      }
    }
  }

  return { skills: skills.sort(), endorsements };
}

function extractExperience(lines: string[]): Experience[] {
  const experiences: Experience[] = [];
  let currentExperience: Partial<Experience> = {};
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Look for job title patterns
    const titlePatterns = [
      /\b(senior|junior|lead|principal|staff|intern)\s+(developer|engineer|designer|analyst|manager|consultant)\b/i,
      /\b(developer|engineer|designer|analyst|scientist|consultant|manager|director)\b/i
    ];

    const isTitle = titlePatterns.some(pattern => pattern.test(line));
    
    if (isTitle) {
      // Save previous experience if exists
      if (currentExperience.title) {
        experiences.push(currentExperience as Experience);
      }
      
      // Start new experience
      currentExperience = {
        title: line,
        company: "",
        duration: "",
        description: ""
      };
    } else if (currentExperience.title && !currentExperience.company) {
      // Look for company
      const companyPatterns = [
        /\b(at|@)\s+([^,\n]+)/i,
        /\b(google|amazon|microsoft|apple|facebook|meta|netflix|tesla|uber|airbnb|linkedin|twitter|instagram|spotify|adobe|oracle|salesforce|ibm|intel|nvidia|amd)\b/i
      ];
      
      for (const pattern of companyPatterns) {
        const match = line.match(pattern);
        if (match) {
          currentExperience.company = match[2] || match[1];
          break;
        }
      }
    } else if (currentExperience.company && !currentExperience.duration) {
      // Look for duration
      const durationPattern = /\b((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,]*\d{4})\s*[-–—to]+\s*((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,]*\d{4}|present|current)/i;
      const match = line.match(durationPattern);
      if (match) {
        currentExperience.duration = `${match[1]} - ${match[2]}`;
      }
    }
  }
  
  // Add last experience
  if (currentExperience.title) {
    experiences.push(currentExperience as Experience);
  }
  
  return experiences.slice(0, 5); // Limit to 5 most recent
}

function extractEducation(lines: string[]): Education[] {
  const education: Education[] = [];
  
  const educationPatterns = [
    /\b(bachelor|master|phd|b\.tech|m\.tech|mba|b\.sc|m\.sc|b\.e|m\.e)\s+(?:in\s+)?([^,\n]+)/i,
    /\b(university|college|institute)\s+(?:of\s+)?([^,\n]+)/i
  ];

  for (const line of lines) {
    for (const pattern of educationPatterns) {
      const match = line.match(pattern);
      if (match) {
        education.push({
          school: match[2] || match[1],
          degree: match[1] || "",
          field: "",
          duration: ""
        });
        break;
      }
    }
  }
  
  return education.slice(0, 3); // Limit to 3 most recent
}

function extractProfileUrl(text: string): string {
  const urlPattern = /https:\/\/www\.linkedin\.com\/in\/[\w-]+/i;
  const match = text.match(urlPattern);
  return match ? match[0] : "";
}

/**
 * Calculate LinkedIn Trust Score based on extracted profile data
 */
export function calculateLinkedInTrustScore(profile: LinkedInProfile): number {
  let score = 0;
  
  // Base score for having a profile
  score += 20;
  
  // Name and headline
  if (profile.name && profile.name !== "Unknown") score += 10;
  if (profile.headline) score += 10;
  
  // Profile completeness
  if (profile.location) score += 5;
  if (profile.summary && profile.summary.length > 100) score += 10;
  
  // Network strength
  if (profile.connections >= 10000) score += 20;
  else if (profile.connections >= 5000) score += 15;
  else if (profile.connections >= 1000) score += 10;
  else if (profile.connections >= 500) score += 5;
  
  // Recommendations
  if (profile.recommendations >= 20) score += 15;
  else if (profile.recommendations >= 10) score += 10;
  else if (profile.recommendations >= 5) score += 5;
  
  // Skills
  if (profile.skills.length >= 20) score += 10;
  else if (profile.skills.length >= 10) score += 8;
  else if (profile.skills.length >= 5) score += 5;
  
  // Experience
  if (profile.experience.length >= 3) score += 10;
  else if (profile.experience.length >= 1) score += 5;
  
  // Education
  if (profile.education.length >= 1) score += 5;
  
  // Endorsements
  const totalEndorsements = Object.values(profile.endorsements).reduce((sum, count) => sum + count, 0);
  if (totalEndorsements >= 100) score += 10;
  else if (totalEndorsements >= 50) score += 5;
  
  return Math.min(score, 100);
}

/**
 * Generate LinkedIn analysis suggestions
 */
export function generateLinkedInSuggestions(profile: LinkedInProfile): string[] {
  const suggestions: string[] = [];
  
  if (!profile.headline) {
    suggestions.push("Add a compelling headline under your name");
  }
  
  if (!profile.summary || profile.summary.length < 100) {
    suggestions.push("Write a detailed summary about your expertise and goals");
  }
  
  if (!profile.location) {
    suggestions.push("Add your location to help with local opportunities");
  }
  
  if (profile.connections < 500) {
    suggestions.push("Build your network - aim for 500+ connections");
  }
  
  if (profile.recommendations < 5) {
    suggestions.push("Request recommendations from colleagues and managers");
  }
  
  if (profile.skills.length < 10) {
    suggestions.push("Add more relevant skills to your profile");
  }
  
  if (profile.experience.length < 2) {
    suggestions.push("Detail your work experience with achievements");
  }
  
  return suggestions;
}
