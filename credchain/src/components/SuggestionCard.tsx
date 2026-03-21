'use client';

import { motion } from 'framer-motion';
import { TrendingUp, AlertTriangle, Lightbulb } from 'lucide-react';

interface SuggestionCardProps {
  area: string;        // "Open Source Contributions"
  tip: string;         // "Submit PRs to 3-5 open source projects..."
  impact: "high" | "medium" | "low";
  scoreBoost: string;  // "+8 points"
}

export default function SuggestionCard({
  area,
  tip,
  impact,
  scoreBoost
}: SuggestionCardProps) {
  const getImpactStyles = (imp: string) => {
    switch (imp) {
      case 'high':
        return {
          border: 'border-l- emerald-500',
          badge: 'bg-emerald-100 text-emerald-700',
          icon: 'text-emerald-500',
          bg: 'hover:bg-emerald-50/50'
        };
      case 'medium':
        return {
          border: 'border-l-amber-500',
          badge: 'bg-amber-100 text-amber-700',
          icon: 'text-amber-500',
          bg: 'hover:bg-amber-50/50'
        };
      default:
        return {
          border: 'border-l-gray-400',
          badge: 'bg-gray-100 text-gray-600',
          icon: 'text-gray-400',
          bg: 'hover:bg-gray-50/50'
        };
    }
  };

  const styles = getImpactStyles(impact);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      className={`bg-white rounded-2xl border border-gray-100 border-l-4 ${styles.border} p-5 shadow-sm transition-all duration-300 ${styles.bg} group`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className={`mt-1 p-2 rounded-xl bg-gray-50 ${styles.icon} group-hover:scale-110 transition-transform`}>
            {impact === 'high' ? <TrendingUp className="w-5 h-5" /> : 
             impact === 'medium' ? <Lightbulb className="w-5 h-5" /> : 
             <AlertTriangle className="w-5 h-5" />}
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900 mb-1">{area}</h4>
            <p className="text-sm text-gray-600 leading-relaxed mb-3">{tip}</p>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md ${styles.badge}`}>
                {impact} Impact
              </span>
            </div>
          </div>
        </div>
        
        <div className="text-right flex-shrink-0">
          <div className="text-lg font-black text-indigo-600">
            {scoreBoost}
          </div>
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
            Est. Boost
          </div>
        </div>
      </div>
    </motion.div>
  );
}
