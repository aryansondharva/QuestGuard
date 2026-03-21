'use client';

import Link from 'next/link';
import { Github, FileText, Award, ChevronRight, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

const submitOptions = [
  {
    id: 'github',
    title: 'Analyze GitHub Profile',
    description: 'We analyze your commits, PRs, repos, and contribution patterns to verify your engineering impact.',
    icon: Github,
    href: '/submit/github',
    color: 'indigo',
    gradient: 'from-indigo-500 to-purple-600',
    available: true
  },
  {
    id: 'resume',
    title: 'Analyze Resume',
    description: 'Paste your resume or LinkedIn profile for AI-driven gap analysis and skill-role alignment check.',
    icon: FileText,
    href: '/submit/resume',
    color: 'emerald',
    gradient: 'from-emerald-500 to-teal-500',
    available: true
  },
  {
    id: 'certificate',
    title: 'Verify Certificate',
    description: 'Upload your professional certifications for OCR-based institution and validity matching.',
    icon: Award,
    href: '#',
    color: 'amber',
    gradient: 'from-amber-400 to-orange-500',
    available: false,
    tag: 'Coming Soon'
  }
];

export default function SubmitHub() {
  return (
    <div className="min-h-screen py-16 sm:py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 mb-4">
            Get Your <span className="text-indigo-600">Trust Score</span>
          </h1>
          <p className="text-gray-600 text-lg max-w-xl mx-auto">
            Select a professional signal to analyze. The more signals you provide, the higher your score can become.
          </p>
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-1 gap-6">
          {submitOptions.map((option, index) => (
            <motion.div
              key={option.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link
                href={option.href}
                className={`group relative flex flex-col sm:flex-row items-center gap-6 p-8 rounded-3xl border border-gray-100 bg-white shadow-md hover:shadow-xl transition-all duration-300 ${!option.available ? 'opacity-75 grayscale pointer-events-none' : 'hover:-translate-y-1'}`}
              >
                {/* Icon */}
                <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${option.gradient} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <option.icon className="w-10 h-10" />
                </div>

                {/* Content */}
                <div className="flex-1 text-center sm:text-left">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                    <h3 className="text-xl font-bold text-gray-900 lowercase md:uppercase lg:uppercase">
                      {option.title}
                    </h3>
                    {option.tag && (
                      <span className="inline-flex self-center sm:self-auto px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-gray-100 text-gray-500 border border-gray-200">
                        {option.tag}
                      </span>
                    )}
                  </div>
                  <p className="text-gray-600 leading-relaxed mb-1">
                    {option.description}
                  </p>
                </div>

                {/* Arrow */}
                {option.available && (
                  <div className="hidden sm:flex w-12 h-12 rounded-full bg-gray-50 items-center justify-center text-gray-400 group-hover:bg-indigo-50 group-hover:text-indigo-500 transition-colors">
                    <ChevronRight className="w-6 h-6" />
                  </div>
                )}
                
                {!option.available && (
                   <Lock className="absolute top-6 right-6 w-5 h-5 text-gray-400" />
                )}
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Info Footer */}
        <div className="mt-12 p-6 rounded-2xl bg-indigo-50/50 border border-indigo-100 flex items-start gap-4">
           <div className="p-2 rounded-lg bg-indigo-100 text-indigo-600">
             <Award className="w-5 h-5" />
           </div>
           <div>
             <h4 className="text-sm font-bold text-indigo-900 mb-1">Trust Score Algorithm</h4>
             <p className="text-sm text-indigo-700 leading-relaxed">
               QuestGuard uses weighted analysis: GitHub (35%) + Resume (35%) + Certificates (20%) + Completeness (10%). All scores are tamper-proof on the Polygon blockchain.
             </p>
           </div>
        </div>
      </div>
    </div>
  );
}
