'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, QrCode, Wallet, AlertTriangle, TrendingUp,
  Github, FileText, Loader2, Share2, Sparkles, ChevronRight
} from 'lucide-react';
import { getAnalysis, type TrustScoreResponse } from '@/lib/api';
import { mintTrustScore } from '@/lib/eas';
import TrustScoreCircle from '@/components/TrustScoreCircle';
import ScoreBar from '@/components/ScoreBar';
import SuggestionCard from '@/components/SuggestionCard';
import QRGenerator from '@/components/QRGenerator';
import toast from 'react-hot-toast';

import Skeleton from '@/components/Skeleton';

export default function AnalysisResultPage() {
  const params = useParams();
  const id = params.id as string;
  const [data, setData] = useState<TrustScoreResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState(false);
  const [isMinting, setIsMinting] = useState(false);
  const [attestationUid, setAttestationUid] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadAnalysis();
    }
  }, [id]);

  const loadAnalysis = async () => {
    setLoading(true);
    try {
      const result = await getAnalysis(id);
      setData(result);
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

  const handleClaimScore = async () => {
    if (!data) return;
    setIsMinting(true);
    try {
      const uid = await mintTrustScore({
        name: "QuestGuard User", // Fallback name if needed
        trustScore: data.trust_score,
        githubScore: data.breakdown.github?.score || 0,
        resumeScore: data.breakdown.resume?.score || 0,
        certScore: data.breakdown.certificate?.score || 0,
        tier: data.tier,
      });
      setAttestationUid(uid);
      toast.success('Successfully minted Trust Score on Sepolia!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to mint. Make sure MetaMask is on Sepolia.');
    } finally {
      setIsMinting(false);
    }
  };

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
  ].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.impact] - order[b.impact];
  });

  // Collect all flags
  const allFlags = [
    ...(data.breakdown.github?.flags || []),
    ...(data.breakdown.resume?.flags || []),
    ...(data.breakdown.wallet?.flags || []),
  ];

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        {/* Back Link */}
        <Link
          href="/submit"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          New Analysis
        </Link>

        {/* ═══ Trust Score Card ═══ */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 sm:p-10 mb-6">
          <div className="text-center mb-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span className="text-xs font-semibold text-indigo-600">YOUR TRUST SCORE</span>
            </div>
          </div>

          <TrustScoreCircle score={data.trust_score} tier={data.tier} size="lg" />
        </div>

        {/* ═══ Score Breakdown ═══ */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-5">
            Score Breakdown
          </h3>
          <div className="space-y-5">
            {data.breakdown.github && (
              <ScoreBar
                label="GitHub Profile"
                score={data.breakdown.github.score}
                icon={<Github className="w-4 h-4 text-gray-700" />}
              />
            )}
            {data.breakdown.resume && (
              <ScoreBar
                label="Resume / LinkedIn"
                score={data.breakdown.resume.score}
                icon={<FileText className="w-4 h-4 text-blue-600" />}
              />
            )}
            {data.breakdown.wallet && (
              <ScoreBar
                label="Web3 Wallet"
                score={data.breakdown.wallet.score}
                icon={
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                }
              />
            )}
            {data.breakdown.certificate && (
              <ScoreBar
                label="Certificates"
                score={data.breakdown.certificate.score}
                icon={<TrendingUp className="w-4 h-4 text-purple-500" />}
              />
            )}
          </div>

          {/* GitHub Metrics */}
          {data.breakdown.github?.metrics && (
            <div className="mt-6 pt-5 border-t border-gray-100">
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">GitHub Metrics</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Repos', value: data.breakdown.github.metrics.total_repos },
                  { label: 'Commits/yr', value: data.breakdown.github.metrics.total_commits_last_year },
                  { label: 'Stars', value: data.breakdown.github.metrics.total_stars },
                  { label: 'PRs', value: data.breakdown.github.metrics.total_prs },
                ].map((metric) => (
                  <div key={metric.label} className="bg-gray-50 rounded-xl p-3 text-center">
                    <div className="text-xl font-bold text-gray-900">{metric.value as React.ReactNode}</div>
                    <div className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">{metric.label}</div>
                  </div>
                ))}
              </div>
              {(data.breakdown.github.metrics.languages as string[])?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {(data.breakdown.github.metrics.languages as string[]).map((lang: string) => (
                    <span key={lang} className="px-3 py-1 rounded-full bg-gray-100 text-xs font-medium text-gray-600">
                      {lang}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ═══ Flags / Warnings ═══ */}
        {allFlags.length > 0 && (
          <div className="bg-amber-50 rounded-2xl border border-amber-200 p-5 mb-6">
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

        {/* ═══ Improvement Suggestions ═══ */}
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

        {/* ═══ Action Buttons ═══ */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleClaimScore}
              disabled={isMinting || !!attestationUid}
              className="flex items-center justify-center gap-2 px-5 py-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-lg shadow-indigo-200 transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {isMinting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Minting...
                </>
              ) : attestationUid ? (
                <>
                  <Wallet className="w-5 h-5" />
                  Claimed
                </>
              ) : (
                <>
                  <Wallet className="w-5 h-5" />
                  Claim on Blockchain
                </>
              )}
            </button>
            <button
              onClick={() => setShowQR(!showQR)}
              className="flex items-center justify-center gap-2 px-5 py-4 rounded-xl text-sm font-semibold text-indigo-600 bg-white border-2 border-indigo-200 hover:bg-indigo-50 transition-all duration-300 hover:-translate-y-0.5"
            >
              <QrCode className="w-5 h-5" />
              {showQR ? 'Hide QR' : 'Generate QR'}
            </button>
          </div>

          {attestationUid && (
            <div className="mb-4 mt-2 p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-center animate-in fade-in slide-in-from-top-4">
              <p className="text-sm font-semibold text-emerald-800 mb-1">Score Successfully Minted!</p>
              <a
                href={`https://sepolia.easscan.org/attestation/view/${attestationUid}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-indigo-600 hover:text-indigo-800 hover:underline break-all"
              >
                View on EAS Explorer: {attestationUid}
              </a>
            </div>
          )}

          <button
            onClick={handleShare}
            className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200 transition-all"
          >
            <Share2 className="w-4 h-4" />
            Share Results
          </button>

          {/* QR Code */}
          {showQR && (
            <div className="mt-3">
              <QRGenerator uid={JSON.stringify({
                name: "Trust Score",
                trustScore: data.trust_score,
                tier: data.tier,
                githubScore: data.breakdown.github?.score || 0,
                resumeScore: data.breakdown.resume?.score || 0,
                walletScore: data.breakdown.wallet?.score || 0,
                certScore: data.breakdown.certificate?.score || 0,
                issuedAt: Math.floor(Date.now() / 1000),
              })} onClose={() => setShowQR(false)} />
            </div>
          )}
        </div>

        {/* Analyze More */}
        <div className="mt-8 text-center">
          <Link
            href="/submit"
            className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            Analyze another signal to improve your score
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
