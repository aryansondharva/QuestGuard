'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ShieldCheck, 
  QrCode, 
  RefreshCcw, 
  AlertTriangle, 
  Github, 
  FileText, 
  Award,
  Wallet,
  ExternalLink
} from 'lucide-react';
import { getAnalysis, AnalysisResponse } from '@/lib/api';
import TrustScoreCircle from '@/components/TrustScoreCircle';
import SuggestionCard from '@/components/SuggestionCard';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export default function AnalysisResults() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const result = await getAnalysis(id as string);
        setData(result);
      } catch (err) {
        toast.error('Analysis not found');
        router.push('/submit');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading your Trust Score...</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="min-h-screen bg-[#f8fafc] py-12 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Top Section: Score */}
        <section className="bg-white rounded-3xl shadow-xl shadow-indigo-100/30 border border-gray-100 p-8 sm:p-12 mb-8">
           <div className="flex flex-col md:flex-row items-center gap-12">
             <div className="flex-shrink-0">
                <TrustScoreCircle 
                  score={data.trust_score} 
                  tier={data.tier} 
                  size="lg" 
                />
             </div>
             <div className="flex-1 text-center md:text-left">
                <h1 className="text-3xl font-black text-gray-900 mb-4 uppercase tracking-tight">
                  Your Hiring Trust Score
                </h1>
                <p className="text-gray-600 leading-relaxed mb-6">
                  Based on your interconnected professional signals, your profile is classified as <span className="font-bold text-gray-900">{data.tier}</span>. 
                  Below is a breakdown of your strengths and specific areas for improvement.
                </p>
                <div className="flex flex-wrap justify-center md:justify-start gap-3">
                   <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-xl text-indigo-600 text-sm font-bold border border-indigo-100">
                      <ShieldCheck className="w-4 h-4" />
                      AI Verified
                   </div>
                   <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 rounded-xl text-emerald-600 text-sm font-bold border border-emerald-100">
                      <Award className="w-4 h-4" />
                      On-Chain Ready
                   </div>
                </div>
             </div>
           </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Middle: Score Breakdown */}
          <section className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8">
            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2 uppercase tracking-wide">
               <RefreshCcw className="w-5 h-5 text-indigo-500" />
               Signal Breakdown
            </h3>
            <div className="space-y-6">
               {data.breakdown.github && (
                 <div>
                   <div className="flex justify-between items-end mb-2">
                     <div className="flex items-center gap-2 text-sm font-bold text-gray-700 uppercase md:normal-case lg:normal-case">
                       <Github className="w-4 h-4" /> GitHub Score
                     </div>
                     <span className="text-sm font-black text-indigo-600">{data.breakdown.github.score}/100</span>
                   </div>
                   <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                     <motion.div 
                       initial={{ width: 0 }} 
                       animate={{ width: `${data.breakdown.github.score}%` }}
                       className="h-full bg-indigo-500"
                       transition={{ duration: 1, delay: 0.2 }}
                     />
                   </div>
                 </div>
               )}
               {data.breakdown.resume && (
                 <div>
                   <div className="flex justify-between items-end mb-2">
                     <div className="flex items-center gap-2 text-sm font-bold text-gray-700 uppercase md:normal-case lg:normal-case">
                       <FileText className="w-4 h-4" /> Resume Score
                     </div>
                     <span className="text-sm font-black text-emerald-600">{data.breakdown.resume.score}/100</span>
                   </div>
                   <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                     <motion.div 
                       initial={{ width: 0 }} 
                       animate={{ width: `${data.breakdown.resume.score}%` }}
                       className="h-full bg-emerald-500"
                       transition={{ duration: 1, delay: 0.4 }}
                     />
                   </div>
                 </div>
               )}
               {data.breakdown.certificate && (
                 <div>
                   <div className="flex justify-between items-end mb-2">
                     <div className="flex items-center gap-2 text-sm font-bold text-gray-700 uppercase md:normal-case lg:normal-case">
                       <Award className="w-4 h-4" /> Certificate Score
                     </div>
                     <span className="text-sm font-black text-amber-600">{data.breakdown.certificate.score}/100</span>
                   </div>
                   <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                     <motion.div 
                       initial={{ width: 0 }} 
                       animate={{ width: `${data.breakdown.certificate.score}%` }}
                       className="h-full bg-amber-500"
                       transition={{ duration: 1, delay: 0.6 }}
                     />
                   </div>
                 </div>
               )}
            </div>
            
            <p className="mt-8 text-xs text-center text-gray-400 font-medium">
               Providing more signals increases your Completeness Bonus (+10%)
            </p>
          </section>

          {/* FLAGS section */}
          <section className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8">
            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2 uppercase tracking-wide">
               <AlertTriangle className="w-5 h-5 text-amber-500" />
               Potential Flags
            </h3>
            <div className="space-y-3">
               {[...(data.breakdown.github?.flags || []), ...(data.breakdown.resume?.flags || [])].map((flag, i) => (
                 <motion.div 
                   key={i}
                   initial={{ opacity: 0, x: 10 }}
                   animate={{ opacity: 1, x: 0 }}
                   transition={{ delay: 0.1 * i }}
                   className="flex items-start gap-3 p-3 rounded-xl bg-amber-50 border border-amber-100"
                 >
                    <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <span className="text-xs font-bold text-amber-800 leading-tight uppercase md:normal-case lg:normal-case">{flag}</span>
                 </motion.div>
               ))}
               {(!data.breakdown.github?.flags?.length && !data.breakdown.resume?.flags?.length) && (
                 <p className="text-gray-400 text-sm text-center py-4">No significant flags detected. Great job!</p>
               )}
            </div>
          </section>
        </div>

        {/* IMPROVEMENT SUGGESTIONS section */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2 uppercase tracking-wide">
               <SparklesIcon className="w-6 h-6 text-yellow-500" />
               Improvement Suggestions
            </h3>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase">
               Priority: High to Low
            </span>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
             {/* Flatten and sort suggestions */}
             {[
               ...(data.breakdown.github?.suggestions || []),
               ...(data.breakdown.resume?.suggestions || [])
             ].sort((a, b) => {
               const priority = { high: 3, medium: 2, low: 1 };
               return (priority[b.impact as keyof typeof priority] || 0) - (priority[a.impact as keyof typeof priority] || 0);
             }).map((s, i) => (
               <SuggestionCard 
                 key={i}
                 area={s.area}
                 tip={s.tip}
                 impact={s.impact}
                 scoreBoost={s.score_boost}
               />
             ))}
          </div>
        </section>

        {/* Bottom Actions */}
        <section className="bg-indigo-900 rounded-3xl p-8 sm:p-12 text-center shadow-2xl shadow-indigo-200 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-6 uppercase tracking-tight">
               Secure Your Score on the Blockchain
            </h2>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
               <button className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-2xl text-base font-bold text-indigo-900 bg-white hover:bg-gray-50 shadow-lg transition-all active:scale-95">
                  <Wallet className="w-5 h-5" />
                  Claim Verification
               </button>
               <button className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-2xl text-base font-bold text-white border-2 border-white/20 hover:bg-white/10 transition-all active:scale-95">
                  <QrCode className="w-5 h-5" />
                  Generate QR Code
               </button>
            </div>
            <button 
               onClick={() => router.push('/submit')}
               className="mt-8 text-indigo-300 hover:text-white text-sm font-bold flex items-center gap-1 mx-auto transition-colors uppercase tracking-widest"
            >
               Analyze Another Signal 
               <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  );
}
