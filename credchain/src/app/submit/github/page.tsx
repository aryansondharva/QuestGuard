'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Github, ArrowRight, Loader2, Sparkles, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';
import { analyzeGithub } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

// Rotating loading messages shown during analysis
const LOADING_STEPS = [
  'Connecting to GitHub API...',
  'Fetching repositories and commits...',
  'Analyzing repos...',
  'Scoring activity...',
  'Generating suggestions...',
];

type ErrorType = 'not_found' | 'rate_limited' | 'generic' | null;

export default function GithubSubmit() {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState<ErrorType>(null);
  const router = useRouter();

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) {
      toast.error('Please enter a GitHub username');
      return;
    }

    // Reset error and start loading
    setError(null);
    setLoading(true);
    setStepIndex(0);

    // Rotate through loading messages every ~900ms
    const intervals: ReturnType<typeof setInterval>[] = [];
    LOADING_STEPS.forEach((_, i) => {
      if (i === 0) return;
      intervals.push(
        setTimeout(() => setStepIndex(i), i * 900) as unknown as ReturnType<typeof setInterval>
      );
    });

    try {
      const result = await analyzeGithub(trimmed);
      intervals.forEach(clearTimeout);
      toast.success('Analysis complete!');
      router.push(`/analysis/${result.analysis_id}`);
    } catch (err: unknown) {
      intervals.forEach(clearTimeout);
      setLoading(false);

      // Detect specific error types from the API
      const msg = err instanceof Error ? err.message.toLowerCase() : '';
      if (msg.includes('not found') || msg.includes('404')) {
        setError('not_found');
      } else if (msg.includes('rate limit') || msg.includes('429')) {
        setError('rate_limited');
      } else {
        setError('generic');
        toast.error('Analysis failed. Please try again.');
      }
    }
  };

  const errorConfig: Record<NonNullable<ErrorType>, { icon: React.ReactNode; title: string; body: string; color: string }> = {
    not_found: {
      icon: <XCircle className="w-5 h-5 text-red-500" />,
      title: 'GitHub user not found',
      body: `We couldn't find a public GitHub account for "${username}". Check the username and try again.`,
      color: 'bg-red-50 border-red-200 text-red-800',
    },
    rate_limited: {
      icon: <AlertCircle className="w-5 h-5 text-amber-500" />,
      title: 'Rate limited — try again in a minute',
      body: 'The GitHub API is temporarily limiting requests. Please wait 60 seconds and try again.',
      color: 'bg-amber-50 border-amber-200 text-amber-800',
    },
    generic: {
      icon: <AlertCircle className="w-5 h-5 text-red-500" />,
      title: 'Analysis failed',
      body: 'Something went wrong fetching your GitHub data. Please try again.',
      color: 'bg-red-50 border-red-200 text-red-800',
    },
  };

  return (
    <div className="min-h-screen py-16 sm:py-24">
      <div className="max-w-xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-100 mb-6">
            <Github className="w-4 h-4 text-indigo-500" />
            <span className="text-sm font-medium text-indigo-600">Step 1: Code Verification</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
            Analyze GitHub Profile
          </h1>
          <p className="text-gray-600">
            Verify your engineering impact by analyzing your public contributions.
          </p>
        </div>

        {/* Input Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl shadow-xl shadow-indigo-100/50 border border-gray-100 p-6 sm:p-8"
        >
          <form onSubmit={handleAnalyze} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-3">
                GitHub Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="text-gray-400 font-medium">github.com/</span>
                </div>
                <input
                  type="text"
                  id="github-username-input"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value.trim());
                    if (error) setError(null); // clear error on edit
                  }}
                  placeholder="username"
                  className="w-full pl-28 pr-4 py-4 rounded-2xl border-2 border-gray-50 bg-gray-50/50 text-gray-900 placeholder-gray-400 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
                  disabled={loading}
                  autoFocus
                  autoComplete="off"
                />
              </div>
            </div>

            {/* Error Banner */}
            <AnimatePresence>
              {error && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className={`flex items-start gap-3 p-4 rounded-2xl border ${errorConfig[error].color}`}
                >
                  <div className="flex-shrink-0 mt-0.5">{errorConfig[error].icon}</div>
                  <div>
                    <p className="text-sm font-bold mb-0.5">{errorConfig[error].title}</p>
                    <p className="text-xs leading-relaxed opacity-80">{errorConfig[error].body}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              id="github-analyze-btn"
              disabled={loading || !username.trim()}
              className="w-full group relative flex items-center justify-center gap-3 px-8 py-5 rounded-2xl text-lg font-bold text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-xl shadow-indigo-200 hover:shadow-indigo-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 active:scale-95"
            >
              <AnimatePresence mode="wait">
                {loading ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-3"
                  >
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span>Analyzing Profile...</span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-3"
                  >
                    <span>Analyze Profile</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          </form>

          {/* Progress State */}
          <AnimatePresence>
            {loading && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-8 pt-6 border-t border-gray-100 overflow-hidden"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={stepIndex}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.3 }}
                    className="flex items-center gap-3 text-indigo-600 mb-4"
                  >
                    <Sparkles className="w-5 h-5 animate-pulse flex-shrink-0" />
                    <span className="text-sm font-bold tracking-wide uppercase">
                      {LOADING_STEPS[stepIndex]}
                    </span>
                  </motion.div>
                </AnimatePresence>

                {/* Multi-step dots */}
                <div className="flex items-center gap-2 mb-4">
                  {LOADING_STEPS.map((_, i) => (
                    <div
                      key={i}
                      className={`h-1.5 rounded-full transition-all duration-500 ${
                        i <= stepIndex
                          ? 'bg-indigo-500 flex-1'
                          : 'bg-gray-200 w-4'
                      }`}
                    />
                  ))}
                </div>

                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-600"
                    initial={{ width: '5%' }}
                    animate={{ width: '95%' }}
                    transition={{ duration: 4.5, ease: 'linear' }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Feature Chips */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            'AST Parsing for code quality',
            'Commit consistency check',
            'PR & contribution analysis',
            'Language diversity score',
          ].map((item) => (
            <div
              key={item}
              className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white border border-gray-100 shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span className="text-xs font-medium text-gray-600">{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
