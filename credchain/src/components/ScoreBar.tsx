'use client';

import { useEffect, useState } from 'react';
import { getTierColor, getTier } from '@/lib/api';

interface ScoreBarProps {
  label: string;
  score: number;
  icon?: React.ReactNode;
  animated?: boolean;
}

export default function ScoreBar({ label, score, icon, animated = true }: ScoreBarProps) {
  const [width, setWidth] = useState(animated ? 0 : score);
  const tier = getTier(score);
  const color = getTierColor(tier);

  useEffect(() => {
    if (!animated) return;
    const timer = setTimeout(() => setWidth(score), 200);
    return () => clearTimeout(timer);
  }, [score, animated]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-medium text-gray-700">{label}</span>
        </div>
        <span className="text-sm font-bold" style={{ color }}>
          {score}/100
        </span>
      </div>
      <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000 ease-out"
          style={{
            width: `${width}%`,
            backgroundColor: color,
            boxShadow: `0 0 8px ${color}60`,
          }}
        />
      </div>
    </div>
  );
}
