'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Github, Loader2, ArrowLeft, Search, GitBranch, Star, GitPullRequest } from 'lucide-react';
import { analyzeGithub, storeAnalysis } from '@/lib/api';
import Link from 'next/link';
import toast from 'react-hot-toast';
import PersonaSelector, { PersonaType } from '@/components/PersonaSelector';

const loadingMessages = [
  'Fetching repository data...',
  'Analyzing commit patterns...',
  'Evaluating contribution quality...',
  'Scoring documentation coverage...',
  'Checking open source activity...',
  'Computing Trust Score...',
];

export default function GitHubSubmitPage() {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [selectedPersona, setSelectedPersona] = useState<PersonaType | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      toast.error('Please enter a GitHub username');
      return;
    }

    setLoading(true);
    setLoadingStep(0);

    // Cycle through loading messages
    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
    }, 500);

    try {
      const result = await analyzeGithub(username.trim(), selectedPersona || undefined);
      storeAnalysis(result);
      clearInterval(interval);
      toast.success('GitHub analysis complete!');
      router.push(`/analysis/${result.analysis_id}`);
    } catch (err) {
      console.error('Analysis error:', err);
      clearInterval(interval);
      toast.error('Failed to analyze GitHub profile');
    } finally {
      setLoading(false);
    }
  };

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
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-900 border border-gray-700 mb-4">
            <Github className="w-4 h-4 text-white" />
            <span className="text-sm font-medium text-gray-200">GitHub Analysis</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Analyze Your GitHub
          </h1>
          <p className="text-gray-600">
            Enter your GitHub username and our AI will score your developer profile
          </p>
        </div>

        {/* Form */}
        {!loading ? (
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 sm:p-8">
            <div className="space-y-6">
              {/* Persona Selection */}
              <PersonaSelector
                selectedPersona={selectedPersona}
                onPersonaSelect={setSelectedPersona}
              />

              {selectedPersona && (
                <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
                  {/* GitHub Username Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  GitHub Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Github className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. octocat"
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 text-base"
                    autoFocus
                  />
                </div>
              </div>

              {/* What we analyze */}
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <h4 className="text-sm font-semibold text-gray-700">What we analyze:</h4>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { icon: GitBranch, label: 'Repositories & Languages' },
                    { icon: Search, label: 'Commit Frequency' },
                    { icon: GitPullRequest, label: 'Pull Requests' },
                    { icon: Star, label: 'Stars & Engagement' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-2 text-xs text-gray-600">
                      <item.icon className="w-3.5 h-3.5 text-indigo-400" />
                      {item.label}
                    </div>
                  ))}
                </div>
              </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-6 flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-base font-semibold text-white bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-900 hover:to-black shadow-lg shadow-gray-300 transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Analyze Profile
                </>
              )}
            </button>
          </form>
        ) : (
          /* Loading State */
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gray-900 flex items-center justify-center">
              <Loader2 className="w-10 h-10 text-white animate-spin" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Analyzing @{username}</h2>
            <p className="text-sm text-indigo-500 font-medium animate-pulse">
              {loadingMessages[loadingStep]}
            </p>

            {/* Progress Indicators */}
            <div className="mt-8 space-y-3">
              {loadingMessages.map((msg, i) => (
                <div
                  key={msg}
                  className={`flex items-center gap-3 px-4 py-2 rounded-xl transition-all duration-300 ${
                    i < loadingStep
                      ? 'bg-emerald-50 border border-emerald-200'
                      : i === loadingStep
                      ? 'bg-indigo-50 border border-indigo-200'
                      : 'bg-gray-50 border border-gray-100'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                      i < loadingStep
                        ? 'bg-emerald-500'
                        : i === loadingStep
                        ? 'bg-indigo-500'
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
                      i < loadingStep ? 'text-emerald-700' : i === loadingStep ? 'text-indigo-700' : 'text-gray-400'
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
