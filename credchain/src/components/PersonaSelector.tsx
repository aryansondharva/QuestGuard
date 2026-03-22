'use client';

import { useState } from 'react';
import { GraduationCap, Briefcase, Users } from 'lucide-react';

export type PersonaType = 'student' | 'industry' | 'mentor';

interface PersonaSelectorProps {
  selectedPersona: PersonaType | null;
  onPersonaSelect: (persona: PersonaType) => void;
  className?: string;
}

export default function PersonaSelector({ selectedPersona, onPersonaSelect, className = '' }: PersonaSelectorProps) {
  const personas = [
    {
      type: 'student' as PersonaType,
      title: 'Student',
      description: 'Prioritize GitHub consistency and certifications over deep job history.',
      icon: GraduationCap,
      color: 'blue'
    },
    {
      type: 'industry' as PersonaType,
      title: 'Industry Professional',
      description: 'Ideal if you have 2+ years of work experience and consistent repo activity.',
      icon: Briefcase,
      color: 'indigo'
    },
    {
      type: 'mentor' as PersonaType,
      title: 'Mentor/Educator',
      description: 'Analyze deep on-chain history and open source leadership.',
      icon: Users,
      color: 'purple'
    }
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="text-center group">
        <h3 className="text-xl font-black text-gray-900 mb-2">Select Your Persona</h3>
        <p className="text-sm text-gray-500 max-w-sm mx-auto">
          Choosing a persona adjusts the scoring weights to favor your specific career strengths.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {personas.map((persona) => {
          const Icon = persona.icon;
          const isSelected = selectedPersona === persona.type;
          
          return (
            <button
              key={persona.type}
              onClick={() => onPersonaSelect(persona.type)}
              className={`group relative p-6 rounded-[2rem] border-2 transition-all duration-300 text-left overflow-hidden ${
                isSelected 
                  ? 'border-indigo-600 bg-white shadow-xl shadow-indigo-100/50 -translate-y-1' 
                  : 'border-gray-100 bg-white hover:border-indigo-200 hover:-translate-y-1'
              }`}
            >
              <div className="relative z-10">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110 ${
                  isSelected ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-gray-50 text-gray-400'
                }`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h4 className={`font-bold mb-1 transition-colors ${isSelected ? 'text-gray-900 text-lg' : 'text-gray-600 text-base'}`}>
                  {persona.title}
                </h4>
                <p className={`text-xs leading-relaxed transition-opacity ${isSelected ? 'text-gray-500 opacity-100' : 'text-gray-400 opacity-80'}`}>
                  {persona.description}
                </p>
              </div>
              
              {isSelected && (
                <div className="absolute top-2 right-2">
                   <div className="w-2 h-2 rounded-full bg-indigo-600 animate-ping" />
                </div>
              )}
            </button>
          );
        })}
      </div>
      
      {selectedPersona && (
        <div className="mt-4 p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
          <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0">
             <div className="w-2 h-2 rounded-full bg-white" />
          </div>
          <p className="text-xs font-bold text-indigo-700 uppercase tracking-widest">
            Identity Scanners Optimized for {personas.find(p => p.type === selectedPersona)?.title} Logic
          </p>
        </div>
      )}
    </div>
  );
}
