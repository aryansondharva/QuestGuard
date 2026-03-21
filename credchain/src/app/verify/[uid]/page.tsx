'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  getCredential,
  getTrustScoreAttestation,
  type AttestationResult,
  type TrustScoreAttestation,
} from '@/lib/eas';
import { supabase } from '@/lib/supabase';
import VerificationBadge from '@/components/VerificationBadge';
import {
  Loader2,
  Calendar,
  GraduationCap,
  Building2,
  Share2,
  Shield,
  BarChart3,
  FileText,
  Award,
} from 'lucide-react';
import toast from 'react-hot-toast';

// ---------- Tier colors ----------
function tierColor(tier: string) {
  switch (tier) {
    case 'Exceptional':
      return 'text-emerald-500 bg-emerald-50 border-emerald-200';
    case 'Strong':
      return 'text-blue-500 bg-blue-50 border-blue-200';
    case 'Average':
      return 'text-amber-500 bg-amber-50 border-amber-200';
    default:
      return 'text-red-500 bg-red-50 border-red-200';
  }
}

function scoreBarColor(score: number) {
  if (score >= 70) return 'bg-emerald-500';
  if (score >= 50) return 'bg-amber-500';
  return 'bg-red-500';
}

// ---------- Score Bar Component ----------
function ScoreBar({ label, score, icon }: { label: string; score: number; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
      <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <p className="text-xs text-gray-500">{label}</p>
          <p className="text-sm font-bold text-gray-900">{score}/100</p>
        </div>
        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${scoreBarColor(score)}`}
            style={{ width: `${score}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default function VerifyPage() {
  const params = useParams();
  const uid = params.uid as string;
  const [loading, setLoading] = useState(true);
  const [trustScore, setTrustScore] = useState<TrustScoreAttestation | null>(null);
  const [legacyCredential, setLegacyCredential] = useState<AttestationResult | null>(null);
  const [dbCredential, setDbCredential] = useState<{
    name: string;
    course: string;
    institute: string;
  } | null>(null);

  useEffect(() => {
    if (uid) {
      verifyCredential();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  const verifyCredential = async () => {
    setLoading(true);
    try {
      // Try Supabase first
      const { data } = await supabase
        .from('credentials')
        .select('*')
        .eq('uid', uid)
        .single();

      if (data) {
        setDbCredential(data);
      }

      // Try Trust Score attestation (new format)
      const tsResult = await getTrustScoreAttestation(uid);
      if (tsResult) {
        setTrustScore(tsResult);
      } else {
        // Fallback to legacy format
        const legResult = await getCredential(uid);
        setLegacyCredential(legResult);
      }
    } catch (err) {
      console.error('Verification error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: 'QuestGuard Verification', url });
    } else {
      await navigator.clipboard.writeText(url);
      toast.success('Verification link copied!');
    }
  };

  const isVerified = !!(trustScore || legacyCredential) && !(trustScore?.revoked || legacyCredential?.revoked);

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-lg mx-auto px-4 sm:px-6">
        {loading ? (
          /* Loading State */
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-indigo-50 flex items-center justify-center">
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Verifying on Blockchain...</h2>
            <p className="text-sm text-gray-500">Checking Sepolia EAS for attestation</p>
            <div className="mt-4 p-3 bg-gray-50 rounded-xl">
              <code className="text-xs text-gray-400 break-all">{uid}</code>
            </div>
          </div>
        ) : trustScore ? (
          /* ---- Trust Score Display (new format) ---- */
          <div className="space-y-6">
            {/* Verification Status */}
            <VerificationBadge verified={isVerified} large />

            {/* Trust Score Circle */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 text-center">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                Trust Score
              </h3>
              <div className="relative w-32 h-32 mx-auto mb-4">
                <svg className="w-32 h-32 -rotate-90" viewBox="0 0 128 128">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="10"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    fill="none"
                    stroke={trustScore.trustScore >= 70 ? '#10b981' : trustScore.trustScore >= 50 ? '#f59e0b' : '#ef4444'}
                    strokeWidth="10"
                    strokeDasharray={`${(trustScore.trustScore / 100) * 351.86} 351.86`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl font-bold text-gray-900">{trustScore.trustScore}</span>
                </div>
              </div>
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold border ${tierColor(trustScore.tier)}`}
              >
                <Award className="w-4 h-4" />
                {trustScore.tier}
              </div>
              <p className="text-sm text-gray-600 mt-2">{trustScore.name}</p>
            </div>

            {/* Score Breakdown */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                Score Breakdown
              </h3>
              <div className="space-y-3">
                <ScoreBar
                  label="GitHub"
                  score={trustScore.githubScore}
                  icon={<BarChart3 className="w-5 h-5 text-indigo-500" />}
                />
                <ScoreBar
                  label="Resume"
                  score={trustScore.resumeScore}
                  icon={<FileText className="w-5 h-5 text-purple-500" />}
                />
                <ScoreBar
                  label="Certificate"
                  score={trustScore.certScore}
                  icon={<GraduationCap className="w-5 h-5 text-emerald-500" />}
                />
              </div>
            </div>

            {/* Attestation Info */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Attestation UID
              </h3>
              <div className="p-3 bg-gray-50 rounded-xl">
                <code className="text-xs text-gray-600 break-all">{uid}</code>
              </div>
              {trustScore.analyzedAt > 0 && (
                <div className="flex items-center gap-2 mt-3 text-xs text-gray-500">
                  <Calendar className="w-3.5 h-3.5" />
                  Analyzed{' '}
                  {new Date(trustScore.analyzedAt * 1000).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
              )}
              {trustScore.isDemo && (
                <p className="text-[10px] text-amber-500 mt-2">⚠️ Demo mode — simulated verification</p>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleShare}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-lg shadow-indigo-200 transition-all duration-300"
              >
                <Share2 className="w-4 h-4" />
                Share
              </button>
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white border border-gray-200 shadow-sm">
                <Shield className="w-4 h-4 text-blue-500" />
                <span className="text-xs font-medium text-gray-600">Sepolia</span>
              </div>
            </div>
          </div>
        ) : (
          /* ---- Legacy Credential Display ---- */
          <div className="space-y-6">
            <VerificationBadge verified={isVerified} large />

            {(dbCredential || legacyCredential) && (
              <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                  Credential Details
                </h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
                      <GraduationCap className="w-5 h-5 text-indigo-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Recipient</p>
                      <p className="text-sm font-semibold text-gray-900">
                        {dbCredential?.name || legacyCredential?.name}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-5 h-5 text-purple-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Course / Skill</p>
                      <p className="text-sm font-semibold text-gray-900">
                        {dbCredential?.course || legacyCredential?.course}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-5 h-5 text-emerald-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Institute</p>
                      <p className="text-sm font-semibold text-gray-900">
                        {dbCredential?.institute || legacyCredential?.institute}
                      </p>
                    </div>
                  </div>

                  {legacyCredential?.timestamp && (
                    <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                      <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                        <Calendar className="w-5 h-5 text-amber-500" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Issued On</p>
                        <p className="text-sm font-semibold text-gray-900">
                          {new Date(legacyCredential.timestamp).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Attestation UID */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Attestation UID
              </h3>
              <div className="p-3 bg-gray-50 rounded-xl">
                <code className="text-xs text-gray-600 break-all">{uid}</code>
              </div>
              {legacyCredential?.isDemo && (
                <p className="text-[10px] text-amber-500 mt-2">⚠️ Demo mode — simulated verification</p>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleShare}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-lg shadow-indigo-200 transition-all duration-300"
              >
                <Share2 className="w-4 h-4" />
                Share
              </button>
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white border border-gray-200 shadow-sm">
                <Shield className="w-4 h-4 text-blue-500" />
                <span className="text-xs font-medium text-gray-600">Sepolia</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
