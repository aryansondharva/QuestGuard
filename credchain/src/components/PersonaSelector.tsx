'use client';

import { GraduationCap, Briefcase, Users, CheckCircle2 } from 'lucide-react';

export type PersonaType = 'student' | 'industry' | 'mentor';

interface PersonaSelectorProps {
  selectedPersona: PersonaType | null;
  onPersonaSelect: (persona: PersonaType) => void;
  className?: string;
}

const PERSONAS = [
  {
    type: 'student' as PersonaType,
    title: 'Student',
    subtitle: 'In college / just graduated',
    description: 'GitHub consistency and project depth carry more weight than work history. Certs and open source contributions are a big plus.',
    icon: GraduationCap,
    accent: 'bg-blue-600',
    ring: 'ring-blue-500',
    badge: 'bg-blue-50 text-blue-700 border-blue-100',
    boosts: ['GitHub Activity +35%', 'Certs +15%', 'Resume +25%'],
  },
  {
    type: 'industry' as PersonaType,
    title: 'Industry Professional',
    subtitle: '2+ years of work experience',
    description: 'Resume timeline and skill alignment matter most. Your on-chain and GitHub activity reinforce your seniority claims.',
    icon: Briefcase,
    accent: 'bg-indigo-600',
    ring: 'ring-indigo-500',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    boosts: ['Resume +35%', 'Wallet +30%', 'GitHub +20%'],
  },
  {
    type: 'mentor' as PersonaType,
    title: 'Mentor / Educator',
    subtitle: 'Teaching, leading or advising',
    description: 'Deep on-chain history and open source leadership are the primary signals. Community impact and PR reviews matter.',
    icon: Users,
    accent: 'bg-purple-600',
    ring: 'ring-purple-500',
    badge: 'bg-purple-50 text-purple-700 border-purple-100',
    boosts: ['Wallet +30%', 'GitHub +25%', 'Certs +20%'],
  },
];

export default function PersonaSelector({ selectedPersona, onPersonaSelect, className = '' }: PersonaSelectorProps) {
  const selected = PERSONAS.find(p => p.type === selectedPersona);

  return (
    <div className={`space-y-5 ${className}`}>
      {/* Title */}
      <div className="text-center">
        <h3 className="text-xl font-black text-gray-900 mb-1">Who are you?</h3>
        <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">
          Select your career persona — scoring weights adjust automatically
        </p>
      </div>

      {/* Pill Tab Row */}
      <div className="flex flex-wrap justify-center gap-3">
        {PERSONAS.map((persona) => {
          const Icon = persona.icon;
          const isSelected = selectedPersona === persona.type;
          return (
            <button
              key={persona.type}
              onClick={() => onPersonaSelect(persona.type)}
              className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl border-2 text-sm font-bold transition-all duration-300 ${
                isSelected
                  ? `${persona.accent} border-transparent text-white shadow-xl -translate-y-0.5`
                  : 'bg-white border-gray-100 text-gray-500 hover:border-gray-300 hover:-translate-y-0.5'
              }`}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 ${isSelected ? 'text-white' : 'text-gray-400'}`} />
              <span className="whitespace-nowrap">{persona.title}</span>
              {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-white/80 flex-shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Expanded Detail Card — shows when a persona is selected */}
      {selected && (
        <div className={`rounded-[1.5rem] border p-6 ${selected.badge} border animate-in fade-in slide-in-from-top-2 duration-300`}>
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            {/* Icon */}
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 text-white ${selected.accent} shadow-lg`}>
              <selected.icon className="w-6 h-6" />
            </div>

            {/* Text */}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-black text-gray-900">{selected.title}</h4>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${selected.badge}`}>
                  {selected.subtitle}
                </span>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">{selected.description}</p>

              {/* Weight chips */}
              <div className="flex flex-wrap gap-2">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest self-center">Scoring weights:</span>
                {selected.boosts.map((b) => (
                  <span key={b} className={`px-3 py-1 rounded-full text-[10px] font-black border ${selected.badge}`}>
                    {b}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
