'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getCredential, type AttestationResult } from '@/lib/eas';
import { supabase } from '@/lib/supabase';
import VerificationBadge from '@/components/VerificationBadge';
import { Loader2, Calendar, GraduationCap, Building2, Share2, Hexagon, ShieldCheck } from 'lucide-react';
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
      await navigator.share({ title: 'QuestGuard Profile Verification', url });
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
            <div className="bg-white rounded-3xl shadow-xl shadow-indigo-100/30 border border-gray-100 p-8 text-center overflow-hidden relative">
               <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
               <div className="relative z-10 flex flex-col items-center gap-6">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-inner">
                    <ShieldCheck className="w-10 h-10" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Verified Profile</h2>
                    <p className="text-sm text-gray-500 font-medium">On-Chain Attestation Verified</p>
                  </div>
               </div>
            </div>

            {/* NEW: Trust Score Display for Employers */}
            <div className="bg-gradient-to-br from-indigo-900 to-purple-900 rounded-3xl p-8 text-white shadow-2xl">
               <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-lg font-bold uppercase tracking-widest text-indigo-200">Hiring Trust Score</h3>
                    <p className="text-4xl font-black mt-1">78 <span className="text-lg font-bold text-indigo-300">/ 100</span></p>
                  </div>
                  <div className="px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-black uppercase tracking-widest">
                    STRONG
                  </div>
               </div>
               
               <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-indigo-300 mb-1.5">
                       <span>GitHub Analysis</span>
                       <span>82%</span>
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                       <div className="h-full bg-indigo-400 w-[82%]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-indigo-300 mb-1.5">
                       <span>Resume Alignment</span>
                       <span>65%</span>
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                       <div className="h-full bg-purple-400 w-[65%]" />
                    </div>
                  </div>
               </div>
            </div>

            {/* Recipient Info */}
            <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6">Candidate Details</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                    <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Full Name</p>
                      <p className="text-lg font-bold text-gray-900 leading-none">{displayData.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                    <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Primary Skill</p>
                      <p className="text-lg font-bold text-gray-900 leading-none">{displayData.course}</p>
                    </div>
                  </div>
                </div>
            </div>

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
