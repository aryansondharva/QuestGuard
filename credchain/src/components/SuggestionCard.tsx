'use client';

import { TrendingUp, BookOpen, GitBranch, FileText, Award, Zap } from 'lucide-react';
import type { Suggestion } from '@/lib/api';

interface SuggestionCardProps {
  suggestion: Suggestion;
  index?: number;
}

function getAreaIcon(area: string) {
  const lower = area.toLowerCase();
  if (lower.includes('open source') || lower.includes('github') || lower.includes('contribution')) return GitBranch;
  if (lower.includes('documentation') || lower.includes('readme')) return BookOpen;
  if (lower.includes('resume') || lower.includes('career') || lower.includes('content')) return FileText;
  if (lower.includes('skill') || lower.includes('certification')) return Award;
  if (lower.includes('portfolio') || lower.includes('project')) return Zap;
  return TrendingUp;
}

function getImpactStyle(impact: string) {
  switch (impact) {
    case 'high':
      return {
        bg: 'bg-emerald-50',
        border: 'border-emerald-200',
        badge: 'bg-emerald-100 text-emerald-700',
        icon: 'bg-emerald-100 text-emerald-600',
        boost: 'text-emerald-600',
      };
    case 'medium':
      return {
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        badge: 'bg-amber-100 text-amber-700',
        icon: 'bg-amber-100 text-amber-600',
        boost: 'text-amber-600',
      };
    default:
      return {
        bg: 'bg-gray-50',
        border: 'border-gray-200',
        badge: 'bg-gray-100 text-gray-600',
        icon: 'bg-gray-100 text-gray-500',
        boost: 'text-gray-500',
      };
  }
}

export default function SuggestionCard({ suggestion, index }: SuggestionCardProps) {
  const Icon = getAreaIcon(suggestion.area);
  const style = getImpactStyle(suggestion.impact);

  return (
    <div
      className={`group relative rounded-2xl border ${style.border} ${style.bg} p-5 transition-all duration-300 hover:shadow-md hover:-translate-y-0.5`}
      style={{ animationDelay: index ? `${index * 100}ms` : '0ms' }}
    >
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className={`w-11 h-11 rounded-xl ${style.icon} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="w-5 h-5" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <h4 className="text-sm font-bold text-gray-900">{suggestion.area}</h4>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${style.badge}`}>
              {suggestion.impact}
            </span>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">{suggestion.tip}</p>
        </div>

        {/* Score Boost */}
        <div className="flex-shrink-0 text-right">
          <span className={`text-lg font-extrabold ${style.boost}`}>
            {suggestion.score_boost}
          </span>
        </div>
      </div>
    </div>
  );
}
