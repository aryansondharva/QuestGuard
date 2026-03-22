import { NextRequest, NextResponse } from 'next/server';

export type PersonaType = 'student' | 'industry' | 'mentor';

interface PersonaWeights {
  github: number;
  resume: number;
  linkedin: number;
  certificates: number;
}

interface PersonaCriteria {
  weights: PersonaWeights;
  focusAreas: string[];
  scoringFactors: {
    positive: string[];
    negative: string[];
  };
  expectations: {
    minimum: string[];
    ideal: string[];
  };
  scoreAdjustments: {
    bonuses: Record<string, number>;
    penalties: Record<string, number>;
  };
}

const personaConfig: Record<PersonaType, PersonaCriteria> = {
  student: {
    weights: {
      github: 0.55,    // Very high weight for projects/coding
      resume: 0.3,     // Moderate weight for limited experience
      linkedin: 0.05,  // Almost no weight - PR not important for students
      certificates: 0.1 // Less important than actual projects
    },
    focusAreas: [
      'Learning potential',
      'Project diversity',
      'Skill growth trajectory',
      'Practical coding skills',
      'Problem solving ability',
      'Self-learning initiatives',
      'Project completion'
    ],
    scoringFactors: {
      positive: [
        'Multiple programming languages',
        'Active GitHub contributions',
        'Personal projects',
        'Self-taught skills',
        'Project completion',
        'Problem solving',
        'Learning initiatives',
        'Coding consistency',
        'Open source contributions',
        'Hackathon participation'
      ],
      negative: [
        'No practical coding',
        'No projects built',
        'Only tutorials without practice',
        'No learning evidence',
        'Copy-paste coding',
        'Incomplete projects',
        'No GitHub presence'
      ]
    },
    expectations: {
      minimum: [
        '1-2 programming languages',
        'Basic GitHub with 1-2 projects',
        'Some self-learning evidence',
        'Problem solving attempts'
      ],
      ideal: [
        '3+ programming languages',
        'Active GitHub with 5+ projects',
        'Consistent coding practice',
        'Self-directed learning',
        'Project completion track record',
        'Problem solving portfolio'
      ]
    },
    scoreAdjustments: {
      bonuses: {
        'self_taught': 20,
        'project_completion': 15,
        'multiple_languages': 12,
        'consistent_coding': 10,
        'problem_solving': 15,
        'learning_initiative': 10,
        'github_activity': 8
      },
      penalties: {
        'no_github': -25,
        'no_projects': -20,
        'only_tutorials': -15,
        'incomplete_projects': -10,
        'no_practice': -20
      }
    }
  },
  industry: {
    weights: {
      github: 0.2,    // Lower weight for established professionals
      resume: 0.5,    // High weight for professional experience
      linkedin: 0.2,  // Important for professional validation
      certificates: 0.1 // Less critical for experienced pros
    },
    focusAreas: [
      'Professional experience',
      'Industry expertise',
      'Leadership skills',
      'Business impact',
      'Professional network',
      'Career progression',
      'Team leadership'
    ],
    scoringFactors: {
      positive: [
        '5+ years experience',
        'Career progression',
        'Team leadership',
        'Industry recognition',
        'Professional certifications',
        'Client testimonials',
        'Business impact metrics',
        'Management experience',
        'Speaking engagements'
      ],
      negative: [
        'Frequent job changes',
        'No career progression',
        'Limited industry experience',
        'No leadership roles',
        'Gap in employment',
        'No business impact',
        'Stagnant career'
      ]
    },
    expectations: {
      minimum: [
        '3+ years professional experience',
        'Career progression',
        'Professional network',
        'Industry expertise'
      ],
      ideal: [
        '5+ years experience',
        'Leadership roles',
        'Industry recognition',
        'Business impact',
        'Professional certifications',
        'Speaking/mentoring activities'
      ]
    },
    scoreAdjustments: {
      bonuses: {
        'leadership_role': 15,
        'career_progression': 10,
        'industry_expertise': 12,
        'business_impact': 15,
        'professional_certifications': 8,
        'management_experience': 10
      },
      penalties: {
        'job_hopping': -15,
        'no_progression': -20,
        'employment_gaps': -12,
        'no_leadership': -10
      }
    }
  },
  mentor: {
    weights: {
      github: 0.35,    // Important for technical credibility
      resume: 0.3,     // Experience and expertise
      linkedin: 0.15,  // Professional network important
      certificates: 0.2 // Teaching credentials valuable
    },
    focusAreas: [
      'Teaching experience',
      'Industry expertise',
      'Communication skills',
      'Mentorship track record',
      'Knowledge sharing',
      'Community contributions',
      'Technical writing',
      'Workshop leadership'
    ],
    scoringFactors: {
      positive: [
        'Teaching experience',
        'Published content',
        'Speaking engagements',
        'Mentorship programs',
        'Community contributions',
        'Technical writing',
        'Workshop leadership',
        'Open source maintenance',
        'Conference presentations'
      ],
      negative: [
        'No teaching experience',
        'Limited knowledge sharing',
        'No community involvement',
        'Poor communication skills',
        'No mentorship history',
        'No published content',
        'No speaking experience'
      ]
    },
    expectations: {
      minimum: [
        '5+ years industry experience',
        'Some teaching/mentoring',
        'Technical expertise',
        'Community involvement'
      ],
      ideal: [
        '10+ years experience',
        'Regular teaching/mentoring',
        'Published content',
        'Speaking engagements',
        'Community leadership',
        'Workshop facilitation'
      ]
    },
    scoreAdjustments: {
      bonuses: {
        'teaching_experience': 20,
        'published_content': 15,
        'speaking_engagements': 12,
        'mentorship_programs': 15,
        'community_leadership': 10,
        'technical_writing': 8,
        'workshop_facilitation': 10
      },
      penalties: {
        'no_teaching': -25,
        'no_knowledge_sharing': -20,
        'no_community_involvement': -15,
        'no_published_content': -10
      }
    }
  }
};

