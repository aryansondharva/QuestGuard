'use client';

import Link from 'next/link';
import { Github, FileText, Award, ArrowRight, Sparkles, Linkedin, Brain } from 'lucide-react';

export default function SubmitPage() {
  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-100 mb-4">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            <span className="text-sm font-medium text-indigo-600">Career Platform Tools</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
            Choose Your Flow
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            The main MVP is now the career matching flow. The older trust-score tools still exist, but they are no longer the center of the product.
          </p>
        </div>

        {/* Signal Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
          <Link
            href="/career-lab"
            className="group bg-gradient-to-br from-emerald-50 to-cyan-50 rounded-2xl shadow-md hover:shadow-xl border border-emerald-100 p-6 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-600 to-cyan-700 flex items-center justify-center shadow-lg shadow-emerald-200 mb-5 group-hover:scale-110 transition-transform duration-300">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Career Match Lab</h3>
            <p className="text-sm text-gray-700 leading-relaxed mb-4">
              Extract candidate intent, understand job reality, see fit reasoning, risk alerts, honest advice, and a realistic weekly role simulation.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-700 bg-white px-3 py-1 rounded-full shadow-sm border border-emerald-100">
                Primary MVP
              </span>
              <ArrowRight className="w-5 h-5 text-emerald-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
            </div>
          </Link>

          {/* Combined */}
          <Link
            href="/submit/combined"
            className="group bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl shadow-md hover:shadow-xl border border-indigo-100 p-6 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-700 flex items-center justify-center shadow-lg shadow-indigo-200 mb-5 group-hover:scale-110 transition-transform duration-300">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Legacy Trust Analysis</h3>
            <p className="text-sm text-gray-700 leading-relaxed mb-4">
              The older GitHub + resume trust-score workflow. Keep this around for comparison, not as the main product story.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-700 bg-white px-3 py-1 rounded-full shadow-sm border border-indigo-100">
                Legacy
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
              Legacy GitHub scoring utility from the earlier version of the product.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-indigo-500 bg-indigo-50 px-3 py-1 rounded-full">
                Legacy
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
              Legacy resume scoring utility from the earlier trust-score framing.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-blue-500 bg-blue-50 px-3 py-1 rounded-full">
                Legacy
              </span>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
            </div>
          </Link>

          {/* LinkedIn (Stretch) */}
          <div className="group bg-white rounded-2xl shadow-md border border-gray-100 p-6 opacity-60 pointer-events-none relative overflow-hidden">
            <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-cyan-100 text-cyan-700 text-[10px] font-bold uppercase tracking-wider">
              Coming Soon
            </div>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-200 mb-5">
              <Linkedin className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Connect LinkedIn</h3>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              Optional future enrichment input, not part of the core MVP path.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-cyan-500 bg-cyan-50 px-3 py-1 rounded-full">
                Optional
              </span>
              <ArrowRight className="w-5 h-5 text-gray-300" />
            </div>
          </div>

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
              Optional verification utility from the previous product direction.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-purple-500 bg-purple-50 px-3 py-1 rounded-full">
                Optional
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
              <h4 className="text-sm font-bold text-gray-900 mb-1">What To Use Now</h4>
              <p className="text-sm text-gray-600">
                If you want to test the current idea of the company, start with Career Match Lab. That is where candidate intent, job reality, fit score, risks, and role simulation come together.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
