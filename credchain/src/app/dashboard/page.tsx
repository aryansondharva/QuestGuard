'use client';

import { useState, useEffect } from 'react';
import { LayoutDashboard, Plus, TrendingUp, Github, FileText, ArrowRight, Clock, Award } from 'lucide-react';
import Link from 'next/link';
import TrustScoreCircle from '@/components/TrustScoreCircle';
import { getStoredAnalyses, getAnalysis, type TrustScoreResponse, getTierColor } from '@/lib/api';
import QRGenerator from '@/components/QRGenerator';

type StoredAnalysis = ReturnType<typeof getStoredAnalyses>[number];

export default function DashboardPage() {
  const [analyses, setAnalyses] = useState<StoredAnalysis[]>([]);
  const [latestAnalysis, setLatestAnalysis] = useState<TrustScoreResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // For MVP, we load from local storage mock history
      const history = getStoredAnalyses();
      setAnalyses(history);

      if (history.length > 0) {
        // Load the full details of the most recent analysis
        const latest = await getAnalysis(history[0].id);
        if (latest) {
          setLatestAnalysis(latest);
        }
      }
    } catch (err) {
      console.error('Error loading dashboard:', err);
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <LayoutDashboard className="w-5 h-5 text-indigo-500" />
              <span className="text-sm font-medium text-indigo-600">Candidate Dashboard</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
              Legacy Analysis History
            </h1>
            <p className="text-gray-600 mt-1">
              Keep track of older trust-score style analyses while the main product shifts toward job-fit matching.
            </p>
          </div>
          <Link
            href="/career-lab"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-lg shadow-indigo-200 transition-all duration-300 hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" />
            Run Career Match
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
            <div className="md:col-span-1 bg-white rounded-3xl shadow-md border border-gray-100 p-8 h-80" />
            <div className="md:col-span-2 bg-white rounded-2xl shadow-md border border-gray-100 p-6 h-80" />
          </div>
        ) : analyses.length === 0 ? (
          /* Empty State */
          <div className="text-center py-16 bg-white rounded-3xl shadow-md border border-gray-100">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-indigo-50 flex items-center justify-center">
              <TrendingUp className="w-10 h-10 text-indigo-300" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">No Analyses Yet</h3>
            <p className="text-gray-500 mb-6 max-w-sm mx-auto">
              Start with the career matching MVP to see fit score, risks, advice, and a realistic role preview.
            </p>
            <Link
              href="/career-lab"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold text-white bg-gradient-to-r from-indigo-500 to-purple-600 shadow-xl shadow-indigo-200 hover:-translate-y-0.5 transition-all"
            >
              Open Career Lab
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Primary Trust Score Display */}
            {latestAnalysis && (
              <div className="md:col-span-1 bg-white rounded-3xl shadow-md border border-gray-100 p-8 flex flex-col items-center justify-center text-center">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-6">Latest Legacy Trust Score</h3>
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
                <h3 className="font-bold text-gray-900">Legacy Analysis History</h3>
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
