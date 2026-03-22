'use client';

import Link from 'next/link';
import { Github, FileText, Award, ArrowRight, Sparkles, Linkedin, Globe, Users, ShieldCheck } from 'lucide-react';
import PersonaSelector, { PersonaType } from '@/components/PersonaSelector';
import { useState } from 'react';

export default function SubmitPage() {
  const [selectedPersona, setSelectedPersona] = useState<PersonaType | null>(null);

  // Helper function to get persona-specific weights
  const getPersonaWeights = () => {
    if (!selectedPersona) return {
      github: '30%',
      resume: '30%', 
      certificates: '15%',
      wallet: '25%'
    };

    switch (selectedPersona) {
      case 'student':
        return {
          github: '35%',
          resume: '25%',
          certificates: '15%',
          wallet: '25%'
        };
      case 'industry':
        return {
          github: '20%',
          resume: '35%',
          certificates: '15%',
          wallet: '30%'
        };
      case 'mentor':
        return {
          github: '25%',
          resume: '25%',
          certificates: '20%',
          wallet: '30%'
        };
      default:
        return {
          github: '30%',
          resume: '30%',
          certificates: '15%',
          wallet: '25%'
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

        <div className="mb-14">
          <PersonaSelector
            selectedPersona={selectedPersona}
            onPersonaSelect={setSelectedPersona}
          />
        </div>

        {/* 📚 Help & Selection Guide */}
        <div className="mb-10 grid grid-cols-1 md:grid-cols-2 gap-6 bg-white rounded-[2rem] border border-gray-100 p-8 shadow-sm">
           <div>
              <h3 className="text-lg font-black text-gray-900 mb-2 flex items-center gap-2">
                 <FileText className="w-5 h-5 text-indigo-500" />
                 Which signals should I use?
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                 Combined analysis is recommended for the highest Trust Score. However, you can start with a single signal and add more later to "level up" your verified profile.
              </p>
           </div>
           <div className="space-y-3">
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                    <Github className="w-4 h-4" />
                 </div>
                 <p className="text-xs text-gray-600"><strong className="text-gray-900">GitHub:</strong> Best for showing coding consistency and community impact.</p>
              </div>
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                    <FileText className="w-4 h-4" />
                 </div>
                 <p className="text-xs text-gray-600"><strong className="text-gray-900">Resume:</strong> Best for verifying employment history and skill alignment.</p>
              </div>
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center text-purple-600">
                    <Award className="w-4 h-4" />
                 </div>
                 <p className="text-xs text-gray-600"><strong className="text-gray-900">Web3 Wallet:</strong> Best for proving long-term ecosystem participation.</p>
              </div>
           </div>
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

          {/* Web3 Wallet */}
          <Link
            href="/submit/wallet"
            className="group bg-white rounded-2xl shadow-md hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-200 mb-5 group-hover:scale-110 transition-transform duration-300">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Web3 Identity</h3>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              Analyze on-chain reputation through EVM wallet metrics like activity, balance, and ENS.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-violet-500 bg-violet-50 px-3 py-1 rounded-full">
                {selectedPersona ? `${weights.wallet} weight` : '20% weight'}
              </span>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-violet-500 group-hover:translate-x-1 transition-all" />
            </div>
          </Link>

          {/* Coming Soon: World ID */}
          <div className="group bg-white rounded-2xl shadow-md border border-gray-100 p-6 opacity-55 pointer-events-none relative overflow-hidden">
            <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase tracking-wider">
              Coming Soon
            </div>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-200 mb-5">
              <Globe className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">World ID Verification</h3>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              Prove you're a unique human with World ID. Sybil-resistance adds a verified identity boost to your Trust Score.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                +15 pts bonus
              </span>
              <ArrowRight className="w-5 h-5 text-gray-300" />
            </div>
          </div>

          {/* Coming Soon: LinkedIn */}
          <div className="group bg-white rounded-2xl shadow-md border border-gray-100 p-6 opacity-55 pointer-events-none relative overflow-hidden">
            <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold uppercase tracking-wider">
              Coming Soon
            </div>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center shadow-lg shadow-blue-200 mb-5">
              <Linkedin className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">LinkedIn Scraper</h3>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              Paste your LinkedIn URL and we auto-extract your work history, connections, and endorsements for scoring.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-blue-500 bg-blue-50 px-3 py-1 rounded-full">
                Auto-extract
              </span>
              <ArrowRight className="w-5 h-5 text-gray-300" />
            </div>
          </div>

          {/* Coming Soon: Peer Vouch */}
          <div className="group bg-white rounded-2xl shadow-md border border-gray-100 p-6 opacity-55 pointer-events-none relative overflow-hidden">
            <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-[10px] font-bold uppercase tracking-wider">
              Coming Soon
            </div>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center shadow-lg shadow-orange-200 mb-5">
              <Users className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Peer Vouch NFT</h3>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              Get vouched by verified peers. Each on-chain vouch from a trusted developer adds credibility points to your score.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-orange-500 bg-orange-50 px-3 py-1 rounded-full">
                +8 pts per vouch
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
                  `Each signal is scored 0-100. Your ${selectedPersona === 'student' ? 'Student' : selectedPersona === 'industry' ? 'Industry' : 'Mentor'} Trust Score is weighted: GitHub (${weights.github}) + Resume (${weights.resume}) + Wallet (${weights.wallet}) + Certificates (${weights.certificates}). Submit more signals for a higher accuracy score.`
                ) : (
                  'Each signal is scored 0-100. Your Trust Score is a weighted average: GitHub (30%) + Resume (30%) + Wallet (25%) + Certificates (15%) + Completeness bonus (10%). Submit more signals for a higher accuracy score.'
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
