'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, QrCode, Wallet, AlertTriangle, TrendingUp,
  Github, FileText, Loader2, Share2, Sparkles, ChevronRight,
  Download, Trophy
} from 'lucide-react';
import { getAnalysis, type TrustScoreResponse } from '@/lib/api';
import { mintTrustScore } from '@/lib/eas';
import TrustScoreCircle from '@/components/TrustScoreCircle';
import ScoreBar from '@/components/ScoreBar';
import SuggestionCard from '@/components/SuggestionCard';
import QRGenerator from '@/components/QRGenerator';
import PrintCertificate from '@/components/PrintCertificate';
import toast from 'react-hot-toast';
import dynamic from 'next/dynamic';

// Dynamically import confetti (client-only, no SSR)
const ReactConfetti = dynamic(() => import('react-confetti'), { ssr: false });

import Skeleton from '@/components/Skeleton';

export default function AnalysisResultPage() {
  const params = useParams();
  const id = params.id as string;
  const [data, setData] = useState<TrustScoreResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState(false);
  const [isMinting, setIsMinting] = useState(false);
  const [attestationUid, setAttestationUid] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (id) loadAnalysis();
    if (typeof window !== 'undefined') {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
      const handleResize = () =>
        setWindowSize({ width: window.innerWidth, height: window.innerHeight });
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, [id]);

  const loadAnalysis = async () => {
    setLoading(true);
    try {
      const result = await getAnalysis(id);
      setData(result);
      // 🎉 Trigger confetti for Exceptional or strong Strong scores
      if (result.tier === 'Exceptional' || (result.tier === 'Strong' && result.trust_score >= 75)) {
        setTimeout(() => {
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 5500);
        }, 900);
      }
    } catch (err) {
      console.error('Failed to load analysis:', err);
      toast.error('Failed to load analysis');
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: 'QuestGuard Trust Score', url });
    } else {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied!');
    }
  };

  const handleShareTwitter = () => {
    if (!data) return;
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const tierEmoji =
      data.tier === 'Exceptional' ? '🏆' :
      data.tier === 'Strong' ? '💪' :
      data.tier === 'Average' ? '📈' : '🔧';
    const breakdown = [
      data.breakdown.github ? `GitHub ${data.breakdown.github.score}` : null,
      data.breakdown.resume ? `Resume ${data.breakdown.resume.score}` : null,
      data.breakdown.wallet ? `Web3 ${data.breakdown.wallet.score}` : null,
    ].filter(Boolean).join(' | ');
    const tweet =
      `${tierEmoji} I just verified my on-chain identity with @QuestGuard!\n\n` +
      `📊 Trust Score: ${data.trust_score}/100 (${data.tier})\n` +
      (breakdown ? `🔍 ${breakdown}\n\n` : '\n') +
      `🛡️ Attested on Ethereum. Verify me here:\n${url}\n\n#Web3 #QuestGuard #TrustScore #Ethereum`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweet)}`,
      '_blank',
      'width=600,height=400,noopener,noreferrer'
    );
  };

  const handleExportPDF = () => window.print();

  const handleClaimScore = async () => {
    if (!data) return;
    setIsMinting(true);
    try {
      const uid = await mintTrustScore({
        name: 'QuestGuard User',
        trustScore: data.trust_score,
        githubScore: data.breakdown.github?.score || 0,
        resumeScore: data.breakdown.resume?.score || 0,
        certScore: data.breakdown.certificate?.score || 0,
        tier: data.tier,
      });
      setAttestationUid(uid);
      toast.success('Successfully minted Trust Score on Sepolia!');
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 6000);
    } catch (err: any) {
      toast.error(err.message || 'Failed to mint. Make sure MetaMask is on Sepolia.');
    } finally {
      setIsMinting(false);
    }
  };

  /* ─── Loading ─── */
  if (loading) {
    return (
      <div className="min-h-screen py-12 sm:py-20">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <Skeleton className="h-4 w-24 mb-6" /> {/* Back link */}
          
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 sm:p-10 mb-6">
            <div className="flex flex-col items-center">
              <Skeleton className="h-6 w-32 rounded-full mb-6" /> {/* Badge */}
              <Skeleton className="h-48 w-48 rounded-full mb-4" /> {/* Circle */}
              <Skeleton className="h-8 w-40 mb-2" /> {/* Tier text */}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-6">
            <Skeleton className="h-4 w-32 mb-5" />
            <div className="space-y-4">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-6">
            <Skeleton className="h-14 rounded-xl" />
            <Skeleton className="h-14 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  /* ─── Not found ─── */
  if (!data) {
    return (
      <div className="min-h-screen py-12 sm:py-20">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-12">
            <h2 className="text-lg font-bold text-gray-900 mb-2">Analysis Not Found</h2>
            <p className="text-gray-500 mb-6">This analysis may have expired or doesn&apos;t exist.</p>
            <Link
              href="/submit"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-purple-600 shadow-lg"
            >
              Run New Analysis
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const allSuggestions = [
    ...(data.breakdown.github?.suggestions || []),
    ...(data.breakdown.resume?.suggestions || []),
    ...(data.breakdown.wallet?.suggestions || []),
    ...(data.breakdown.certificate?.suggestions || []),
  ].sort((a, b) => ({ high: 0, medium: 1, low: 2 }[a.impact] - { high: 0, medium: 1, low: 2 }[b.impact]));

  const allFlags = [
    ...(data.breakdown.github?.flags || []),
    ...(data.breakdown.resume?.flags || []),
    ...(data.breakdown.wallet?.flags || []),
  ];

  const isExceptional = data.tier === 'Exceptional';

  // 📝 AI Trust Insight Generator
  const getInsight = () => {
    const score = data.trust_score;
    const persona = data.persona_type;
    const topSignal = Object.entries(data.breakdown)
      .filter(([_, val]: any) => val)
      .sort((a: any, b: any) => b[1].score - a[1].score)[0]?.[0] || 'general';

    let title = "High-Potential Contributor";
    let text = "Reliable identity signal detected with promising consistency.";

    if (score >= 85) {
      title = "Elite Identity Score";
      text = "This user demonstrates exceptional on-chain and off-chain professional integrity. Their signals indicate a high level of expertise and sustained ecosystem engagement.";
    } else if (score >= 70) {
      title = "Strong Authenticity";
      text = "A robust trust signal with significant evidence of professional activity. Their profile shows reliable career progression and active development.";
    }

    if (topSignal === 'github') text += " GitHub data shows a particularly strong focus on open source and shipping code regularly.";
    if (topSignal === 'resume') text += " Their professional history shows a clear, consistent career trajectory with zero major flags.";
    if (topSignal === 'wallet') text += " On-chain data confirms they are a genuine, long-term Ethereum participant.";
    if (persona === 'student') text += " As a student, they are showing skills far ahead of their peer group.";

    return { title, text };
  };

  const insight = getInsight();

  return (
    <>
      {/* 🎉 Confetti burst */}
      {showConfetti && (
        <ReactConfetti
          width={windowSize.width}
          height={windowSize.height}
          numberOfPieces={300}
          recycle={false}
          gravity={0.22}
          colors={['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#3b82f6','#fbbf24']}
          style={{ position: 'fixed', top: 0, left: 0, zIndex: 9999, pointerEvents: 'none' }}
        />
      )}

      {/* Print styles — shows ONLY the certificate as a single A4 page */}
      <style global jsx>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          body * { visibility: hidden !important; }
          .print-only { display: block !important; }
          .print-only, .print-only * { visibility: visible !important; }
          .print-only {
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            z-index: 99999 !important;
            background: white !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
          }
        }
      `}</style>

      <div className="min-h-screen py-12 sm:py-20">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">

          {/* Back */}
          <Link href="/submit" className="no-print inline-flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            New Analysis
          </Link>

          {/* ══ Trust Score Hero Card ══ */}
          <div className={`print-card bg-white rounded-3xl shadow-xl border p-8 sm:p-10 mb-6 relative overflow-hidden ${isExceptional ? 'border-indigo-200' : 'border-gray-100'}`}>
            {isExceptional && (
              <div className="absolute inset-0 rounded-3xl pointer-events-none"
                style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.10) 0%, transparent 70%)' }}
              />
            )}
            <div className="text-center mb-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 mb-6">
                {isExceptional
                  ? <Trophy className="w-3.5 h-3.5 text-yellow-500" />
                  : <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                }
                <span className="text-xs font-semibold text-indigo-600">
                  {isExceptional ? '🏆 EXCEPTIONAL ACHIEVEMENT' : 'YOUR TRUST SCORE'}
                </span>
              </div>
            </div>

            <TrustScoreCircle score={data.trust_score} tier={data.tier} size="lg" />

            {data.persona_type && (
              <div className="mt-4 text-center">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 border border-violet-100 text-xs font-medium text-violet-600">
                  <Sparkles className="w-3 h-3" />
                  {data.persona_type === 'student' ? 'Student'
                   : data.persona_type === 'industry' ? 'Industry Professional'
                   : 'Mentor'} Persona Applied
                </span>
              </div>
            )}

            {/* 🤖 AI Trust Insight Card */}
            <div className="mt-8 p-6 rounded-[1.5rem] bg-indigo-50/40 border border-indigo-100/50 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform">
                <Sparkles className="w-10 h-10 text-indigo-600" />
              </div>
              <div className="flex items-center gap-2 text-indigo-600 mb-2">
                <Sparkles className="w-3 h-3" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">QuestGuard AI Insight</span>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1.5">{insight.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {insight.text}
              </p>
            </div>
          </div>

          {/* ══ Score Breakdown ══ */}
          <div className="print-card bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-5">Score Breakdown</h3>
            <div className="space-y-5">
              {data.breakdown.github && (
                <ScoreBar label="GitHub Profile" score={data.breakdown.github.score} icon={<Github className="w-4 h-4 text-gray-700" />} />
              )}
              {data.breakdown.resume && (
                <ScoreBar label="Resume / LinkedIn" score={data.breakdown.resume.score} icon={<FileText className="w-4 h-4 text-blue-600" />} />
              )}
              {data.breakdown.wallet && (
                <ScoreBar label="Web3 Wallet" score={data.breakdown.wallet.score} icon={
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                } />
              )}
              {data.breakdown.certificate && (
                <ScoreBar label="Certificates" score={data.breakdown.certificate.score} icon={<TrendingUp className="w-4 h-4 text-purple-500" />} />
              )}
            </div>

            {/* GitHub details */}
            {data.breakdown.github?.metrics && (
              <div className="mt-6 pt-5 border-t border-gray-100">
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">GitHub Metrics</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Repos', value: data.breakdown.github.metrics.total_repos },
                    { label: 'Commits/yr', value: data.breakdown.github.metrics.total_commits_last_year },
                    { label: 'Stars', value: data.breakdown.github.metrics.total_stars },
                    { label: 'PRs', value: data.breakdown.github.metrics.total_prs },
                  ].map((m) => (
                    <div key={m.label} className="bg-gray-50 rounded-xl p-3 text-center">
                      <div className="text-xl font-bold text-gray-900">{m.value as React.ReactNode}</div>
                      <div className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">{m.label}</div>
                    </div>
                  ))}
                </div>
                {(data.breakdown.github.metrics.languages as string[])?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(data.breakdown.github.metrics.languages as string[]).map((lang) => (
                      <span key={lang} className="px-3 py-1 rounded-full bg-gray-100 text-xs font-medium text-gray-600">{lang}</span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Web3 Wallet details */}
            {data.breakdown.wallet?.metrics && (
              <div className="mt-6 pt-5 border-t border-gray-100">
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Web3 Metrics</h4>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'ETH Balance', value: `${(data.breakdown.wallet.metrics as any).balance_eth} ETH` },
                    { label: 'Transactions', value: (data.breakdown.wallet.metrics as any).tx_count },
                    { label: 'ENS Domain', value: (data.breakdown.wallet.metrics as any).ens_name || 'None' },
                  ].map((m) => (
                    <div key={m.label} className="bg-violet-50 rounded-xl p-3 text-center">
                      <div className="text-sm font-bold text-violet-900 truncate">{m.value as React.ReactNode}</div>
                      <div className="text-[10px] text-violet-500 font-medium uppercase tracking-wider mt-0.5">{m.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ══ Flags ══ */}
          {allFlags.length > 0 && (
            <div className="print-card bg-amber-50 rounded-2xl border border-amber-200 p-5 mb-6">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                <h3 className="text-sm font-bold text-amber-800">Flags Detected</h3>
              </div>
              <ul className="space-y-2">
                {allFlags.map((flag, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-amber-700">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 flex-shrink-0" />
                    {flag}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* ══ Suggestions ══ */}
          {allSuggestions.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-emerald-500" />
                <h3 className="text-lg font-bold text-gray-900">How to Improve</h3>
                <span className="ml-auto text-xs text-gray-400 font-medium">Sorted by impact</span>
              </div>
              <div className="space-y-3">
                {allSuggestions.map((suggestion, i) => (
                  <SuggestionCard key={i} suggestion={suggestion} index={i} />
                ))}
              </div>
            </div>
          )}

          {/* ══ Action Buttons — icon-only compact row ══ */}
          <div className="no-print">
            <div className="flex items-center justify-center gap-3 flex-wrap">

              {/* Claim on Blockchain */}
              <button
                onClick={handleClaimScore}
                disabled={isMinting || !!attestationUid}
                title={attestationUid ? 'Claimed on Blockchain ✓' : 'Claim on Blockchain'}
                className="group relative flex items-center justify-center w-14 h-14 rounded-2xl text-white bg-gradient-to-br from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-lg shadow-indigo-200 transition-all duration-300 hover:-translate-y-1 hover:scale-110 disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:scale-100"
              >
                {isMinting
                  ? <Loader2 className="w-6 h-6 animate-spin" />
                  : attestationUid
                  ? <span className="text-xl">✓</span>
                  : <Wallet className="w-6 h-6" />}
                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] font-semibold text-gray-500 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                  {attestationUid ? 'Claimed' : 'Blockchain'}
                </span>
              </button>

              {/* Generate QR */}
              <button
                onClick={() => setShowQR(!showQR)}
                title={showQR ? 'Hide QR Code' : 'Generate QR Code'}
                className={`group relative flex items-center justify-center w-14 h-14 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:scale-110 border-2 ${
                  showQR
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200'
                    : 'bg-white border-indigo-200 text-indigo-600 hover:bg-indigo-50'
                }`}
              >
                <QrCode className="w-6 h-6" />
                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] font-semibold text-gray-500 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                  {showQR ? 'Hide QR' : 'QR Code'}
                </span>
              </button>

              {/* Divider */}
              <div className="w-px h-8 bg-gray-200 mx-1" />

              {/* Copy Link */}
              <button
                onClick={handleShare}
                title="Copy shareable link"
                className="group relative flex items-center justify-center w-12 h-12 rounded-xl text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200 transition-all duration-300 hover:-translate-y-1 hover:scale-110"
              >
                <Share2 className="w-5 h-5" />
                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] font-semibold text-gray-500 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                  Copy Link
                </span>
              </button>

              {/* Share on X */}
              <button
                onClick={handleShareTwitter}
                title="Share on X (Twitter)"
                className="group relative flex items-center justify-center w-12 h-12 rounded-xl text-white transition-all duration-300 hover:-translate-y-1 hover:scale-110 shadow-md"
                style={{ background: 'linear-gradient(135deg,#000 0%,#1a1a2e 100%)' }}
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.261 5.632L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] font-semibold text-gray-500 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                  Share on X
                </span>
              </button>

              {/* Export PDF */}
              <button
                onClick={handleExportPDF}
                title="Export Trust Certificate as PDF"
                className="group relative flex items-center justify-center w-12 h-12 rounded-xl text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-all duration-300 hover:-translate-y-1 hover:scale-110"
              >
                <Download className="w-5 h-5" />
                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] font-semibold text-gray-500 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                  Export PDF
                </span>
              </button>

            </div>

            {/* Attestation success card */}
            {attestationUid && (
              <div className="mt-10 p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-center animate-in fade-in slide-in-from-top-4">
                <p className="text-sm font-semibold text-emerald-800 mb-1">🎉 Score Minted on Ethereum Sepolia!</p>
                <a
                  href={`https://sepolia.easscan.org/attestation/view/${attestationUid}`}
                  target="_blank" rel="noreferrer"
                  className="text-xs text-indigo-600 hover:underline break-all"
                >
                  View Attestation: {attestationUid}
                </a>
              </div>
            )}

            {/* QR panel */}
            {showQR && (
              <div className="mt-10">
                <QRGenerator
                  url={typeof window !== 'undefined' 
                    ? `${window.location.protocol}//${window.location.host}/verify/${id}` 
                    : ''}
                  onClose={() => setShowQR(false)}
                />
              </div>
            )}
          </div>

          <div className="no-print mt-8 text-center">
            <Link href="/submit" className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700">
              Analyze another signal to improve your score
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

        </div>
      </div>

      {/* Professional print certificate — hidden on screen, shown only on Ctrl+P / Export PDF */}
      <PrintCertificate
        data={data}
        analysisId={id}
        attestationUid={attestationUid}
      />
    </>
  );
}
