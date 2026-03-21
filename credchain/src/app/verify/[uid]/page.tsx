'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getCredential, type AttestationResult } from '@/lib/eas';
import { supabase } from '@/lib/supabase';
import VerificationBadge from '@/components/VerificationBadge';
import { Loader2, Calendar, GraduationCap, Building2, Share2, Hexagon } from 'lucide-react';
import toast from 'react-hot-toast';

export default function VerifyPage() {
  const params = useParams();
  const uid = params.uid as string;
  const [loading, setLoading] = useState(true);
  const [credential, setCredential] = useState<AttestationResult | null>(null);
  const [dbCredential, setDbCredential] = useState<{name: string; course: string; institute: string} | null>(null);

  useEffect(() => {
    if (uid) {
      verifyCredential();
    }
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

      // Also verify on-chain (or demo)
      const result = await getCredential(uid);
      setCredential(result);
    } catch (err) {
      console.error('Verification error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: 'CredChain Verification', url });
    } else {
      await navigator.clipboard.writeText(url);
      toast.success('Verification link copied!');
    }
  };

  const displayData = dbCredential || credential;
  const isVerified = !!credential && !credential.revoked;

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-lg mx-auto px-4 sm:px-6">
        {loading ? (
          /* Loading State */
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-indigo-50 flex items-center justify-center">
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Verifying Credential...</h2>
            <p className="text-sm text-gray-500">Checking the blockchain for attestation</p>
            <div className="mt-4 p-3 bg-gray-50 rounded-xl">
              <code className="text-xs text-gray-400 break-all">{uid}</code>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Verification Status */}
            <VerificationBadge verified={isVerified} large />

            {/* Credential Details */}
            {displayData && (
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
                      <p className="text-sm font-semibold text-gray-900">{displayData.name}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-5 h-5 text-purple-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Course / Skill</p>
                      <p className="text-sm font-semibold text-gray-900">{displayData.course}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-5 h-5 text-emerald-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Institute</p>
                      <p className="text-sm font-semibold text-gray-900">{displayData.institute}</p>
                    </div>
                  </div>

                  {credential?.timestamp && (
                    <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                      <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                        <Calendar className="w-5 h-5 text-amber-500" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Issued On</p>
                        <p className="text-sm font-semibold text-gray-900">
                          {new Date(credential.timestamp).toLocaleDateString('en-US', {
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
              {credential?.isDemo && (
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
                <Hexagon className="w-4 h-4 text-purple-500" />
                <span className="text-xs font-medium text-gray-600">Polygon</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
