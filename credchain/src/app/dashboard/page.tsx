'use client';

import { useState, useEffect } from 'react';
import { LayoutDashboard, Plus } from 'lucide-react';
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
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <LayoutDashboard className="w-5 h-5 text-indigo-500" />
              <span className="text-sm font-medium text-indigo-600">Worker Dashboard</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
              My Credentials
            </h1>
            <p className="text-gray-600 mt-1">
              View and share your verified credentials
            </p>
          </div>
          <Link
            href="/issuer"
            className="hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-lg shadow-indigo-200 transition-all duration-300"
          >
            <Plus className="w-4 h-4" />
            New Credential
          </Link>
        </div>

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
              href="/issuer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-purple-600 shadow-lg shadow-indigo-200 transition-all duration-300"
            >
              <Plus className="w-4 h-4" />
              Issue a Credential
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
          href="/issuer"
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
