'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Linkedin, Loader2, ArrowLeft, Search, Clock, Target, AlertTriangle, Users, TrendingUp, Award } from 'lucide-react';
import { analyzeResume, storeAnalysis } from '@/lib/api';
import Link from 'next/link';
import toast from 'react-hot-toast';

const loadingMessages = [
  'Parsing LinkedIn profile...',
  'Extracting work experience...',
  'Analyzing skills and endorsements...',
  'Checking employment timeline...',
  'Validating recommendations...',
  'Computing Trust Score...',
];

export default function LinkedInSubmitPage() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      toast.error('Please paste your LinkedIn profile text');
      return;
    }
    if (text.trim().split(/\s+/).length < 20) {
      toast.error('Please provide a more complete LinkedIn profile (at least 20 words)');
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
      toast.success('LinkedIn analysis complete!');
      router.push(`/analysis/${result.analysis_id}`);
    } catch (err) {
      console.error('Analysis error:', err);
      clearInterval(interval);
      toast.error('Failed to analyze LinkedIn profile');
    } finally {
      setLoading(false);
    }
  };

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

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
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-50 border border-cyan-100 mb-4">
            <Linkedin className="w-4 h-4 text-cyan-600" />
            <span className="text-sm font-medium text-cyan-600">LinkedIn Analysis</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Analyze Your LinkedIn Profile
          </h1>
          <p className="text-gray-600">
            Paste your LinkedIn profile text for professional verification analysis
          </p>
        </div>

        {/* Instructions */}
        <div className="bg-cyan-50 rounded-2xl p-6 mb-6 border border-cyan-100">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">How to get your LinkedIn text:</h3>
          <ol className="space-y-2 text-sm text-gray-700">
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-cyan-600 text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5">1</span>
              <span>Go to your LinkedIn profile and click "More" → "Copy profile URL"</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-cyan-600 text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5">2</span>
              <span>Open the URL in a new tab and select all text (Ctrl+A or Cmd+A)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-cyan-600 text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5">3</span>
              <span>Copy and paste the text below for analysis</span>
            </li>
          </ol>
        </div>

        {/* Form */}
        {!loading ? (
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 sm:p-8">
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    LinkedIn Profile Text
                  </label>
                  <span className={`text-xs font-medium ${wordCount < 20 ? 'text-amber-500' : 'text-emerald-500'}`}>
                    {wordCount} words
                  </span>
                </div>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Paste your complete LinkedIn profile text here...

Example:
John Doe
Software Engineer at Tech Company | Full-Stack Development | Cloud Computing

About:
Experienced software engineer with 8+ years in developing scalable web applications. Passionate about clean code and innovative solutions.

Experience:
Senior Software Engineer
Tech Company • Full-time
Jan 2020 - Present · 4 yrs
San Francisco Bay Area

• Led development of microservices architecture serving 1M+ users
• Mentored team of 5 junior developers
• Reduced system latency by 40% through optimization

Skills:
JavaScript, Python, React, Node.js, AWS, Docker, Kubernetes..."
                  className="w-full px-4 py-3.5 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all duration-200 text-sm h-80 resize-none"
                  autoFocus
                />
              </div>

              {/* What we analyze for LinkedIn */}
              <div className="bg-cyan-50 rounded-xl p-4 space-y-3">
                <h4 className="text-sm font-semibold text-gray-700">What we detect in LinkedIn:</h4>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { icon: Users, label: 'Employment Verification' },
                    { icon: Clock, label: 'Timeline Consistency' },
                    { icon: Award, label: 'Skills & Endorsements' },
                    { icon: TrendingUp, label: 'Career Progression' },
                    { icon: Target, label: 'Experience Alignment' },
                    { icon: AlertTriangle, label: 'Profile Red Flags' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-2 text-xs text-gray-600">
                      <item.icon className="w-3.5 h-3.5 text-cyan-500" />
                      {item.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={wordCount < 20}
              className="w-full mt-6 flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-base font-semibold text-white bg-gradient-to-r from-cyan-600 to-blue-700 hover:from-cyan-700 hover:to-blue-800 shadow-lg shadow-cyan-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:-translate-y-0.5"
            >
              <Search className="w-5 h-5" />
              Analyze LinkedIn Profile
            </button>
          </form>
        ) : (
          /* Loading State */
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-cyan-600 flex items-center justify-center">
              <Loader2 className="w-10 h-10 text-white animate-spin" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Analyzing LinkedIn Profile</h2>
            <p className="text-sm text-cyan-600 font-medium animate-pulse">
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
                      ? 'bg-cyan-50 border border-cyan-200'
                      : 'bg-gray-50 border border-gray-100'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                      i < loadingStep
                        ? 'bg-emerald-500'
                        : i === loadingStep
                        ? 'bg-cyan-500'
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
                      i < loadingStep ? 'text-emerald-700' : i === loadingStep ? 'text-cyan-700' : 'text-gray-400'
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
