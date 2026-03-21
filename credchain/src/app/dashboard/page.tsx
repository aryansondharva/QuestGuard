'use client';

import { useState, useEffect } from 'react';
import { LayoutDashboard, Plus, TrendingUp, Github, FileText, ArrowRight, Clock, Award } from 'lucide-react';
import Link from 'next/link';
import TrustScoreCircle from '@/components/TrustScoreCircle';
import { getStoredAnalyses, getAnalysis, type TrustScoreResponse, getTierColor } from '@/lib/api';
import QRGenerator from '@/components/QRGenerator';
import toast from 'react-hot-toast';

import Skeleton from '@/components/Skeleton';

export default function DashboardPage() {
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [latestAnalysis, setLatestAnalysis] = useState<TrustScoreResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState(false);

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

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <LayoutDashboard className="w-5 h-5 text-indigo-500" />
              <span className="text-sm font-medium text-indigo-600">Candidate Dashboard</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
              My Profile
            </h1>
            <p className="text-gray-600 mt-2">
              Track your verified credentials and hiring Trust Score
            </p>
          </div>
          <Link
            href="/submit"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold text-white bg-gray-900 hover:bg-black shadow-xl shadow-gray-200 transition-all duration-300 hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" />
            New Analysis
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-1 space-y-4">
              <Skeleton className="h-80 w-full rounded-[2rem]" />
            </div>
            <div className="md:col-span-2 space-y-4">
               <Skeleton className="h-20 w-full rounded-2xl" />
               <Skeleton className="h-64 w-full rounded-2xl" />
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Primary Trust Score Display */}
            {latestAnalysis && (
              <div className="md:col-span-1 bg-white rounded-3xl shadow-md border border-gray-100 p-8 flex flex-col items-center justify-center text-center">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-6">Current Trust Score</h3>
                <TrustScoreCircle
                  score={latestAnalysis.trust_score}
                  tier={latestAnalysis.tier}
                  size="md"
                />
                
                <div className="mt-8 w-full flex flex-col gap-3">
                  <Link
                    href={`/analysis/${latestAnalysis.analysis_id}`}
                    className="w-full py-3 rounded-xl text-sm font-semibold text-white bg-gray-900 hover:bg-black transition-colors"
                  >
                    View Full Report
                  </Link>
                  <button
                    onClick={() => setShowQR(!showQR)}
                    className="w-full py-3 rounded-xl text-sm font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors"
                  >
                    {showQR ? 'Hide QR Code' : 'Share QR Code'}
                  </button>
                </div>

                {showQR && (
                  <div className="mt-6 w-full">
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
              </div>
            )}

            {/* History List */}
            <div className="md:col-span-2 bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-2">
                <Clock className="w-5 h-5 text-gray-400" />
                <h3 className="font-bold text-gray-900">Analysis History</h3>
              </div>
              
              <div className="divide-y divide-gray-50">
                {analyses.map((analysis) => (
                  <Link
                    key={analysis.id}
                    href={`/analysis/${analysis.id}`}
                    className="block p-6 hover:bg-gray-50 transition-colors group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                          analysis.type === 'github' ? 'bg-gray-100 text-gray-700' :
                          analysis.type === 'resume' ? 'bg-blue-100 text-blue-600' :
                          'bg-purple-100 text-purple-600'
                        }`}>
                          {getTypeIcon(analysis.type)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-gray-900 capitalize">
                              {analysis.type} Analysis
                            </h4>
                            <span
                              className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-white"
                              style={{ backgroundColor: getTierColor(analysis.tier) }}
                            >
                              {analysis.tier}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500">
                            {new Date(analysis.created_at).toLocaleDateString()} at {new Date(analysis.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-2xl font-black text-gray-900">
                            {analysis.trust_score}
                          </div>
                          <div className="text-[10px] text-gray-400 font-medium uppercase">Score</div>
                        </div>
                        <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
