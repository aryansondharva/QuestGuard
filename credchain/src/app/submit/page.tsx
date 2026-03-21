'use client';

import Link from 'next/link';
import { Github, FileText, Award, ArrowRight, Sparkles, Linkedin } from 'lucide-react';
import PersonaSelector, { PersonaType } from '@/components/PersonaSelector';
import { useState } from 'react';

export default function SubmitPage() {
  const [selectedPersona, setSelectedPersona] = useState<PersonaType | null>(null);

  // Helper function to get persona-specific weights
  const getPersonaWeights = () => {
    if (!selectedPersona) return {
      github: '35%',
      resume: '35%', 
      linkedin: '15%',
      certificates: '20%'
    };

    switch (selectedPersona) {
      case 'student':
        return {
          github: '40%',
          resume: '30%',
          linkedin: '15%',
          certificates: '15%'
        };
      case 'industry':
        return {
          github: '25%',
          resume: '40%',
          linkedin: '25%',
          certificates: '10%'
        };
      case 'mentor':
        return {
          github: '30%',
          resume: '35%',
          linkedin: '20%',
          certificates: '15%'
        };
      default:
        return {
          github: '35%',
          resume: '35%',
          linkedin: '15%',
          certificates: '20%'
        };
    }
  };

  const weights = getPersonaWeights();

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-100 mb-4">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            <span className="text-sm font-medium text-indigo-600">AI-Powered Analysis</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
            Get Your Trust Score
          </h1>
          <p className="text-gray-600 max-w-md mx-auto">
            Choose a signal to analyze. Each one contributes to your overall Trust Score. The more you submit, the more accurate your score.
          </p>
        </div>

        {/* Persona Selection */}
        <div className="mb-12">
          <PersonaSelector
            selectedPersona={selectedPersona}
            onPersonaSelect={setSelectedPersona}
          />
        </div>

        {/* Signal Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
          {/* Combined */}
          <Link
            href="/submit/combined"
            className="group bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl shadow-md hover:shadow-xl border border-indigo-100 p-6 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-700 flex items-center justify-center shadow-lg shadow-indigo-200 mb-5 group-hover:scale-110 transition-transform duration-300">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Complete Analysis</h3>
            <p className="text-sm text-gray-700 leading-relaxed mb-4">
              Analyze GitHub + Resume together for the most accurate holistic Trust Score.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-700 bg-white px-3 py-1 rounded-full shadow-sm border border-indigo-100">
                Highest Accuracy
              </span>
              <ArrowRight className="w-5 h-5 text-indigo-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
            </div>
          </Link>

          {/* GitHub */}
          <Link
            href="/submit/github"
            className="group bg-white rounded-2xl shadow-md hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center shadow-lg shadow-gray-300 mb-5 group-hover:scale-110 transition-transform duration-300">
              <Github className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Analyze GitHub</h3>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              We analyze your repos, commits, PRs, stars, and languages to score your developer profile.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-indigo-500 bg-indigo-50 px-3 py-1 rounded-full">
                {selectedPersona ? `${weights.github} weight` : '35% weight'}
              </span>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
            </div>
          </Link>

          {/* Resume */}
          <Link
            href="/submit/resume"
            className="group bg-white rounded-2xl shadow-md hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-blue-200 mb-5 group-hover:scale-110 transition-transform duration-300">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Analyze Resume</h3>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              Paste your resume or LinkedIn text. We check timelines, skills alignment, and consistency.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-blue-500 bg-blue-50 px-3 py-1 rounded-full">
                {selectedPersona ? `${weights.resume} weight` : '35% weight'}
              </span>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
            </div>
          </Link>

          {/* LinkedIn */}
          <Link
            href="/submit/linkedin"
            className="group bg-white rounded-2xl shadow-md hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-200 mb-5 group-hover:scale-110 transition-transform duration-300">
              <Linkedin className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Analyze LinkedIn</h3>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              Paste your LinkedIn profile text. We verify employment history and professional credibility.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-cyan-500 bg-cyan-50 px-3 py-1 rounded-full">
                {selectedPersona ? `${weights.linkedin} weight` : '15% weight'}
              </span>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-cyan-500 group-hover:translate-x-1 transition-all" />
            </div>
          </Link>

          {/* Certificate (Stretch) */}
          <div className="group bg-white rounded-2xl shadow-md border border-gray-100 p-6 opacity-60 pointer-events-none relative overflow-hidden">
            <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold uppercase tracking-wider">
              Coming Soon
            </div>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-200 mb-5">
              <Award className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Verify Certificate</h3>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              Upload a certificate image. We verify the institution and authenticity using OCR.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-purple-500 bg-purple-50 px-3 py-1 rounded-full">
                {selectedPersona ? `${weights.certificates} weight` : '20% weight'}
              </span>
              <ArrowRight className="w-5 h-5 text-gray-300" />
            </div>
          </div>
        </div>

        {/* Info Note */}
        <div className="mt-8 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 rounded-2xl p-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5 text-indigo-500" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-gray-900 mb-1">How Scoring Works</h4>
              <p className="text-sm text-gray-600">
                {selectedPersona ? (
                  `Each signal is scored 0-100. Your ${selectedPersona === 'student' ? 'Student' : selectedPersona === 'industry' ? 'Industry' : 'Mentor'} Trust Score is weighted: GitHub (${weights.github}) + Resume (${weights.resume}) + LinkedIn (${weights.linkedin}) + Certificates (${weights.certificates}). Submit more signals for a higher accuracy score.`
                ) : (
                  'Each signal is scored 0-100. Your Trust Score is a weighted average: GitHub (35%) + Resume (35%) + Certificates (20%) + Completeness bonus (10%). Submit more signals for a higher accuracy score.'
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
