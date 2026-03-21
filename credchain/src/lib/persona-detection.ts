import { PersonaType } from './persona-scoring';

export interface PersonaDetectionResult {
  persona: PersonaType;
  confidence: number;
  indicators: string[];
  reasoning: string;
}

export function detectPersona(analysisData: any): PersonaDetectionResult {
  const indicators: string[] = [];
  let studentScore = 0;
  let industryScore = 0;
  let mentorScore = 0;

  // Analyze GitHub for persona indicators
  if (analysisData.github) {
    const github = analysisData.github;
    
    // Student indicators
    if (github.metrics?.account_age_days && github.metrics.account_age_days < 730) {
      studentScore += 20;
      indicators.push('GitHub account less than 2 years old');
    }
    if (github.metrics?.total_repos && github.metrics.total_repos < 10) {
      studentScore += 15;
      indicators.push('Less than 10 repositories');
    }
    if (github.metrics?.avg_commits_per_week && github.metrics.avg_commits_per_week < 5) {
      studentScore += 10;
      indicators.push('Low commit frequency (student pattern)');
    }
    if (github.languages && github.languages.length >= 3) {
      studentScore += 15;
      indicators.push('Learning multiple languages');
    }
    
    // Industry indicators
    if (github.metrics?.account_age_days && github.metrics.account_age_days >= 1825) {
      industryScore += 20;
      indicators.push('GitHub account 5+ years old');
    }
    if (github.metrics?.total_repos && github.metrics.total_repos >= 50) {
      industryScore += 15;
      indicators.push('Extensive repository portfolio');
    }
    if (github.metrics?.total_stars && github.metrics.total_stars >= 100) {
      industryScore += 15;
      indicators.push('Significant community recognition');
    }
    if (github.flags?.includes('professional_projects')) {
      industryScore += 20;
      indicators.push('Professional project patterns');
    }
    
    // Mentor indicators
    if (github.flags?.includes('documentation_heavy')) {
      mentorScore += 15;
      indicators.push('Extensive documentation');
    }
    if (github.flags?.includes('open_source_maintainer')) {
      mentorScore += 20;
      indicators.push('Open source project maintainer');
    }
    if (github.flags?.includes('community_contributions')) {
      mentorScore += 15;
      indicators.push('Active community contributions');
    }
  }

  // Analyze Resume for persona indicators
  if (analysisData.resume) {
    const resume = analysisData.resume;
    
    // Student indicators
    if (resume.flags?.includes('student_keywords')) {
      studentScore += 25;
      indicators.push('Student-related keywords found');
    }
    if (resume.flags?.includes('limited_experience')) {
      studentScore += 20;
      indicators.push('Limited work experience');
    }
    if (resume.flags?.includes('education_focus')) {
      studentScore += 15;
      indicators.push('Education-focused content');
    }
    if (resume.flags?.includes('project_heavy')) {
      studentScore += 10;
      indicators.push('Project-focused resume');
    }
    
    // Industry indicators
    if (resume.flags?.includes('extensive_experience')) {
      industryScore += 25;
      indicators.push('Extensive professional experience');
    }
    if (resume.flags?.includes('leadership_roles')) {
      industryScore += 20;
      indicators.push('Leadership positions held');
    }
    if (resume.flags?.includes('business_impact')) {
      industryScore += 15;
      indicators.push('Business impact metrics');
    }
    if (resume.flags?.includes('career_progression')) {
      industryScore += 15;
      indicators.push('Clear career progression');
    }
    
    // Mentor indicators
    if (resume.flags?.includes('teaching_experience')) {
      mentorScore += 25;
      indicators.push('Teaching or mentoring experience');
    }
    if (resume.flags?.includes('published_content')) {
      mentorScore += 20;
      indicators.push('Published articles or content');
    }
    if (resume.flags?.includes('speaking_engagements')) {
      mentorScore += 15;
      indicators.push('Speaking or presentation experience');
    }
    if (resume.flags?.includes('senior_level')) {
      mentorScore += 10;
      indicators.push('Senior level experience');
    }
  }

  // Analyze LinkedIn for persona indicators
  if (analysisData.linkedin) {
    const linkedin = analysisData.linkedin;
    
    // Student indicators
    if (linkedin.extracted?.connections_count && linkedin.extracted.connections_count < 500) {
      studentScore += 15;
      indicators.push('Limited LinkedIn connections (< 500)');
    }
    if (linkedin.extracted?.recommendations_count && linkedin.extracted.recommendations_count < 5) {
      studentScore += 10;
      indicators.push('Few LinkedIn recommendations');
    }
    if (linkedin.extracted?.positions_count && linkedin.extracted.positions_count <= 2) {
      studentScore += 15;
      indicators.push('Limited work experience on LinkedIn');
    }
    if (linkedin.extracted?.years_of_experience && linkedin.extracted.years_of_experience < 2) {
      studentScore += 20;
      indicators.push('Less than 2 years of experience');
    }
    
    // Industry indicators
    if (linkedin.extracted?.connections_count && linkedin.extracted.connections_count >= 1000) {
      industryScore += 15;
      indicators.push('Extensive LinkedIn network (1000+ connections)');
    }
    if (linkedin.extracted?.recommendations_count && linkedin.extracted.recommendations_count >= 10) {
      industryScore += 15;
      indicators.push('Strong LinkedIn recommendations (10+)');
    }
    if (linkedin.extracted?.positions_count && linkedin.extracted.positions_count >= 4) {
      industryScore += 10;
      indicators.push('Multiple positions on LinkedIn');
    }
    if (linkedin.extracted?.years_of_experience && linkedin.extracted.years_of_experience >= 5) {
      industryScore += 20;
      indicators.push('5+ years of professional experience');
    }
    if (linkedin.network_score && linkedin.network_score >= 70) {
      industryScore += 10;
      indicators.push('Strong LinkedIn network score');
    }
    
    // Mentor indicators
    if (linkedin.extracted?.recommendations_count && linkedin.extracted.recommendations_count >= 20) {
      mentorScore += 20;
      indicators.push('Extensive LinkedIn recommendations (20+)');
    }
    if (linkedin.extracted?.connections_count && linkedin.extracted.connections_count >= 5000) {
      mentorScore += 15;
      indicators.push('Large professional network (5000+ connections)');
    }
    if (linkedin.credibility_score && linkedin.credibility_score >= 80) {
      mentorScore += 15;
      indicators.push('High LinkedIn credibility score');
    }
    if (linkedin.extracted?.years_of_experience && linkedin.extracted.years_of_experience >= 10) {
      mentorScore += 20;
      indicators.push('10+ years of experience on LinkedIn');
    }
    if (linkedin.flags?.includes('thought_leader')) {
      mentorScore += 10;
      indicators.push('Thought leader patterns on LinkedIn');
    }
  }

  // Determine persona based on scores
  const scores = {
    student: studentScore,
    industry: industryScore,
    mentor: mentorScore
  };

  const maxScore = Math.max(studentScore, industryScore, mentorScore);
  const detectedPersona = Object.keys(scores).find(key => scores[key as PersonaType] === maxScore) as PersonaType;
  const confidence = maxScore / 100;

  // Generate reasoning
  let reasoning = '';
  if (detectedPersona === 'student') {
    reasoning = 'Profile indicates student status based on limited experience, learning-focused activities, and recent account creation.';
  } else if (detectedPersona === 'industry') {
    reasoning = 'Profile indicates established professional based on extensive experience, leadership roles, and business impact.';
  } else {
    reasoning = 'Profile indicates mentor/educator status based on teaching experience, knowledge sharing, and community contributions.';
  }

  return {
    persona: detectedPersona,
    confidence,
    indicators: indicators.slice(0, 5), // Top 5 indicators
    reasoning
  };
}

