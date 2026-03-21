'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, ArrowRight, Loader2, Sparkles, AlertCircle, XCircle } from 'lucide-react';
import { analyzeResume } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const MIN_CHARS = 50;

const LOADING_STEPS = [
  'Initializing NLP pipeline...',
  'Extracting roles and career timeline...',
  'Performing skill-role alignment check...',
  'Scanning for timeline inconsistencies...',
];

type ErrorType = 'too_short' | 'failed' | null;

export default function ResumeSubmit() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState<ErrorType>(null);
  const router = useRouter();

  const charCount = text.length;
  const isReady = charCount >= MIN_CHARS;

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();

    if (charCount < MIN_CHARS) {
      setError('too_short');
      toast.error(`Resume text too short — need at least ${MIN_CHARS} characters`);
      return;
    }

    setError(null);
    setLoading(true);
    setStepIndex(0);

    const timers: ReturnType<typeof setTimeout>[] = [];
    LOADING_STEPS.forEach((_, i) => {
      if (i === 0) return;
      timers.push(setTimeout(() => setStepIndex(i), i * 1000));
    });

    try {
      const result = await analyzeResume(text);
      timers.forEach(clearTimeout);
      toast.success('Analysis complete!');
      router.push(`/analysis/${result.analysis_id}`);
    } catch (err) {
      timers.forEach(clearTimeout);
      console.error(err);
      setLoading(false);
      setError('failed');
      toast.error('Analysis failed — please try again.');
    }
  };

  const errorConfig: Record<NonNullable<ErrorType>, { icon: React.ReactNode; title: string; body: string; color: string }> = {
    too_short: {
      icon: <AlertCircle className="w-5 h-5 text-amber-500" />,
      title: 'Resume text too short',
      body: `Please paste at least ${MIN_CHARS} characters. Ideally, include your full experience section for an accurate analysis.`,
      color: 'bg-amber-50 border-amber-200 text-amber-800',
    },
    failed: {
      icon: <XCircle className="w-5 h-5 text-red-500" />,
      title: 'Analysis failed',
      body: 'Something went wrong while processing your resume. Please try again in a moment.',
      color: 'bg-red-50 border-red-200 text-red-800',
    },
  };

  return (
    <div className="min-h-screen py-16 sm:py-24">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-100 mb-6">
            <FileText className="w-4 h-4 text-emerald-500" />
            <span className="text-sm font-medium text-emerald-600">Step 2: Experience Verification</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
            Analyze Resume / LinkedIn
          </h1>
          <p className="text-gray-600">
            Our AI analyzes your career progression to detect gaps and verify skills.
          </p>
        </div>

        {/* Input Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl shadow-xl shadow-emerald-100/30 border border-gray-100 p-6 sm:p-8"
        >
          <form onSubmit={handleAnalyze} className="space-y-5">
            <div>
              {/* Label row */}
              <div className="flex items-center justify-between mb-3">
                <label htmlFor="resume-textarea" className="text-sm font-bold text-gray-700">
                  Paste Resume Content
                </label>
                <div className="flex items-center gap-2">
                  {/* Char count indicator */}
                  <span className={`text-[11px] font-bold tabular-nums ${isReady ? 'text-emerald-600' : 'text-gray-400'}`}>
                    {charCount}/{MIN_CHARS}
                  </span>
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 rounded-lg text-amber-600 text-[10px] font-bold uppercase tracking-wider">
                    <AlertCircle className="w-3 h-3" />
                    Private &amp; Secure
                  </div>
                </div>
              </div>

              <textarea
                id="resume-textarea"
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Paste your resume text or LinkedIn profile sections here..."
                className={`w-full h-64 p-5 rounded-2xl border-2 bg-gray-50/50 text-gray-900 placeholder-gray-400 focus:bg-white focus:ring-4 transition-all outline-none resize-none text-sm leading-relaxed ${
                  error === 'too_short'
                    ? 'border-amber-400 focus:border-amber-500 focus:ring-amber-500/10'
                    : 'border-gray-50 focus:border-emerald-500 focus:ring-emerald-500/10'
                }`}
                disabled={loading}
              />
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
              id="resume-analyze-btn"
              disabled={loading}
              className="w-full group relative flex items-center justify-center gap-3 px-8 py-5 rounded-2xl text-lg font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-xl shadow-emerald-200 hover:shadow-emerald-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 active:scale-95"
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
                    <span>Analyzing...</span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-3"
                  >
                    <span>Analyze Resume</span>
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
                    className="flex items-center gap-3 text-emerald-600 mb-4"
                  >
                    <Sparkles className="w-5 h-5 animate-pulse flex-shrink-0" />
                    <span className="text-sm font-bold tracking-wide uppercase">
                      {LOADING_STEPS[stepIndex]}
                    </span>
                  </motion.div>
                </AnimatePresence>

                {/* Step dots */}
                <div className="flex items-center gap-2 mb-4">
                  {LOADING_STEPS.map((_, i) => (
                    <div
                      key={i}
                      className={`h-1.5 rounded-full transition-all duration-500 ${
                        i <= stepIndex ? 'bg-emerald-500 flex-1' : 'bg-gray-200 w-4'
                      }`}
                    />
                  ))}
                </div>

                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-600"
                    initial={{ width: '10%' }}
                    animate={{ width: '95%' }}
                    transition={{ duration: 4.5, ease: 'linear' }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
