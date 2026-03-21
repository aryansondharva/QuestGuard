'use client';

import { useState, useEffect } from 'react';
import { LayoutDashboard, Plus, ShieldCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Credential } from '@/lib/supabase';
import CredentialCard from '@/components/CredentialCard';
import QRGenerator from '@/components/QRGenerator';
import ZKModal from '@/components/ZKModal';
import Link from 'next/link';

export default function DashboardPage() {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedQR, setSelectedQR] = useState<string | null>(null);
  const [zkModalOpen, setZkModalOpen] = useState(false);
  const [zkCredName, setZkCredName] = useState('');

  useEffect(() => {
    fetchCredentials();
  }, []);

  const fetchCredentials = async () => {
    try {
      const { data, error } = await supabase
        .from('credentials')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCredentials(data || []);
    } catch (err) {
      console.error('Error fetching credentials:', err);
      // Add demo credentials if no data
      setCredentials([
        {
          id: '1',
          user_id: 'demo',
          uid: '0x' + '1234567890abcdef'.repeat(4),
          name: 'John Doe',
          course: 'Computer Science',
          institute: 'MIT',
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateQR = (uid: string) => {
    setSelectedQR(selectedQR === uid ? null : uid);
  };

  const handleZKVerify = (name: string) => {
    setZkCredName(name);
    setZkModalOpen(true);
  };

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <LayoutDashboard className="w-5 h-5 text-indigo-500" />
              <span className="text-sm font-medium text-indigo-600 uppercase tracking-wider">My Quest Profile</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-gray-900 leading-tight">
              Trust Dashboard
            </h1>
            <p className="text-gray-600 mt-1">
              Your verified professional identity and latest AI analysis
            </p>
          </div>
          <Link
            href="/submit"
            className="flex items-center justify-center gap-2 px-6 py-4 rounded-2xl text-base font-bold text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-xl shadow-indigo-200 transition-all duration-300 active:scale-95"
          >
            <Plus className="w-5 h-5" />
            New Analysis
          </Link>
        </div>

        {/* NEW: Trust Score Summary Hero */}
        <section className="bg-white rounded-3xl shadow-xl shadow-indigo-100/30 border border-indigo-100 p-8 mb-10 overflow-hidden relative group">
           <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-indigo-100 transition-colors" />
           <div className="relative z-10 flex flex-col sm:flex-row items-center gap-8">
              <div className="flex-shrink-0">
                 <div className="w-40 h-40 rounded-full bg-indigo-50 flex items-center justify-center border-4 border-white shadow-inner">
                    <div className="text-center">
                       <div className="text-5xl font-black text-indigo-600">78</div>
                       <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Trust Score</div>
                    </div>
                 </div>
              </div>
              <div className="flex-1 text-center sm:text-left">
                 <div className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase tracking-widest mb-3">
                    Tier: Strong
                 </div>
                 <h2 className="text-2xl font-bold text-gray-900 mb-2">Excellent Progress, John!</h2>
                 <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                    Your profile is in the <span className="font-bold text-gray-900">top 15%</span> of developers in your region. Complete your certificate verification to reach <span className="text-indigo-600 font-bold">Exceptional</span> status.
                 </p>
                 <div className="flex flex-wrap gap-3">
                    <Link href="/analysis/latest" className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 group/link transition-colors">
                       View Full Analysis <Plus className="w-3 h-3 group-hover/link:rotate-90 transition-transform" />
                    </Link>
                    <span className="text-gray-300">|</span>
                    <Link href="/analysis/latest#suggestions" className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 transition-colors">
                       Improve Score (+25 pts)
                    </Link>
                 </div>
              </div>
           </div>
        </section>

        <h3 className="text-xl font-black text-gray-900 mb-6 uppercase tracking-tight flex items-center gap-2">
           <ShieldCheck className="w-5 h-5 text-indigo-500" />
           On-Chain Credentials
        </h3>

        {/* Loading */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 animate-pulse">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-6 bg-gray-200 rounded-full w-24" />
                  <div className="h-4 bg-gray-200 rounded w-20" />
                </div>
                <div className="h-5 bg-gray-200 rounded w-40 mb-3" />
                <div className="space-y-2">
                  <div className="h-4 bg-gray-100 rounded w-32" />
                  <div className="h-4 bg-gray-100 rounded w-36" />
                  <div className="h-4 bg-gray-100 rounded w-28" />
                </div>
              </div>
            ))}
          </div>
        ) : credentials.length === 0 ? (
          /* Empty State */
          <div className="text-center py-16 bg-white rounded-2xl shadow-md border border-gray-100">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-indigo-50 flex items-center justify-center">
              <LayoutDashboard className="w-10 h-10 text-indigo-300" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">No Credentials Yet</h3>
            <p className="text-gray-500 mb-6">Issue your first credential to get started</p>
            <Link
              href="/submit"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-purple-600 shadow-lg shadow-indigo-200 transition-all duration-300"
            >
              <Plus className="w-4 h-4" />
              Get Your Trust Score
            </Link>
          </div>
        ) : (
          /* Credentials Grid */
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {credentials.map((cred) => (
                <div key={cred.id}>
                  <CredentialCard
                    credential={cred}
                    onGenerateQR={() => handleGenerateQR(cred.uid)}
                    onZKVerify={() => handleZKVerify(cred.course)}
                  />
                  {/* QR Generator (shown inline) */}
                  {selectedQR === cred.uid && (
                    <div className="mt-4">
                      <QRGenerator uid={cred.uid} onClose={() => setSelectedQR(null)} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mobile FAB */}
        <Link
          href="/submit"
          className="sm:hidden fixed bottom-6 right-6 w-14 h-14 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center shadow-xl shadow-indigo-300 z-40"
        >
          <Plus className="w-6 h-6 text-white" />
        </Link>
      </div>

      {/* ZK Modal */}
      <ZKModal
        isOpen={zkModalOpen}
        onClose={() => setZkModalOpen(false)}
        credentialName={zkCredName}
      />
    </div>
  );
}