// Helper function to extract persona indicators from analysis data
export function extractPersonaIndicators(analysisData: any): {
  github: string[];
  resume: string[];
  linkedin: string[];
} {
  const indicators = {
    github: [] as string[],
    resume: [] as string[],
    linkedin: [] as string[]
  };

  // GitHub indicators
  if (analysisData.github) {
    const github = analysisData.github;
    
    if (github.metrics?.account_age_days < 730) {
      indicators.github.push('Recent account creation');
    }
    if (github.metrics?.total_repos < 10) {
      indicators.github.push('Limited repositories');
    }
    if (github.metrics?.total_repos >= 50) {
      indicators.github.push('Extensive repository portfolio');
    }
    if (github.metrics?.total_stars >= 100) {
      indicators.github.push('High star count');
    }
    if (github.metrics?.avg_commits_per_week < 5) {
      indicators.github.push('Low activity pattern');
    }
    if (github.metrics?.avg_commits_per_week >= 10) {
      indicators.github.push('High activity pattern');
    }
  }

  // Resume indicators
  if (analysisData.resume) {
    const resume = analysisData.resume;
    
    if (resume.flags?.includes('limited_experience')) {
      indicators.resume.push('Limited work experience');
    }
    if (resume.flags?.includes('extensive_experience')) {
      indicators.resume.push('Extensive work experience');
    }
    if (resume.flags?.includes('leadership_roles')) {
      indicators.resume.push('Leadership positions');
    }
    if (resume.flags?.includes('teaching_experience')) {
      indicators.resume.push('Teaching experience');
    }
  }

  return indicators;
}
