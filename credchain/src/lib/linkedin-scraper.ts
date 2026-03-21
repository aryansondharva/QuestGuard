/**
 * LinkedIn URL Scraper and Analyzer
 * 
 * This module provides utilities to analyze LinkedIn profiles from URLs
 * Note: This is for educational purposes and respects LinkedIn's terms of service
 */

import { extractLinkedInProfile, calculateLinkedInTrustScore, generateLinkedInSuggestions, LinkedInProfile } from './linkedin-extractor';

export interface LinkedInAnalysisResult {
  profile: LinkedInProfile;
  trustScore: number;
  suggestions: string[];
  analysis: {
    networkStrength: 'weak' | 'moderate' | 'strong' | 'excellent';
    profileCompleteness: 'incomplete' | 'basic' | 'good' | 'excellent';
    credibilityLevel: 'low' | 'moderate' | 'high' | 'very_high';
    experienceLevel: 'entry' | 'mid' | 'senior' | 'executive';
  };
}

/**
 * Analyze LinkedIn profile from URL or profile text
 */
export async function analyzeLinkedInFromUrl(urlOrText: string): Promise<LinkedInAnalysisResult> {
  // Extract profile data
  const profile = extractLinkedInProfile(urlOrText);
  
  // Calculate trust score
  const trustScore = calculateLinkedInTrustScore(profile);
  
  // Generate suggestions
  const suggestions = generateLinkedInSuggestions(profile);
  
  // Perform detailed analysis
  const analysis = performDetailedAnalysis(profile);
  
  return {
    profile,
    trustScore,
    suggestions,
    analysis
  };
}

/**
 * Perform detailed analysis of LinkedIn profile
 */
function performDetailedAnalysis(profile: LinkedInProfile): LinkedInAnalysisResult['analysis'] {
  return {
    networkStrength: analyzeNetworkStrength(profile),
    profileCompleteness: analyzeProfileCompleteness(profile),
    credibilityLevel: analyzeCredibilityLevel(profile),
    experienceLevel: analyzeExperienceLevel(profile)
  };
}

function analyzeNetworkStrength(profile: LinkedInProfile): 'weak' | 'moderate' | 'strong' | 'excellent' {
  if (profile.connections >= 10000 && profile.recommendations >= 20) {
    return 'excellent';
  } else if (profile.connections >= 5000 && profile.recommendations >= 10) {
    return 'strong';
  } else if (profile.connections >= 1000 && profile.recommendations >= 5) {
    return 'moderate';
  } else {
    return 'weak';
  }
}

function analyzeProfileCompleteness(profile: LinkedInProfile): 'incomplete' | 'basic' | 'good' | 'excellent' {
  let completenessScore = 0;
  
  if (profile.name && profile.name !== "Unknown") completenessScore += 15;
  if (profile.headline) completenessScore += 20;
  if (profile.summary && profile.summary.length > 100) completenessScore += 20;
  if (profile.location) completenessScore += 10;
  if (profile.experience.length >= 2) completenessScore += 15;
  if (profile.education.length >= 1) completenessScore += 10;
  if (profile.skills.length >= 10) completenessScore += 10;
  
  if (completenessScore >= 80) return 'excellent';
  else if (completenessScore >= 60) return 'good';
  else if (completenessScore >= 40) return 'basic';
  else return 'incomplete';
}

function analyzeCredibilityLevel(profile: LinkedInProfile): 'low' | 'moderate' | 'high' | 'very_high' {
  let credibilityScore = 0;
  
  // Recommendations are key for credibility
  if (profile.recommendations >= 20) credibilityScore += 30;
  else if (profile.recommendations >= 10) credibilityScore += 20;
  else if (profile.recommendations >= 5) credibilityScore += 10;
  
  // Network size
  if (profile.connections >= 5000) credibilityScore += 20;
  else if (profile.connections >= 1000) credibilityScore += 10;
  
  // Experience quality
  if (profile.experience.length >= 3) credibilityScore += 20;
  else if (profile.experience.length >= 1) credibilityScore += 10;
  
  // Skills endorsements
  const totalEndorsements = Object.values(profile.endorsements).reduce((sum, count) => sum + count, 0);
  if (totalEndorsements >= 100) credibilityScore += 20;
  else if (totalEndorsements >= 50) credibilityScore += 10;
  
  // Profile completeness
  if (profile.headline && profile.summary) credibilityScore += 10;
  
  if (credibilityScore >= 80) return 'very_high';
  else if (credibilityScore >= 60) return 'high';
  else if (credibilityScore >= 40) return 'moderate';
  else return 'low';
}

