'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Github, FileText, Loader2, ArrowLeft, Search,
  CheckCircle2, Sparkles, Upload, File, X, Check
} from 'lucide-react';
import { analyzeGithub, analyzeResume, analyzeWallet, storeAnalysis, type TrustScoreResponse } from '@/lib/api';
import Link from 'next/link';
import toast from 'react-hot-toast';
import PersonaSelector, { PersonaType } from '@/components/PersonaSelector';

const STEPS = [
  { icon: '🔍', label: 'Initializing multi-agent pipeline...' },
  { icon: '🐙', label: 'Fetching GitHub profile and repositories...' },
  { icon: '📄', label: 'Parsing resume content and timeline...' },
  { icon: '🔗', label: 'Resolving ENS and on-chain wallet identity...' },
  { icon: '⚖️', label: 'Cross-referencing GitHub commits with resume...' },
  { icon: '🧠', label: 'Running AI scoring with persona profile...' },
  { icon: '🏆', label: 'Computing final Trust Score...' },
  { icon: '✅', label: 'Analysis complete!' },
];

export default function CombinedSubmitPage() {
  const [username, setUsername] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [persona, setPersona] = useState<PersonaType | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  // PDF upload state
  const [resumeMode, setResumeMode] = useState<'text' | 'pdf'>('pdf');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [extracting, setExtracting] = useState(false);
  const router = useRouter();

  const handlePdfUpload = useCallback(async (file: File) => {
    if (file.type !== 'application/pdf') { toast.error('Please upload a PDF file'); return; }
    if (file.size > 10 * 1024 * 1024) { toast.error('File must be under 10MB'); return; }
    setPdfFile(file);
    setExtracting(true);
    try {
      const fd = new FormData();
      fd.append('pdf', file);
      const res = await fetch('/api/extract-pdf', { method: 'POST', body: fd });
      if (!res.ok) throw new Error('PDF extraction failed');
      const { extractedText } = await res.json();
      setResumeText(extractedText);
      toast.success('PDF extracted successfully!');
    } catch (e) {
      toast.error('Failed to extract PDF text');
      setPdfFile(null);
    } finally {
      setExtracting(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handlePdfUpload(file);
  }, [handlePdfUpload]);

  const wordCount = resumeText.trim().split(/\s+/).filter(Boolean).length;
  const resumeReady = resumeMode === 'pdf' ? !!pdfFile && !extracting && wordCount > 5 : wordCount >= 20;
  const canSubmit = !!persona && !!username.trim() && resumeReady;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!persona) { toast.error('Please select your persona first'); return; }
    if (!username.trim()) { toast.error('GitHub username is required'); return; }
    if (wordCount < 20) { toast.error('Please paste a longer resume (at least 20 words)'); return; }

    setLoading(true);
    setLoadingStep(0);

    // Advance steps while running
    let step = 0;
    const interval = setInterval(() => {
      step = Math.min(step + 1, STEPS.length - 2);
      setLoadingStep(step);
    }, 700);

    try {
      // Run all 3 analyses in parallel
      const [githubRes, resumeRes, walletRes] = await Promise.allSettled([
        analyzeGithub(username.trim().replace(/^@/, ''), persona),
        analyzeResume(resumeText.trim(), persona),
        walletAddress.trim() ? analyzeWallet(walletAddress.trim(), persona) : Promise.resolve(null),
      ]);

      clearInterval(interval);
      setLoadingStep(STEPS.length - 1);

      // Pick the most complete result as the "primary" result
      // Prefer the GitHub result as base, merge breakdown from others
      let primaryResult: TrustScoreResponse | null = null;

      if (githubRes.status === 'fulfilled') primaryResult = githubRes.value;
      else if (resumeRes.status === 'fulfilled') primaryResult = resumeRes.value;

      if (!primaryResult) throw new Error('All analyses failed. Check your inputs.');

      // Merge breakdown data from other successful analyses
      if (resumeRes.status === 'fulfilled' && resumeRes.value?.breakdown?.resume) {
        primaryResult = {
          ...primaryResult,
          breakdown: {
            ...primaryResult.breakdown,
            resume: resumeRes.value.breakdown.resume,
          },
        };
      }

      if (walletRes.status === 'fulfilled' && walletRes.value && walletRes.value?.breakdown?.wallet) {
        primaryResult = {
          ...primaryResult,
          breakdown: {
            ...primaryResult.breakdown,
            wallet: (walletRes.value as TrustScoreResponse).breakdown.wallet,
          },
        };
      }

      // Recalculate composite trust score as weighted average of all signals
      const scores: { score: number; weight: number }[] = [];
      if (primaryResult.breakdown.github) scores.push({ score: primaryResult.breakdown.github.score, weight: 35 });
      if (primaryResult.breakdown.resume) scores.push({ score: primaryResult.breakdown.resume.score, weight: 30 });
      if (primaryResult.breakdown.wallet) scores.push({ score: primaryResult.breakdown.wallet.score, weight: 25 });

      if (scores.length > 0) {
        const totalWeight = scores.reduce((s, x) => s + x.weight, 0);
        const weighted = scores.reduce((s, x) => s + x.score * x.weight, 0) / totalWeight;
        // Completeness bonus: +5 for 2 signals, +10 for 3
        const bonus = scores.length >= 3 ? 10 : scores.length === 2 ? 5 : 0;
        const finalScore = Math.min(100, Math.round(weighted + bonus));
        const tier =
          finalScore >= 85 ? 'Exceptional' :
          finalScore >= 70 ? 'Strong' :
          finalScore >= 50 ? 'Average' : 'Weak';

        primaryResult = { ...primaryResult, trust_score: finalScore, tier };
      }

      storeAnalysis(primaryResult);
      toast.success('Full analysis complete!');
      router.push(`/analysis/${primaryResult.analysis_id}`);
    } catch (err: any) {
      clearInterval(interval);
      toast.error(err.message || 'Analysis failed. Please check your inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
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
            <span className="text-xs font-bold text-indigo-300 mx-1">+</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
            <span className="text-sm font-medium text-indigo-700 ml-1">Complete Analysis</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 tracking-tight">
            Get Your Complete Trust Score
          </h1>
          <p className="text-gray-600 max-w-lg mx-auto">
            Provide all 3 signals — GitHub, Resume, and Web3 Wallet — for the highest possible Trust Score tier and a full holistic evaluation.
          </p>
        </div>

        {/* Form */}
        {!loading ? (
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl shadow-indigo-100/50 border border-indigo-50 p-6 sm:p-10 relative overflow-hidden space-y-7">
            {/* Colour accent bar */}
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-violet-500 via-indigo-500 to-blue-500" />

            {/* Persona Selection */}
            <PersonaSelector selectedPersona={persona} onPersonaSelect={setPersona} />

            {persona && (
              <>
                {/* GitHub */}
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">
                    <div className="flex items-center gap-2">
                      <Github className="w-4 h-4" />
                      GitHub Username <span className="text-red-400">*</span>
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
                      className="w-full pl-10 pr-4 py-3.5 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all bg-gray-50/50"
                    />
                  </div>
                </div>

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-gray-100" />
                  <span className="flex-shrink-0 mx-4 text-gray-300 text-sm font-semibold">AND</span>
                  <div className="flex-grow border-t border-gray-100" />
                </div>

                {/* Resume toggle + input */}
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-blue-600" />
                        Resume / Profile <span className="text-red-400">*</span>
                      </span>
                      {/* Mode Toggle */}
                      <div className="inline-flex rounded-lg bg-gray-100 p-0.5">
                        <button type="button" onClick={() => setResumeMode('pdf')}
                          className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${resumeMode === 'pdf' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500'}`}>
                          Upload PDF
                        </button>
                        <button type="button" onClick={() => setResumeMode('text')}
                          className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${resumeMode === 'text' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500'}`}>
                          Paste Text
                        </button>
                      </div>
                    </div>
                  </label>

                  {resumeMode === 'pdf' ? (
                    <div
                      onDrop={handleDrop}
                      onDragOver={(e) => e.preventDefault()}
                      className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
                        extracting ? 'border-blue-300 bg-blue-50'
                        : pdfFile ? 'border-emerald-300 bg-emerald-50'
                        : 'border-gray-200 hover:border-indigo-300 bg-gray-50/50'
                      }`}
                    >
                      {extracting ? (
                        <div className="space-y-2">
                          <Loader2 className="w-10 h-10 text-blue-500 mx-auto animate-spin" />
                          <p className="text-sm text-blue-600 font-medium">Extracting text from PDF...</p>
                        </div>
                      ) : pdfFile ? (
                        <div className="space-y-2">
                          <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                            <Check className="w-6 h-6 text-emerald-600" />
                          </div>
                          <p className="text-sm font-semibold text-gray-900">{pdfFile.name}</p>
                          <p className="text-xs text-gray-400">{(pdfFile.size / 1024).toFixed(0)} KB — {wordCount} words extracted</p>
                          <button type="button" onClick={() => { setPdfFile(null); setResumeText(''); }}
                            className="inline-flex items-center gap-1 text-xs text-red-500 hover:text-red-700">
                            <X className="w-3 h-3" /> Remove
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <Upload className="w-10 h-10 text-gray-300 mx-auto" />
                          <div>
                            <p className="text-sm font-medium text-gray-700">Drop your resume PDF here</p>
                            <p className="text-xs text-gray-400">or click to browse — max 10MB</p>
                          </div>
                          <input type="file" accept=".pdf" className="hidden" id="combined-pdf"
                            onChange={(e) => { const f = e.target.files?.[0]; if (f) handlePdfUpload(f); }} />
                          <label htmlFor="combined-pdf"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 cursor-pointer transition-colors">
                            <File className="w-4 h-4" /> Choose PDF
                          </label>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="relative">
                      <textarea
                        value={resumeText}
                        onChange={(e) => setResumeText(e.target.value)}
                        placeholder="Paste your full resume or LinkedIn profile text here..."
                        className="w-full px-4 py-3.5 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm h-40 resize-none bg-gray-50/50"
                      />
                      <span className={`absolute bottom-3 right-3 text-xs font-medium px-2 py-0.5 rounded-full ${
                        wordCount < 20 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                      }`}>{wordCount} words</span>
                    </div>
                  )}
                </div>

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-gray-100" />
                  <span className="flex-shrink-0 mx-4 text-gray-300 text-sm font-semibold">AND (optional)</span>
                  <div className="flex-grow border-t border-gray-100" />
                </div>

                {/* Web3 Wallet */}
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">
                    <div className="flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                      Web3 Wallet Address or ENS
                      <span className="text-xs font-normal text-gray-400">(boosts score +10 if provided)</span>
                    </div>
                  </label>
                  <input
                    type="text"
                    value={walletAddress}
                    onChange={(e) => setWalletAddress(e.target.value)}
                    placeholder="0x... or yourname.eth"
                    className="w-full px-4 py-3.5 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all bg-gray-50/50"
                  />
                </div>

                {/* Signal summary badges */}
                <div className="flex flex-wrap gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${username.trim() ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-gray-50 border-gray-200 text-gray-400'}`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    GitHub {username.trim() ? '✓' : '—'}
                  </span>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${resumeReady ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-gray-50 border-gray-200 text-gray-400'}`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Resume {resumeReady ? (pdfFile ? `PDF ✓` : '✓') : resumeMode === 'pdf' ? 'upload PDF' : `(${wordCount}/20 words)`}
                  </span>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${walletAddress.trim() ? 'bg-violet-50 border-violet-200 text-violet-700' : 'bg-gray-50 border-gray-200 text-gray-400'}`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Web3 Wallet {walletAddress.trim() ? '✓' : '(optional)'}
                  </span>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${persona ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-gray-50 border-gray-200 text-gray-400'}`}>
                    <Sparkles className="w-3.5 h-3.5" />
                    Persona: {persona ? (persona === 'student' ? 'Student' : persona === 'industry' ? 'Industry' : 'Mentor') : 'Select above'}
                  </span>
                </div>

                {/* Privacy note */}
                <div className="flex items-start gap-3 bg-indigo-50/60 rounded-xl p-4 border border-indigo-100">
                  <CheckCircle2 className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-indigo-800 leading-relaxed">
                    All inputs are analyzed in real-time by parallel AI agents. Your resume text is never stored permanently. Web3 data is read-only from public blockchain.
                  </p>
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
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-60 pointer-events-none" />
            <div className="relative">
              <div className="w-24 h-24 mx-auto mb-8 rounded-full bg-gradient-to-tr from-violet-600 via-indigo-500 to-blue-500 flex items-center justify-center shadow-lg shadow-indigo-200">
                <Loader2 className="w-10 h-10 text-white animate-spin" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">Analyzing Your Complete Profile</h2>
              <p className="text-sm text-gray-500 mb-1">Running {walletAddress.trim() ? '3' : '2'} agents in parallel...</p>
              <p className="text-sm text-indigo-600 font-semibold animate-pulse h-6">
                {STEPS[loadingStep]?.icon} {STEPS[loadingStep]?.label}
              </p>

              {/* Live progress bar */}
              <div className="w-full bg-gray-100 rounded-full h-2 mt-6 mb-8">
                <div
                  className="bg-gradient-to-r from-violet-500 via-indigo-500 to-blue-500 h-2 rounded-full transition-all duration-700"
                  style={{ width: `${((loadingStep + 1) / STEPS.length) * 100}%` }}
                />
              </div>

              {/* Step list */}
              <div className="space-y-2.5 text-left max-w-md mx-auto">
                {STEPS.map((step, i) => {
                  if (i < Math.max(0, loadingStep - 2) || i > loadingStep + 1) return null;
                  const isPast = i < loadingStep;
                  const isCurrent = i === loadingStep;
                  return (
                    <div
                      key={step.label}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-500 ${
                        isPast
                          ? 'bg-emerald-50/70 border border-emerald-100 opacity-80 scale-[0.98]'
                          : isCurrent
                          ? 'bg-white border-2 border-indigo-500 shadow-md scale-100'
                          : 'bg-gray-50/60 border border-gray-100 opacity-40 scale-[0.98]'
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
                      <span className={`text-xs sm:text-sm font-semibold ${isPast ? 'text-emerald-700' : isCurrent ? 'text-indigo-900' : 'text-gray-400'}`}>
                        {step.icon} {step.label}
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
