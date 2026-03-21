'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Github, FileText, Loader2, ArrowLeft, Search, CheckCircle2, AlertCircle } from 'lucide-react';
import { analyzeCombined, storeAnalysis } from '@/lib/api';
import Link from 'next/link';
import toast from 'react-hot-toast';

const loadingMessages = [
  'Initializing multi-agent analysis...',
  'Extracting GitHub profile and repositories...',
  'Parsing resume content and timeline...',
  'Cross-referencing stated experience with commits...',
  'Analyzing coding languages and frameworks...',
  'Checking open source contributions...',
  'Detecting narrative inconsistencies...',
  'Computing multi-signal Trust Score...',
  'Finalizing suggestions...'
];

export default function CombinedSubmitPage() {
  const [username, setUsername] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      toast.error('Please enter a GitHub username');
      return;
    }
    if (!resumeText.trim() || resumeText.trim().split(/\s+/).length < 20) {
      toast.error('Please paste a decent length resume (at least 20 words)');
      return;
    }

    setLoading(true);
    setLoadingStep(0);

    // Cycle through loading messages
    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
    }, 600);

    try {
      const result = await analyzeCombined(username.trim(), resumeText.trim());
      storeAnalysis(result);
      clearInterval(interval);
      toast.success('Combined Analysis complete!');
      router.push(`/analysis/${result.analysis_id}`);
    } catch (err: any) {
      console.error('Analysis error:', err);
      clearInterval(interval);
      toast.error(err.message || 'Failed to analyze profile');
    } finally {
      setLoading(false);
    }
  };

  const wordCount = resumeText.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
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
          <div className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-indigo-200 bg-indigo-50 mb-4">
            <Github className="w-4 h-4 text-gray-900" />
            <span className="text-xs font-bold text-indigo-300 mx-1">+</span>
            <FileText className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-indigo-700 ml-1">Complete Analysis</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 tracking-tight">
            Get Your Complete Trust Score
          </h1>
          <p className="text-gray-600 max-w-lg mx-auto">
            Providing multiple signals gives you the highest possible Trust Score tier. Enter your GitHub profile and paste your resume for a holistic evaluation.
          </p>
        </div>

        {/* Form */}
        {!loading ? (
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl shadow-indigo-100/50 border border-indigo-50 p-6 sm:p-10 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-gray-900 via-indigo-500 to-blue-500" />
            
            <div className="space-y-8">
              {/* GitHub Input */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  <div className="flex items-center gap-2">
                    <Github className="w-4 h-4" />
                    GitHub Username
                  </div>
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <span className="text-gray-400 group-focus-within:text-indigo-500 transition-colors">@</span>
                  </div>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. octocat"
                    className="w-full pl-10 pr-4 py-3.5 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 bg-gray-50/50"
                  />
                </div>
              </div>

              {/* Divider */}
              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-gray-100"></div>
                <span className="flex-shrink-0 mx-4 text-gray-400 text-sm font-medium">AND</span>
                <div className="flex-grow border-t border-gray-100"></div>
              </div>

              {/* Resume Text Input */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-semibold text-gray-800">
                    <div className="flex items-center gap-2">
                       <FileText className="w-4 h-4 text-blue-600" />
                       Resume / LinkedIn Text
                    </div>
                  </label>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${wordCount < 20 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {wordCount} words
                  </span>
                </div>
                <textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your full resume text or LinkedIn profile summary here. The more detailed context provided, the higher the AI can score your alignment..."
                  className="w-full px-4 py-3.5 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm h-56 resize-none bg-gray-50/50"
                />
              </div>

              {/* Security Hint */}
              <div className="flex items-start gap-3 bg-indigo-50/50 rounded-xl p-4 border border-indigo-100">
                 <CheckCircle2 className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
                 <p className="text-xs text-indigo-800 leading-relaxed">
                   Your profile inputs are analyzed in parallel by multiple AI agents in real-time. We never permanently cache or store your resume raw text. 
                 </p>
              </div>

            </div>

            <button
              type="submit"
              disabled={loading || wordCount < 20 || !username.trim()}
              className="w-full mt-8 flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-base font-bold text-white bg-gradient-to-r from-indigo-600 to-indigo-800 hover:from-indigo-700 hover:to-indigo-900 shadow-xl shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:-translate-y-0.5"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing Both Signals...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Analyze Everything
                </>
              )}
            </button>
          </form>
        ) : (
          /* Loading State */
          <div className="bg-white rounded-3xl shadow-xl shadow-indigo-100/50 border border-indigo-50 p-10 text-center relative overflow-hidden">
             {/* Background glow */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-60 pointer-events-none" />
             
            <div className="relative">
              <div className="w-24 h-24 mx-auto mb-8 rounded-full bg-gradient-to-tr from-gray-900 via-indigo-600 to-blue-500 flex items-center justify-center shadow-lg shadow-indigo-200">
                <Loader2 className="w-10 h-10 text-white animate-spin" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Analyzing Complete Profile</h2>
              <p className="text-sm text-indigo-600 font-semibold animate-pulse h-6">
                {loadingMessages[loadingStep]}
              </p>

              {/* Progress Steps */}
              <div className="mt-10 space-y-3 text-left max-w-md mx-auto">
                {loadingMessages.map((msg, i) => {
                  // Only show 4 steps around current step for cleaner UI
                  if (i < Math.max(0, loadingStep - 3) || i > loadingStep + 1) return null;
                  
                  const isPast = i < loadingStep;
                  const isCurrent = i === loadingStep;
                  
                  return (
                    <div
                      key={msg}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-500 ${
                        isPast
                          ? 'bg-emerald-50/50 border border-emerald-100 scale-[0.98] opacity-80'
                          : isCurrent
                          ? 'bg-white border-2 border-indigo-500 shadow-md scale-100'
                          : 'bg-gray-50/50 border border-gray-100 opacity-50 scale-[0.98]'
                      }`}
                    >
                      <div className="flex-shrink-0">
                        {isPast ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        ) : isCurrent ? (
                          <Loader2 className="w-5 h-5 text-indigo-500 animate-spin" />
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-gray-300 ml-1.5" />
                        )}
                      </div>
                      <span
                        className={`text-xs sm:text-sm font-semibold transition-colors duration-300 ${
                          isPast ? 'text-emerald-700' : isCurrent ? 'text-indigo-900' : 'text-gray-400'
                        }`}
                      >
                        {msg}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
