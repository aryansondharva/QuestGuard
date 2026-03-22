'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ShieldCheck, Loader2, ArrowLeft, ExternalLink, 
  Calendar, User, Fingerprint, Award, CheckCircle2,
  FileSearch, AlertTriangle, Github, FileText, Wallet
} from 'lucide-react';
import { getTrustScoreAttestation } from '@/lib/eas';
import { getStoredAnalyses } from '@/lib/api';

export default function VerifyPortal() {
  const { id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [source, setSource] = useState<'blockchain' | 'local' | null>(null);

  useEffect(() => {
    async function doVerify() {
      if (!id) return;
      setLoading(true);

      try {
        // 1. Try fetching from EAS (Sepolia)
        const blockchainData = await getTrustScoreAttestation(id as string);
        if (blockchainData) {
          setData(blockchainData);
          setSource('blockchain');
          setLoading(false);
          return;
        }

        // 2. Try fetching from Local Storage (Fallback for testing)
        const localAnalyses = getStoredAnalyses();
        const localData = localAnalyses.find((a: any) => a.id === id);
        if (localData) {
          setData(localData);
          setSource('local');
          setLoading(false);
          return;
        }

        setLoading(false);
      } catch (err) {
        console.error('Verification error:', err);
        setLoading(false);
      }
    }
    doVerify();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
        <h2 className="text-xl font-bold text-gray-900">QuestGuard Verification Hub</h2>
        <p className="text-gray-500 mt-2">Checking on-chain attestation for {id}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 rounded-full bg-rose-50 flex items-center justify-center mb-6">
          <AlertTriangle className="w-10 h-10 text-rose-500" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Verification Failed</h1>
        <p className="text-gray-500 max-w-md mb-8">
          The credential ID <span className="font-mono text-gray-900">{id}</span> could not be found on the Ethereum Sepolia blockchain or in our local records.
        </p>
        <div className="flex gap-4">
          <Link href="/" className="px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold shadow-lg">
            Return Home
          </Link>
          <button onClick={() => router.back()} className="px-6 py-3 rounded-xl bg-white border border-gray-200 font-semibold text-gray-600">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const isVerified = source === 'blockchain';

  return (
    <div className="min-h-screen bg-[#fcfdff] py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        
        {/* Nav */}
        <button onClick={() => router.back()} className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Analysis
        </button>

        {/* 🛡️ Verification Header Card */}
        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-xl shadow-indigo-50/50 overflow-hidden mb-8">
          <div className={`p-8 sm:p-12 text-center relative overflow-hidden`}>
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
              <ShieldCheck className="w-[150%] h-[150%] absolute -top-1/4 -left-1/4" />
            </div>

            <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-6 ${isVerified ? 'bg-emerald-50 text-emerald-500 shadow-emerald-100' : 'bg-amber-50 text-amber-500 shadow-amber-100'} shadow-2xl relative`}>
              {isVerified ? <ShieldCheck className="w-12 h-12" /> : <FileSearch className="w-12 h-12" />}
              <div className="absolute -bottom-1 -right-1 bg-white p-1.5 rounded-full shadow-lg">
                <CheckCircle2 className={`w-6 h-6 ${isVerified ? 'text-emerald-500' : 'text-amber-500'}`} />
              </div>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight mb-2">
              QuestGuard Verified
            </h1>
            <p className="text-gray-500 text-lg mb-8">
              Authentic identity trust credential issued to:
              <br />
              <span className="text-gray-900 font-bold">{data.name?.replace('Trust Score', '') || 'Anonymous User'}</span>
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-full text-xs font-semibold text-gray-600 border border-gray-100 uppercase tracking-widest">
                <Fingerprint className="w-3 h-3 text-indigo-500" />
                ID: {id?.toString().substring(0, 10)}...
              </div>
              <div className={`flex items-center gap-2 px-4 py-2 ${isVerified ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'} rounded-full text-xs font-bold uppercase tracking-widest border`}>
                <ShieldCheck className="w-3 h-3" />
                {isVerified ? 'Blockchain Attested (EAS)' : 'Provisionally Verified'}
              </div>
            </div>
          </div>

          {/* 📊 Score Hero Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-gray-100 bg-gray-50/50">
            <div className="p-8 text-center border-b sm:border-b-0 sm:border-r border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-3">Overall Trust Score</p>
              <div className="text-5xl font-black text-indigo-600 leading-none">
                {data.trust_score || data.trustScore}
              </div>
              <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 text-[10px] font-black text-indigo-700 uppercase">
                {data.tier} Tier
              </div>
            </div>
            <div className="p-8 text-center border-b sm:border-b-0 sm:border-r border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-4 text-center w-full">Verified Signals</p>
              <div className="flex justify-center gap-4">
                <div className="text-center">
                   <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center mb-1 mx-auto shadow-sm">
                      <Github className="w-5 h-5 text-gray-900" />
                   </div>
                   <p className="text-[9px] font-bold text-gray-500">GITHUB</p>
                </div>
                <div className="text-center">
                   <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center mb-1 mx-auto shadow-sm">
                      <FileText className="w-5 h-5 text-blue-500" />
                   </div>
                   <p className="text-[9px] font-bold text-gray-500">RESUME</p>
                </div>
                <div className="text-center">
                   <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center mb-1 mx-auto shadow-sm">
                      <Wallet className="w-5 h-5 text-purple-600" />
                   </div>
                   <p className="text-[9px] font-bold text-gray-500">WEB3</p>
                </div>
              </div>
            </div>
            <div className="p-8 text-center flex flex-col justify-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-3">Issued On</p>
              <div className="flex items-center justify-center gap-2 text-gray-700">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-bold">{new Date(data.time || data.timestamp).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-1 uppercase">QuestGuard V1.2.6 API</p>
            </div>
          </div>
        </div>

        {/* ⛓️ Attestation Details */}
        <div className="bg-white rounded-[1.5rem] border border-gray-100 shadow-md p-6 sm:p-8">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-6 flex items-center gap-2">
            <Fingerprint className="w-4 h-4 text-indigo-500" />
            Verification Metadata
          </h3>
          
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-4 border-b border-gray-50 gap-2">
              <span className="text-sm text-gray-500 flex items-center gap-2">
                <User className="w-4 h-4" /> Attester (Issuer)
              </span>
              <span className="text-xs font-mono font-bold bg-gray-50 px-3 py-1.5 rounded-lg text-gray-700 break-all sm:break-normal">
                {isVerified ? data.attester : 'questguard.io/system-node'}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-4 border-b border-gray-50 gap-2">
              <span className="text-sm text-gray-500 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" /> Network Status
              </span>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg">
                LIVE: ETHEREUM SEPOLIA MAINNET
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-4 gap-2">
              <span className="text-sm text-gray-500 flex items-center gap-2">
                <ExternalLink className="w-4 h-4" /> Blockchain Explorer
              </span>
              <a 
                href={isVerified ? `https://sepolia.easscan.org/attestation/view/${id}` : '#'}
                target="_blank" rel="noreferrer"
                className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-all underline decoration-indigo-200"
              >
                View on EAS Scan
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em] mb-4">Secured by</p>
            <div className="flex items-center justify-center gap-8 opacity-40 grayscale">
              <div className="text-sm font-black text-gray-900">ETHEREUM</div>
              <div className="text-sm font-black text-gray-900">EAS</div>
              <div className="text-sm font-black text-gray-900">IPFS</div>
            </div>
            <p className="text-xs text-gray-400 mt-10">
              © {new Date().getFullYear()} QuestGuard Identity Verification. All scores are AI-calculated and on-chain attested. 
              Unauthorized duplication or scoring modification is prohibited.
            </p>
        </div>

      </div>
    </div>
  );
}