export function getPersonaConfig(persona: PersonaType): PersonaCriteria {
  return personaConfig[persona] || personaConfig.student;
}

export function calculatePersonaScore(
  baseScore: number,
  persona: PersonaType,
  analysisData: any
): { score: number; breakdown: Record<string, number>; insights: string[]; recommendations: string[] } {
  const config = getPersonaConfig(persona);
  const breakdown: Record<string, number> = {};
  const insights: string[] = [];
  const recommendations: string[] = [];

  // Calculate weighted scores for each component
  Object.entries(config.weights).forEach(([component, weight]) => {
    const componentScore = analysisData[component] || 0;
    breakdown[component] = componentScore * weight;
  });

  // Generate persona-specific insights
  config.scoringFactors.positive.forEach(factor => {
    if (analysisData.positiveFactors?.includes(factor)) {
      insights.push(`✓ Strong ${factor} - excellent for ${persona} profile`);
    }
  });

  config.scoringFactors.negative.forEach((factor: string) => {
    if (analysisData.negativeFactors?.includes(factor)) {
      insights.push(`⚠ Consider improving ${factor} for ${persona} success`);
      
      // Add persona-specific recommendations
      if (persona === 'student') {
        if (factor.includes('no projects')) {
          recommendations.push('Start building personal projects on GitHub to showcase your skills');
        } else if (factor.includes('no internships')) {
          recommendations.push('Apply for internships or contribute to open source projects');
        }
      } else if (persona === 'industry') {
        if (factor.includes('no progression')) {
          recommendations.push('Seek leadership roles or additional responsibilities');
        } else if (factor.includes('no business impact')) {
          recommendations.push('Quantify your business impact and achievements');
        }
      } else if (persona === 'mentor') {
        if (factor.includes('no teaching')) {
          recommendations.push('Start mentoring junior developers or teaching workshops');
        } else if (factor.includes('no knowledge sharing')) {
          recommendations.push('Write technical articles or speak at meetups');
        }
      }
    }
  });

  // Apply persona-specific score adjustments
  let adjustedScore = baseScore;
  
  // HACKATHON MVP: Apply data-driven adjustments so Personas yield drastically different scores
  const gh = analysisData.github?.metrics;
  const resumeExtracted = analysisData.resume?.extracted;

  if (persona === 'student') {
    adjustedScore += 12; // Base Student curve
    insights.push('+12 points (Student Base Curve applied)');
    if (gh && gh.owned_repos >= 2) { adjustedScore += 15; insights.push('+15 points for exploring multiple repos (Student)'); }
    if (gh && gh.languages?.length > 1) { adjustedScore += 10; insights.push('+10 points for Language Diversity'); }
    if (gh && gh.total_prs_recent < 1) { adjustedScore -= 5; insights.push('-5 points for limited PRs (Forgiving penalty)'); }
  } else if (persona === 'industry') {
    adjustedScore -= 10; // Base Industry rigor penalty
    insights.push('-10 points (High expectations baseline applied)');
    if (gh && gh.total_prs_recent >= 5) { adjustedScore += 15; insights.push('+15 points for High PR Activity'); }
    if (gh && gh.account_age_days > 1000) { adjustedScore += 15; insights.push('+15 points for Account Maturity'); }
    if (gh && gh.total_prs_recent < 2) { adjustedScore -= 25; insights.push('-25 points for low team collaboration / PRs'); }
    if (gh && gh.owned_repos > 10) { adjustedScore += 10; insights.push('+10 points for sustained building'); }
  } else if (persona === 'mentor') {
    adjustedScore += 5; // Base Mentor boost
    insights.push('+5 points (Mentor Base Profile)');
    if (gh && gh.followers >= 5) { adjustedScore += 20; insights.push('+20 points for Community Following'); }
    if (gh && gh.total_stars >= 10) { adjustedScore += 15; insights.push('+15 points for High Impact Repos'); }
    if (gh && gh.has_readme_ratio > 0.6) { adjustedScore += 10; insights.push('+10 points for good documentation'); }
    if (gh && gh.account_age_days < 700) { adjustedScore -= 30; insights.push('-30 points for account being too new'); }
  }

  // Add persona-specific minimum expectations check
  if (persona === 'student') {
    if (!analysisData.features?.includes('basic_github')) {
      recommendations.push('Create a GitHub account and start building projects - PR doesn\'t matter, focus on coding!');
    }
    if (!analysisData.features?.includes('learning_activities')) {
      recommendations.push('Show your learning journey through projects - no professional network needed');
    }
    if (!analysisData.features?.includes('practical_projects')) {
      recommendations.push('Build practical projects - that\'s what matters for students, not PR or connections');
    }
  } else if (persona === 'industry') {
    if (!analysisData.features?.includes('professional_experience')) {
      recommendations.push('Highlight your professional achievements and impact');
    }
    if (!analysisData.features?.includes('career_growth')) {
      recommendations.push('Demonstrate career progression and increased responsibilities');
    }
  } else if (persona === 'mentor') {
    if (!analysisData.features?.includes('knowledge_sharing')) {
      recommendations.push('Start sharing your knowledge through writing or speaking');
    }
    if (!analysisData.features?.includes('community_involvement')) {
      recommendations.push('Get involved in developer communities and mentoring');
    }
  }

  const finalScore = Math.min(100, Math.max(0, adjustedScore));

  return {
    score: finalScore,
    breakdown,
    insights,
    recommendations
  };
}
