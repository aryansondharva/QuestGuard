'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, ArrowRight, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { analyzeResume } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export default function ResumeSubmit() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const router = useRouter();

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text || text.length < 50) {
      toast.error('Please paste your full resume or profile text (min 50 chars)');
      return;
    }

    setLoading(true);
    setStatus('Initializing NLP pipeline...');
    
    try {
      setTimeout(() => setStatus('Extracting roles and career timeline...'), 1000);
      setTimeout(() => setStatus('Performing skill-role alignment check...'), 2000);
      setTimeout(() => setStatus('Scanning for timeline inconsistencies...'), 3500);

      const result = await analyzeResume(text);
      
      toast.success('Analysis complete!');
      router.push(`/analysis/${result.analysis_id}`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to analyze resume. Please try again.');
      setLoading(false);
    }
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
          className="bg-white rounded-3xl shadow-xl shadow-emerald-100/30 border border-gray-100 p-8"
        >
          <form onSubmit={handleAnalyze} className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-bold text-gray-700">
                  Paste Resume Content
                </label>
                <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 rounded-lg text-amber-600 text-[10px] font-bold uppercase tracking-wider">
                   <AlertCircle className="w-3 h-3" />
                   Private & Secure
                </div>
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your resume text or LinkedIn profile sections here..."
                className="w-full h-64 p-5 rounded-2xl border-2 border-gray-50 bg-gray-50/50 text-gray-900 placeholder-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none resize-none text-sm leading-relaxed"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading || text.length < 50}
              className="w-full group relative flex items-center justify-center gap-3 px-8 py-5 rounded-2xl text-lg font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-xl shadow-emerald-200 hover:shadow-emerald-300 disabled:opacity-50 disabled:grayscale transition-all duration-300 active:scale-95"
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
                <div className="flex items-center gap-3 text-emerald-600 mb-4 animate-pulse">
                  <Sparkles className="w-5 h-5" />
                  <span className="text-sm font-bold tracking-wide uppercase">{status}</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                   <motion.div 
                     className="h-full bg-gradient-to-r from-emerald-500 to-teal-600"
                     initial={{ width: "10%" }}
                     animate={{ width: "95%" }}
                     transition={{ duration: 4.5, ease: "linear" }}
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