function analyzeExperienceLevel(profile: LinkedInProfile): 'entry' | 'mid' | 'senior' | 'executive' {
  // Count years of experience from duration strings
  let totalYears = 0;
  
  for (const exp of profile.experience) {
    const years = extractYearsFromDuration(exp.duration);
    totalYears += years;
  }
  
  // Analyze job titles
  const hasSeniorTitle = profile.experience.some(exp => 
    /senior|lead|principal|manager|director|vp|head|cto|ceo/i.test(exp.title)
  );
  
  const hasExecutiveTitle = profile.experience.some(exp => 
    /director|vp|head|cto|ceo|coo|president|founder|owner/i.test(exp.title)
  );
  
  if (totalYears >= 10 || hasExecutiveTitle) {
    return 'executive';
  } else if (totalYears >= 5 || hasSeniorTitle) {
    return 'senior';
  } else if (totalYears >= 2) {
    return 'mid';
  } else {
    return 'entry';
  }
}

function extractYearsFromDuration(duration: string): number {
  // Extract years from duration strings like "Jan 2020 - Dec 2022"
  const yearPattern = /\b(19|20)\d{2}\b/g;
  const matches = duration.match(yearPattern);
  
  if (matches && matches.length >= 2) {
    const startYear = parseInt(matches[0]);
    const endYear = matches[1].includes('present') ? new Date().getFullYear() : parseInt(matches[1]);
    return endYear - startYear;
  }
  
  return 0;
}

/**
 * Validate LinkedIn URL format
 */
export function isValidLinkedInUrl(url: string): boolean {
  const linkedinUrlPattern = /^https:\/\/www\.linkedin\.com\/in\/[\w-]+\/?$/i;
  return linkedinUrlPattern.test(url);
}

/**
 * Extract username from LinkedIn URL
 */
export function extractLinkedInUsername(url: string): string {
  const match = url.match(/https:\/\/www\.linkedin\.com\/in\/([\w-]+)/i);
  return match ? match[1] : '';
}

/**
 * Generate LinkedIn profile summary
 */
export function generateProfileSummary(profile: LinkedInProfile): string {
  const lines: string[] = [];
  
  lines.push(`👤 **Name**: ${profile.name}`);
  if (profile.headline) lines.push(`💼 **Headline**: ${profile.headline}`);
  if (profile.location) lines.push(`📍 **Location**: ${profile.location}`);
  
  lines.push(`🔗 **Connections**: ${profile.connections.toLocaleString()}`);
  lines.push(`⭐ **Recommendations**: ${profile.recommendations}`);
  lines.push(`🛠️ **Skills**: ${profile.skills.length} listed`);
  
  if (profile.experience.length > 0) {
    lines.push(`💼 **Experience**: ${profile.experience.length} positions`);
    profile.experience.slice(0, 2).forEach(exp => {
      lines.push(`   • ${exp.title} at ${exp.company}`);
    });
  }
  
  if (profile.education.length > 0) {
    lines.push(`🎓 **Education**: ${profile.education.length} institutions`);
  }
  
  lines.push(`📊 **Trust Score**: ${calculateLinkedInTrustScore(profile)}/100`);
  
  return lines.join('\n');
}

/**
 * Compare two LinkedIn profiles
 */
export function compareLinkedInProfiles(profile1: LinkedInProfile, profile2: LinkedInProfile): {
  winner: 'profile1' | 'profile2' | 'tie';
  score1: number;
  score2: number;
  differences: string[];
} {
  const score1 = calculateLinkedInTrustScore(profile1);
  const score2 = calculateLinkedInTrustScore(profile2);
  
  const differences: string[] = [];
  
  // Compare connections
  if (profile1.connections !== profile2.connections) {
    const winner = profile1.connections > profile2.connections ? profile1.name : profile2.name;
    differences.push(`Connections: ${winner} has more connections`);
  }
  
  // Compare recommendations
  if (profile1.recommendations !== profile2.recommendations) {
    const winner = profile1.recommendations > profile2.recommendations ? profile1.name : profile2.name;
    differences.push(`Recommendations: ${winner} has more recommendations`);
  }
  
  // Compare skills
  if (profile1.skills.length !== profile2.skills.length) {
    const winner = profile1.skills.length > profile2.skills.length ? profile1.name : profile2.name;
    differences.push(`Skills: ${winner} has more skills listed`);
  }
  
  // Compare experience
  if (profile1.experience.length !== profile2.experience.length) {
    const winner = profile1.experience.length > profile2.experience.length ? profile1.name : profile2.name;
    differences.push(`Experience: ${winner} has more positions`);
  }
  
  let winner: 'profile1' | 'profile2' | 'tie';
  if (score1 > score2) winner = 'profile1';
  else if (score2 > score1) winner = 'profile2';
  else winner = 'tie';
  
  return {
    winner,
    score1,
    score2,
    differences
  };
}
