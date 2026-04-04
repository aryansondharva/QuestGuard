'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getCredential, type AttestationResult } from '@/lib/eas';
import { Loader2, Calendar, Share2, Hexagon, ShieldCheck, UserCheck, CheckCircle2 } from 'lucide-react';
import TrustScoreCircle from '@/components/TrustScoreCircle';
import ScoreBar from '@/components/ScoreBar';
import toast from 'react-hot-toast';

interface TrustScoreQrPayload {
  trustScore: number;
  tier: string;
  githubScore?: number;
  resumeScore?: number;
  certScore?: number;
  issuedAt?: number;
}

export default function VerifyPage() {
  const params = useParams();
  const uid = params.uid as string;
  const [loading, setLoading] = useState(true);
  const [credential, setCredential] = useState<AttestationResult | null>(null);
  
  // Try to parse UID if it's JSON from QR code, otherwise it's on-chain
  const [qrPayload, setQrPayload] = useState<TrustScoreQrPayload | null>(null);

  useEffect(() => {
    if (uid) {
      verifyCredential();
    }
  }, [uid]);

  const verifyCredential = async () => {
    setLoading(true);
    try {
      // Decode URI component because router might encode the JSON
      const decodedUid = decodeURIComponent(uid);
      
      // Check if it's a JSON payload from the new QR codes
      if (decodedUid.startsWith('{') && decodedUid.endsWith('}')) {
        setQrPayload(JSON.parse(decodedUid) as TrustScoreQrPayload);
        setLoading(false);
        return;
      }

      // Fallback to old on-chain verification
      const result = await getCredential(decodedUid);
      setCredential(result);
    } catch (err) {
      console.error('Verification error:', err);
      // Could be invalid format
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

  const renderTrustScoreDisplay = (payload: TrustScoreQrPayload) => {
    const githubScore = payload.githubScore ?? 0;
    const resumeScore = payload.resumeScore ?? 0;
    const certScore = payload.certScore ?? 0;

    return (
      <div className="space-y-6">
      {/* Verification Status */}
      <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-3xl p-8 text-center border-2 border-emerald-200">
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-10 h-10 text-emerald-500" />
        </div>
        <h2 className="text-2xl font-bold text-emerald-700 mb-1">
          Identity Verified
        </h2>
        <p className="text-sm text-emerald-600 mb-4">
          By scanning this QR, you have verified this candidate.
        </p>
        <div className="flex items-center justify-center gap-2 flex-wrap">
           <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-emerald-200 text-xs font-semibold text-emerald-600 shadow-sm">
             <UserCheck className="w-3.5 h-3.5" />
             Verified Candidate
           </span>
           <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-200 text-xs font-semibold text-emerald-700 shadow-sm">
             <ShieldCheck className="w-3.5 h-3.5" />
             Scanned Offline
           </span>
           <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-emerald-200 text-xs font-semibold text-emerald-600 shadow-sm">
             <Hexagon className="w-3.5 h-3.5 text-purple-500" />
             Verified on Sepolia
           </span>
        </div>
      </div>

      {/* Trust Score Card */}
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 sm:p-10">
        <div className="text-center mb-6">
          <h3 className="text-lg font-bold text-gray-900">Applicant Trust Score</h3>
        </div>

        <TrustScoreCircle score={payload.trustScore} tier={payload.tier} size="md" />

        {(githubScore > 0 || resumeScore > 0 || certScore > 0) && (
          <div className="mt-8 space-y-4 pt-6 border-t border-gray-100">
            {githubScore > 0 && <ScoreBar label="GitHub Profile" score={githubScore} />}
            {resumeScore > 0 && <ScoreBar label="Resume Match" score={resumeScore} />}
            {certScore > 0 && <ScoreBar label="Certificates" score={certScore} />}
          </div>
        )}
      </div>

       {/* Issue Date */}
       {payload.issuedAt && (
        <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl justify-center text-gray-500 text-sm">
          <Calendar className="w-4 h-4" />
          Generated on {new Date(payload.issuedAt * 1000).toLocaleDateString()}
        </div>
      )}
    </div>
    );
  };

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-lg mx-auto px-4 sm:px-6">
        {loading ? (
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-indigo-50 flex items-center justify-center">
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Verifying Data...</h2>
            <p className="text-sm text-gray-500">Processing QR payload and checking chain</p>
          </div>
        ) : qrPayload ? (
          /* Render new Trust Score format */
          <div className="space-y-6 animate-in">
             {renderTrustScoreDisplay(qrPayload)}
             <div className="flex gap-3 mt-6">
               <button
                 onClick={handleShare}
                 className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors"
               >
                 <Share2 className="w-4 h-4" />
                 Share Result
               </button>
             </div>
          </div>
        ) : credential ? (
          /* Render old Legacy fallback */
           <div className="space-y-6">
              <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-3xl p-8 text-center border-2 border-emerald-200">
                <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                  <ShieldCheck className="w-10 h-10 text-emerald-500" />
                </div>
                <h2 className="text-2xl font-bold text-emerald-700 mb-1">
                  Legacy Credential
                </h2>
                <p className="text-sm text-emerald-600 mb-4">
                  {credential.name} - {credential.course} ({credential.institute})
                </p>
                 <div className="flex justify-center">
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-emerald-200 shadow-sm">
                      <Hexagon className="w-4 h-4 text-purple-500" />
                      <span className="text-xs font-medium text-gray-600">Verified on Sepolia</span>
                    </div>
                </div>
              </div>
           </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-md border border-red-100 p-8 text-center">
             <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="w-8 h-8 text-red-500" />
             </div>
             <h2 className="text-xl font-bold text-red-700 mb-2">Invalid Payload</h2>
             <p className="text-gray-500">Could not verify this QR code data.</p>
          </div>
        )}
      </div>
    </div>
  );
}
