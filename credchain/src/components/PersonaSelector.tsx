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
      icon: GraduationCap,
      color: 'blue'
    },
    {
      type: 'industry' as PersonaType,
      title: 'Industry Professional',
      icon: Briefcase,
      color: 'green'
    },
    {
      type: 'mentor' as PersonaType,
      title: 'Mentor/Educator',
      icon: Users,
      color: 'purple'
    }
  ];

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Select Your Profile Type</h3>
        <p className="text-sm text-gray-600">
          We'll tailor the analysis to match your career stage
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {personas.map((persona) => {
          const Icon = persona.icon;
          const isSelected = selectedPersona === persona.type;
          const colorClasses = {
            blue: isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300',
            green: isSelected ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-green-300',
            purple: isSelected ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-purple-300'
          };

          return (
            <button
              key={persona.type}
              onClick={() => onPersonaSelect(persona.type)}
              className={`p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                colorClasses[persona.color as keyof typeof colorClasses]
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  persona.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                  persona.color === 'green' ? 'bg-green-100 text-green-600' :
                  'bg-purple-100 text-purple-600'
                }`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="font-semibold text-gray-900">{persona.title}</h4>
              </div>
            </button>
          );
        })}
      </div>
      
      {selectedPersona && (
        <div className="mt-4 p-3 rounded-lg bg-green-50 border border-green-200">
          <p className="text-sm text-green-700">
            ✓ Analysis optimized for {personas.find(p => p.type === selectedPersona)?.title} profile
          </p>
        </div>
      )}
    </div>
  );
}
