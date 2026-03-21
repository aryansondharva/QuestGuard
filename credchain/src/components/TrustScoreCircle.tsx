'use client';

import { motion } from 'framer-motion';

interface TrustScoreCircleProps {
  score: number;      // 0-100
  tier: string;       // "Exceptional" | "Strong" | "Average" | "Weak"
  size?: "sm" | "md" | "lg";
  animated?: boolean;
}

export default function TrustScoreCircle({ 
  score, 
  tier, 
  size = "md", 
  animated = true 
}: TrustScoreCircleProps) {
  const getColor = (s: number) => {
    if (s >= 70) return '#22c55e'; // green
    if (s >= 50) return '#f59e0b'; // amber
    return '#ef4444'; // red
  };

  const getTierColorClass = (t: string) => {
    const tierLower = t.toLowerCase();
    if (tierLower === 'exceptional' || tierLower === 'strong') return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    if (tierLower === 'average') return 'bg-amber-100 text-amber-700 border-amber-200';
    return 'bg-red-100 text-red-700 border-red-200';
  };

  const sizes = {
    sm: { circle: 80, stroke: 6, font: 'text-xl', badge: 'text-[10px]' },
    md: { circle: 160, stroke: 12, font: 'text-4xl', badge: 'text-xs' },
    lg: { circle: 240, stroke: 16, font: 'text-6xl', badge: 'text-sm' },
  };

  const config = sizes[size];
  const radius = (config.circle - config.stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative flex items-center justify-center" style={{ width: config.circle, height: config.circle }}>
        {/* Background Circle */}
        <svg className="transform -rotate-90" width={config.circle} height={config.circle}>
          <circle
            cx={config.circle / 2}
            cy={config.circle / 2}
            r={radius}
            stroke="#f1f5f9"
            strokeWidth={config.stroke}
            fill="transparent"
          />
          {/* Progress Circle */}
          <motion.circle
            cx={config.circle / 2}
            cy={config.circle / 2}
            r={radius}
            stroke={getColor(score)}
            strokeWidth={config.stroke}
            fill="transparent"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: animated ? 1.5 : 0, ease: "easeOut" }}
            strokeLinecap="round"
          />
        </svg>
        
        {/* Score Text */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`${config.font} font-black text-gray-900`}>
            {score}
          </span>
        </div>
      </div>

      {/* Tier Badge */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className={`px-4 py-1.5 rounded-full border text-center font-bold uppercase tracking-wider ${getTierColorClass(tier)} ${config.badge}`}
      >
        {tier}
      </motion.div>
    </div>
  );
}
