'use client';

import { useEffect, useState } from 'react';
import { getTierColor, getTierGradient, getTierDescription } from '@/lib/api';

interface TrustScoreCircleProps {
  score: number;
  tier: string;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

export default function TrustScoreCircle({
  score,
  tier,
  size = 'lg',
  animated = true,
}: TrustScoreCircleProps) {
  const [animatedScore, setAnimatedScore] = useState(animated ? 0 : score);
  const [mounted, setMounted] = useState(false);

  const dimensions = {
    sm: { width: 120, stroke: 8, fontSize: 28, tierSize: 11, radius: 48 },
    md: { width: 180, stroke: 10, fontSize: 40, tierSize: 14, radius: 72 },
    lg: { width: 260, stroke: 14, fontSize: 56, tierSize: 16, radius: 105 },
  };

  const d = dimensions[size];
  const circumference = 2 * Math.PI * d.radius;
  const progress = (animatedScore / 100) * circumference;
  const color = getTierColor(tier);
  const gradient = getTierGradient(tier);
  const description = getTierDescription(tier);

  useEffect(() => {
    setMounted(true);
    if (!animated) return;

    const duration = 1500;
    const start = performance.now();

    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(eased * score));
      if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [score, animated]);

  if (!mounted) return null;

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Circle */}
      <div className="relative" style={{ width: d.width, height: d.width }}>
        <svg
          width={d.width}
          height={d.width}
          viewBox={`0 0 ${d.width} ${d.width}`}
          className="transform -rotate-90"
        >
          {/* Background circle */}
          <circle
            cx={d.width / 2}
            cy={d.width / 2}
            r={d.radius}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth={d.stroke}
          />
          {/* Progress circle */}
          <circle
            cx={d.width / 2}
            cy={d.width / 2}
            r={d.radius}
            fill="none"
            stroke={color}
            strokeWidth={d.stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            className="transition-all duration-100 ease-linear"
            style={{
              filter: `drop-shadow(0 0 8px ${color}40)`,
            }}
          />
        </svg>

        {/* Score number */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-extrabold text-gray-900 leading-none"
            style={{ fontSize: d.fontSize }}
          >
            {animatedScore}
          </span>
          <span
            className="text-gray-400 font-medium"
            style={{ fontSize: d.tierSize - 2 }}
          >
            / 100
          </span>
        </div>
      </div>

      {/* Tier badge */}
      <div
        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r ${gradient} shadow-md`}
      >
        <span className="text-white font-bold" style={{ fontSize: d.tierSize }}>
          {tier}
        </span>
      </div>

      {/* Description */}
      {size === 'lg' && description && (
        <p className="text-sm text-gray-500 text-center max-w-xs">
          {description}
        </p>
      )}
    </div>
  );
}
