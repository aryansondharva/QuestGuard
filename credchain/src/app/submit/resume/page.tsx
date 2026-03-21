'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Loader2, ArrowLeft, Search, Clock, Target, AlertTriangle } from 'lucide-react';
import { analyzeResume, storeAnalysis } from '@/lib/api';
import Link from 'next/link';
import toast from 'react-hot-toast';

const loadingMessages = [
  'Parsing resume content...',
  'Extracting employment timeline...',
  'Analyzing skills alignment...',
  'Checking career progression...',
  'Detecting potential flags...',
  'Computing Trust Score...',
];

export default function ResumeSubmitPage() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      toast.error('Please paste your resume or LinkedIn profile text');
      return;
    }
    if (text.trim().split(/\s+/).length < 20) {
      toast.error('Please paste a more complete resume (at least 20 words)');
      return;
    }

    setLoading(true);
    setLoadingStep(0);

    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
    }, 400);

    try {
      const result = await analyzeResume(text.trim());
      storeAnalysis(result);
      clearInterval(interval);
      toast.success('Analysis complete!');
      router.push(`/analysis/${result.analysis_id}`);
    } catch (err) {
      console.error('Analysis error:', err);
      clearInterval(interval);
      toast.error('Failed to analyze resume');
    } finally {
      setLoading(false);
    }
  };

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-xl mx-auto px-4 sm:px-6">
        {/* Back Link */}
        <Link
          href="/submit"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Submit Hub
        </Link>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 mb-4">
            <FileText className="w-4 h-4 text-blue-500" />
            <span className="text-sm font-medium text-blue-600">Resume Analysis</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Analyze Your Resume
          </h1>
          <p className="text-gray-600">
            Paste your resume or LinkedIn profile text for AI-powered analysis
          </p>
        </div>

        {/* Form */}
        {!loading ? (
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 sm:p-8">
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Resume / LinkedIn Text
                  </label>
                  <span className={`text-xs font-medium ${wordCount < 20 ? 'text-amber-500' : 'text-emerald-500'}`}>
                    {wordCount} words
                  </span>
                </div>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Paste your resume text, LinkedIn summary, or professional profile here...

Example:
Software Engineer with 5+ years of experience in full-stack development. Led a team of 4 to build a microservices platform handling 10M+ requests/day. Proficient in TypeScript, Python, and Go..."
                  className="w-full px-4 py-3.5 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm h-64 resize-none"
                  autoFocus
                />
              </div>

              {/* What we analyze */}
              <div className="bg-blue-50 rounded-xl p-4 space-y-3">
                <h4 className="text-sm font-semibold text-gray-700">What we detect:</h4>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { icon: Clock, label: 'Timeline Gaps' },
                    { icon: Target, label: 'Skills Alignment' },
                    { icon: AlertTriangle, label: 'Red Flags' },
                    { icon: Search, label: 'Career Progression' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-2 text-xs text-gray-600">
                      <item.icon className="w-3.5 h-3.5 text-blue-400" />
                      {item.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || wordCount < 20}
              className="w-full mt-6 flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-base font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 shadow-lg shadow-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:-translate-y-0.5"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Analyze Resume
                </>
              )}
            </button>
          </form>
        ) : (
          /* Loading State */
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-blue-600 flex items-center justify-center">
              <Loader2 className="w-10 h-10 text-white animate-spin" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Analyzing Resume</h2>
            <p className="text-sm text-blue-500 font-medium animate-pulse">
              {loadingMessages[loadingStep]}
            </p>

            <div className="mt-8 space-y-3">
              {loadingMessages.map((msg, i) => (
                <div
                  key={msg}
                  className={`flex items-center gap-3 px-4 py-2 rounded-xl transition-all duration-300 ${
                    i < loadingStep
                      ? 'bg-emerald-50 border border-emerald-200'
                      : i === loadingStep
                      ? 'bg-blue-50 border border-blue-200'
                      : 'bg-gray-50 border border-gray-100'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                      i < loadingStep
                        ? 'bg-emerald-500'
                        : i === loadingStep
                        ? 'bg-blue-500'
                        : 'bg-gray-200'
                    }`}
                  >
                    {i < loadingStep ? (
                      <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : i === loadingStep ? (
                      <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                    ) : (
                      <div className="w-2 h-2 rounded-full bg-gray-400" />
                    )}
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      i < loadingStep ? 'text-emerald-700' : i === loadingStep ? 'text-blue-700' : 'text-gray-400'
                    }`}
                  >
                    {msg}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
