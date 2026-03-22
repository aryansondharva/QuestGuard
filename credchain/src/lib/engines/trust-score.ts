/**
 * Trust Score Engine — Aggregates signals into a single score
 *
 * Weights:
 *   GitHub:      35% (if provided)
 *   Resume:      35% (if provided)
 *   Certificate: 20% (if provided)
 *   Completeness: 10% (bonus for providing more signals)
 *
 * If a signal is not provided, its weight redistributes to others.
 */

import type { GitHubAnalysisResult, Suggestion } from "./github-analyzer";
import type { ResumeAnalysisResult } from "./resume-analyzer";
import type { WalletAnalysisResult } from "./wallet-analyzer";

export interface TrustScoreInput {
  github?: GitHubAnalysisResult;
  resume?: ResumeAnalysisResult;
  certificate?: { score: number; suggestions: Suggestion[] };
  wallet?: WalletAnalysisResult;
}

export type Tier = "Exceptional" | "Strong" | "Average" | "Weak";

export interface TrustScoreResult {
  trust_score: number;
  tier: Tier;
  breakdown: {
    github?: {
      score: number;
      activity_score: number;
      contribution_score: number;
      metrics: Record<string, unknown>;
      flags: string[];
      suggestions: Suggestion[];
    };
    resume?: {
      score: number;
      consistency_score: number;
      experience_score: number;
      extracted: Record<string, unknown>;
      flags: string[];
      suggestions: Suggestion[];
    };
    certificate?: {
      score: number;
      suggestions: Suggestion[];
    };
    wallet?: {
      score: number;
      activity_score: number;
      wealth_score: number;
      metrics: Record<string, unknown>;
      flags: string[];
      suggestions: Suggestion[];
    };
  };
  signals_provided: string[];
  top_suggestions: Suggestion[];
}

export function computeTrustScore(input: TrustScoreInput): TrustScoreResult {
  const signals: string[] = [];
  const scores: { weight: number; score: number }[] = [];

  if (input.github && !("error" in input.github)) {
    signals.push("github");
    scores.push({ weight: 35, score: input.github.overall_score });
  }

  if (input.resume) {
    signals.push("resume");
    scores.push({ weight: 35, score: input.resume.overall_score });
  }

  if (input.certificate) {
    signals.push("certificate");
    scores.push({ weight: 20, score: input.certificate.score });
  }

  if (input.wallet && !("error" in input.wallet)) {
    signals.push("wallet");
    scores.push({ weight: 30, score: input.wallet.overall_score });
  }

  // Completeness bonus (0-10)
  let completenessBonus = 0;
  if (signals.length >= 3) completenessBonus = 10;
  else if (signals.length === 2) completenessBonus = 6;
  else if (signals.length === 1) completenessBonus = 2;

  // If no signals, return zero
  if (scores.length === 0) {
    return {
      trust_score: 0,
      tier: "Weak",
      breakdown: {},
      signals_provided: [],
      top_suggestions: [{
        area: "Get Started",
        tip: "Submit at least one signal (GitHub profile, resume, or certificate) to receive your Trust Score.",
        impact: "high",
        score_boost: "+50 points",
      }],
    };
  }

  // Redistribute weights to only the signals provided
  const totalWeight = scores.reduce((sum, s) => sum + s.weight, 0);
  const normalizedScores = scores.map((s) => ({
    ...s,
    normalizedWeight: s.weight / totalWeight,
  }));

  // Weighted average (90%) + completeness bonus (10%)
  const weightedScore = normalizedScores.reduce(
    (sum, s) => sum + s.score * s.normalizedWeight,
    0
  );
  const trustScore = Math.min(Math.round(weightedScore * 0.9 + completenessBonus), 100);
  const tier = getTier(trustScore);

  // Build breakdown
  const breakdown: TrustScoreResult["breakdown"] = {};

  if (input.github && !("error" in input.github)) {
    breakdown.github = {
      score: input.github.overall_score,
      activity_score: input.github.activity_score,
      contribution_score: input.github.contribution_score,
      metrics: input.github.metrics as unknown as Record<string, unknown>,
      flags: input.github.flags,
      suggestions: input.github.suggestions,
    };
  }

  if (input.resume) {
    breakdown.resume = {
      score: input.resume.overall_score,
      consistency_score: input.resume.consistency_score,
      experience_score: input.resume.experience_score,
      extracted: input.resume.extracted as unknown as Record<string, unknown>,
      flags: input.resume.flags,
      suggestions: input.resume.suggestions,
    };
  }

  if (input.certificate) {
    breakdown.certificate = {
      score: input.certificate.score,
      suggestions: input.certificate.suggestions,
    };
  }

  if (input.wallet && !("error" in input.wallet)) {
    breakdown.wallet = {
      score: input.wallet.overall_score,
      activity_score: input.wallet.activity_score,
      wealth_score: input.wallet.wealth_score,
      metrics: input.wallet.metrics as unknown as Record<string, unknown>,
      flags: input.wallet.flags,
      suggestions: input.wallet.suggestions,
    };
  }

  // Aggregate top suggestions from all signals, sorted by impact
  const allSuggestions: Suggestion[] = [];
  if (input.github && !("error" in input.github)) allSuggestions.push(...input.github.suggestions);
  if (input.resume) allSuggestions.push(...input.resume.suggestions);
  if (input.certificate) allSuggestions.push(...input.certificate.suggestions);
  if (input.wallet && !("error" in input.wallet)) allSuggestions.push(...input.wallet.suggestions);

  const impactOrder = { high: 0, medium: 1, low: 2 };
  allSuggestions.sort((a, b) => impactOrder[a.impact] - impactOrder[b.impact]);
  const topSuggestions = allSuggestions.slice(0, 5);

  return {
    trust_score: trustScore,
    tier,
    breakdown,
    signals_provided: signals,
    top_suggestions: topSuggestions,
  };
}

function getTier(score: number): Tier {
  if (score >= 85) return "Exceptional";
  if (score >= 70) return "Strong";
  if (score >= 50) return "Average";
  return "Weak";
}
