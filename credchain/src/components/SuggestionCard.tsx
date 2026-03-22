'use client';

import { TrendingUp, BookOpen, GitBranch, FileText, Award, Zap, Wallet, Users, Star, Clock } from 'lucide-react';
import type { Suggestion } from '@/lib/api';

interface SuggestionCardProps {
  suggestion: Suggestion;
  index?: number;
}

function getAreaIcon(area: string) {
  const lower = area.toLowerCase();
  if (lower.includes('open source') || lower.includes('contribution') || lower.includes('pull request') || lower.includes('pr')) return GitBranch;
  if (lower.includes('commit') || lower.includes('consistency') || lower.includes('activity')) return Clock;
  if (lower.includes('timeline') || lower.includes('date') || lower.includes('career')) return FileText;
  if (lower.includes('community') || lower.includes('engage') || lower.includes('social')) return Users;
  if (lower.includes('role') || lower.includes('title') || lower.includes('position')) return Star;
  if (lower.includes('documentation') || lower.includes('readme')) return BookOpen;
  if (lower.includes('skill') || lower.includes('certification') || lower.includes('course')) return Award;
  if (lower.includes('portfolio') || lower.includes('project')) return Zap;
  if (lower.includes('wallet') || lower.includes('web3') || lower.includes('blockchain') || lower.includes('ens')) return Wallet;
  return TrendingUp;
}

const IMPACT_CONFIG = {
  high: {
    bg: 'bg-white',
    border: 'border-l-4 border-l-rose-500 border border-gray-100',
    badge: 'bg-rose-100 text-rose-700',
    badgeLabel: 'High Impact',
    iconBg: 'bg-rose-50',
    iconColor: 'text-rose-500',
    boostBg: 'bg-rose-50',
    boostText: 'text-rose-600',
    boostBorder: 'border-rose-100',
    dot: 'bg-rose-500',
  },
  medium: {
    bg: 'bg-white',
    border: 'border-l-4 border-l-amber-400 border border-gray-100',
    badge: 'bg-amber-100 text-amber-700',
    badgeLabel: 'Medium Impact',
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-500',
    boostBg: 'bg-amber-50',
    boostText: 'text-amber-600',
    boostBorder: 'border-amber-100',
    dot: 'bg-amber-400',
  },
  low: {
    bg: 'bg-white',
    border: 'border-l-4 border-l-blue-400 border border-gray-100',
    badge: 'bg-blue-50 text-blue-600',
    badgeLabel: 'Low Impact',
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-500',
    boostBg: 'bg-blue-50',
    boostText: 'text-blue-600',
    boostBorder: 'border-blue-100',
    dot: 'bg-blue-400',
  },
} as const;

export default function SuggestionCard({ suggestion, index }: SuggestionCardProps) {
  const Icon = getAreaIcon(suggestion.area);
  const cfg = IMPACT_CONFIG[suggestion.impact as keyof typeof IMPACT_CONFIG] ?? IMPACT_CONFIG.low;

  // Parse "score_boost" to extract just the number for the big display, e.g. "+8 points" → "+8"
  const boostNum = suggestion.score_boost?.replace(/\s*points?/i, '') ?? '+?';

  return (
    <div
      className={`group ${cfg.bg} ${cfg.border} rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 overflow-hidden`}
      style={{ animationDelay: index !== undefined ? `${index * 80}ms` : '0ms' }}
    >
      <div className="p-5">
        {/* Top row: icon + title + badge + score */}
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div className={`flex-shrink-0 w-10 h-10 rounded-xl ${cfg.iconBg} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
            <Icon className={`w-5 h-5 ${cfg.iconColor}`} />
          </div>

          {/* Title + badge */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-sm font-bold text-gray-900 leading-snug">{suggestion.area}</h4>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${cfg.badge}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                {suggestion.impact}
              </span>
            </div>
          </div>

          {/* Score boost — big and bold */}
          <div className={`flex-shrink-0 flex flex-col items-center justify-center min-w-[52px] h-12 rounded-xl border ${cfg.boostBorder} ${cfg.boostBg} px-3`}>
            <span className={`text-lg font-extrabold leading-none ${cfg.boostText}`}>
              {boostNum}
            </span>
            <span className={`text-[9px] font-semibold uppercase tracking-wide ${cfg.boostText} opacity-70 mt-0.5`}>
              pts
            </span>
          </div>
        </div>

        {/* Description — full human-readable text */}
        <p className="mt-3 ml-[52px] text-sm text-gray-600 leading-relaxed">
          {suggestion.tip}
        </p>
      </div>
    </div>
  );
}
