'use client';

import { useState, useEffect } from 'react';
import { LayoutDashboard, Plus, TrendingUp, Github, FileText, ArrowRight, Clock, Award, ShieldCheck, Sparkles, Hexagon } from 'lucide-react';
import Link from 'next/link';
import TrustScoreCircle from '@/components/TrustScoreCircle';
import { getStoredAnalyses, getAnalysis, type TrustScoreResponse, getTierColor, type Suggestion } from '@/lib/api';
import QRGenerator from '@/components/QRGenerator';
import toast from 'react-hot-toast';

import Skeleton from '@/components/Skeleton';

export default function DashboardPage() {
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [latestAnalysis, setLatestAnalysis] = useState<TrustScoreResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState(false);
  const [referralBoost, setReferralBoost] = useState(0);
  const [showReferralInput, setShowReferralInput] = useState(false);
  const [referralCode, setReferralCode] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const history = getStoredAnalyses();
      setAnalyses(history);

      if (history.length > 0) {
        const latest = await getAnalysis(history[0].id);
        if (latest) {
          setLatestAnalysis(latest);
        }
      }
    } catch (err) {
      console.error('Error loading dashboard:', err);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type: string) => {
    if (type === 'github') return <Github className="w-5 h-5" />;
    if (type === 'resume') return <FileText className="w-5 h-5" />;
    return <Award className="w-5 h-5" />;
  };

  const applyReferral = () => {
    if (referralCode.length > 3) {
      setReferralBoost(10);
      setShowReferralInput(false);
    }
  };

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <LayoutDashboard className="w-5 h-5 text-indigo-500" />
              <span className="text-sm font-medium text-indigo-600 uppercase tracking-widest">Candidate Dashboard</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight">
              My Trust Profile
            </h1>
            <p className="text-gray-600 mt-2">
              Manage your verified credentials and hiring Trust Score
            </p>
          </div>
          <Link
            href="/submit"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl text-base font-bold text-white bg-gray-900 hover:bg-black shadow-2xl shadow-gray-200 transition-all duration-300 hover:-translate-y-1"
          >
            <Plus className="w-5 h-5" />
            New Analysis
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-4 space-y-4">
              <Skeleton className="h-[450px] w-full rounded-[2.5rem]" />
            </div>
            <div className="md:col-span-8 space-y-8">
               <div className="grid grid-cols-2 gap-4">
                  <Skeleton className="h-32 w-full rounded-3xl" />
                  <Skeleton className="h-32 w-full rounded-3xl" />
               </div>
               <Skeleton className="h-64 w-full rounded-3xl" />
            </div>
          </div>
        ) : analyses.length === 0 ? (
          /* Empty State */
          <div className="text-center py-20 bg-white rounded-[3rem] shadow-xl shadow-indigo-100/40 border border-indigo-50 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 blur-3xl opacity-50" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-50 rounded-full -ml-16 -mb-16 blur-3xl opacity-50" />
            
            <div className="relative">
              <div className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center rotate-3 border border-indigo-100 shadow-inner">
                <Award className="w-12 h-12 text-indigo-500 -rotate-3" />
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-3">Your Journey Starts Here</h3>
              <p className="text-gray-500 mb-8 max-w-sm mx-auto leading-relaxed">
                You haven&apos;t generated any trust signals yet. Analyze your first signal to see where you stand in the talent market.
              </p>
              <Link
                href="/submit"
                className="inline-flex items-center gap-2 px-10 py-5 rounded-2xl text-base font-bold text-white bg-gradient-to-r from-indigo-600 to-indigo-800 shadow-2xl shadow-indigo-200 hover:-translate-y-1 transition-all duration-300"
              >
                Analyze My First Signal
                <ArrowRight className="w-5 h-5 ml-1" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Sidebar: Score Overview */}
            <div className="md:col-span-4 lg:col-span-4">
              {latestAnalysis && (
                <div className="bg-white rounded-[2.5rem] shadow-xl shadow-indigo-50 border border-gray-100 p-8 flex flex-col items-center text-center sticky top-24">
                  <div className="mb-6 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-indigo-400">
                    <TrendingUp className="w-3 h-3" />
                    Overall Trust Score
                  </div>
                  
                  <TrustScoreCircle
                    score={latestAnalysis.trust_score}
                    tier={latestAnalysis.tier}
                    size="lg"
                  />
                  
                  <div className="mt-8 w-full flex flex-col gap-3">
                    <Link
                      href={`/analysis/${latestAnalysis.analysis_id}`}
                      className="w-full py-4 rounded-2xl text-sm font-bold text-white bg-gray-900 hover:bg-black transition-all shadow-lg shadow-gray-200"
                    >
                      View Full Report
                    </Link>
                    <button
                      onClick={() => setShowQR(!showQR)}
                      className="w-full py-4 rounded-2xl text-sm font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-all border border-indigo-100"
                    >
                      {showQR ? 'Hide QR Profile' : 'Share verified QR'}
                    </button>
                  </div>

                  {showQR && (
                    <div className="mt-6 w-full animate-in zoom-in-95 duration-200">
                      <QRGenerator
                        uid={JSON.stringify({
                          trustScore: latestAnalysis.trust_score,
                          tier: latestAnalysis.tier,
                          issuedAt: Math.floor(Date.now() / 1000)
                        })}
                        onClose={() => setShowQR(false)}
                      />
                    </div>
                  )}

                  <div className="mt-10 pt-8 border-t border-gray-50 w-full text-left">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Quick Stats</h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Analyses run</span>
                        <span className="text-sm font-bold text-gray-900">{analyses.length}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Latest tier</span>
                        <span className="text-sm font-bold capitalize" style={{ color: getTierColor(latestAnalysis.tier) }}>{latestAnalysis.tier}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Main Content: Verification & History */}
            <div className="md:col-span-8 lg:col-span-8 space-y-8">
              {/* Verification Status Card */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-emerald-100 flex items-center gap-4 group hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 mb-0.5">Verified on Chain</h4>
                    <p className="text-xs text-gray-500">Your latest score is secured on Sepolia</p>
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-6 shadow-sm border border-indigo-100 flex items-center gap-4 group hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-500 group-hover:scale-110 transition-transform">
                    <Hexagon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 mb-0.5">EAS Attestation</h4>
                    <p className="text-xs text-gray-500">Scan QR to verify authenticity anywhere</p>
                  </div>
                </div>
              </div>

              {/* Insights / Suggestions Preview */}
              {latestAnalysis && latestAnalysis.top_suggestions && latestAnalysis.top_suggestions.length > 0 && (
                <div className="bg-gradient-to-br from-gray-900 to-indigo-950 rounded-[2rem] p-8 text-white relative overflow-hidden shadow-2xl shadow-indigo-200">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16" />
                  <div className="relative">
                    <div className="flex items-center gap-2 mb-6">
                      <Sparkles className="w-5 h-5 text-indigo-400" />
                      <h3 className="text-lg font-bold tracking-tight">AI Improvement Insights</h3>
                    </div>
                    
                    <div className="space-y-4">
                      {latestAnalysis.top_suggestions.slice(0, 2).map((suggestion: Suggestion, i: number) => (
                        <div key={i} className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                          <div className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 bg-indigo-400`} />
                          <div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-300 block mb-1">{suggestion.area}</span>
                            <p className="text-sm text-indigo-50 leading-relaxed font-medium">{suggestion.tip}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <Link
                      href={`/analysis/${latestAnalysis.analysis_id}`}
                      className="inline-flex items-center gap-2 mt-8 text-sm font-bold text-indigo-300 hover:text-white transition-colors group"
                    >
                      See all suggestions
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-all" />
                    </Link>
                  </div>
                </div>
              )}

              {/* Analysis History */}
              <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <h3 className="font-bold text-gray-900 tracking-tight">History</h3>
                  </div>
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1 rounded-full">
                    {analyses.length} Records
                  </span>
                </div>
                
                <div className="divide-y divide-gray-50">
                  {analyses.map((analysis: any) => (
                    <Link
                      key={analysis.id}
                      href={`/analysis/${analysis.id}`}
                      className="block p-8 hover:bg-gray-50/80 transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-6">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110 ${
                            analysis.type === 'github' ? 'bg-gray-100 text-gray-700' :
                            analysis.type === 'resume' ? 'bg-blue-100 text-blue-600' :
                            'bg-indigo-100 text-indigo-600'
                          }`}>
                            {getTypeIcon(analysis.type)}
                          </div>
                          <div>
                            <div className="flex items-center gap-3 mb-1.5">
                              <h4 className="font-bold text-gray-900 capitalize tracking-tight">
                                {analysis.type} Analysis
                              </h4>
                              <span
                                className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest text-white shadow-sm"
                                style={{ backgroundColor: getTierColor(analysis.tier) }}
                              >
                                {analysis.tier}
                              </span>
                            </div>
                            <p className="text-xs text-gray-400 font-medium">
                              {new Date(analysis.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <div className="text-2xl font-black text-gray-900 tracking-tighter">
                              {analysis.trust_score}
                            </div>
                            <div className="text-[9px] text-gray-400 font-black uppercase tracking-widest">Trust Score</div>
                          </div>
                          <div className="w-10 h-10 rounded-full border border-gray-100 flex items-center justify-center text-gray-300 group-hover:text-indigo-500 group-hover:border-indigo-100 group-hover:bg-indigo-50 transition-all">
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            {/* End of md:col-span-2 space-y-6 wrapper */}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
