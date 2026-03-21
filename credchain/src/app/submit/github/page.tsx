'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Github, ArrowRight, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';
import { analyzeGithub } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export default function GithubSubmit() {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const router = useRouter();

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username) {
      toast.error('Please enter a GitHub username');
      return;
    }

    setLoading(true);
    setStatus('Connecting to GitHub API...');
    
    try {
      // Simulate real-time progress steps for better UX
      setTimeout(() => setStatus('Fetching repositories and commits...'), 800);
      setTimeout(() => setStatus('Analyzing contribution patterns...'), 1600);
      setTimeout(() => setStatus('Calculating Trust Score metrics...'), 2400);

      const result = await analyzeGithub(username);
      
      toast.success('Analysis complete!');
      router.push(`/analysis/${result.analysis_id}`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to analyze profile. Please try again.');
      setLoading(false);
    }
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
          className="bg-white rounded-3xl shadow-xl shadow-indigo-100/50 border border-gray-100 p-8"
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
                  value={username}
                  onChange={(e) => setUsername(e.target.value.trim())}
                  placeholder="username"
                  className="w-full pl-28 pr-4 py-4 rounded-2xl border-2 border-gray-50 bg-gray-50/50 text-gray-900 placeholder-gray-400 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
                  disabled={loading}
                  autoFocus
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !username}
              className="w-full group relative flex items-center justify-center gap-3 px-8 py-5 rounded-2xl text-lg font-bold text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-xl shadow-indigo-200 hover:shadow-indigo-300 disabled:opacity-50 disabled:grayscale transition-all duration-300 active:scale-95"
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
                <div className="flex items-center gap-3 text-indigo-600 mb-4 animate-pulse">
                  <Sparkles className="w-5 h-5" />
                  <span className="text-sm font-bold tracking-wide uppercase">{status}</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                   <motion.div 
                     className="h-full bg-gradient-to-r from-indigo-500 to-purple-600"
                     initial={{ width: "10%" }}
                     animate={{ width: "95%" }}
                     transition={{ duration: 3, ease: "linear" }}
                   />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Info Card */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
           {[
             'AST Parsing for code quality',
             'Commit consistency check',
             'PR & contribution analysis',
             'Language diversity score'
           ].map((item) => (
             <div key={item} className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white border border-gray-100 shadow-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-medium text-gray-600">{item}</span>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
}
