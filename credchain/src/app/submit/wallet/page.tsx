'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Wallet, Loader2, ArrowLeft, Search, Database, Globe, Activity, History } from 'lucide-react';
import { analyzeWallet, storeAnalysis } from '@/lib/api';
import Link from 'next/link';
import toast from 'react-hot-toast';
import PersonaSelector, { PersonaType } from '@/components/PersonaSelector';

const loadingMessages = [
  'Resolving ENS domains...',
  'Fetching wallet balance...',
  'Analyzing on-chain activity...',
  'Calculating transaction history...',
  'Computing Trust Score...',
];

export default function WalletSubmitPage() {
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [selectedPersona, setSelectedPersona] = useState<PersonaType | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.trim()) {
      toast.error('Please enter an Ethereum address or ENS name');
      return;
    }

    setLoading(true);
    setLoadingStep(0);

    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
    }, 500);

    try {
      const result = await analyzeWallet(address.trim(), selectedPersona || undefined);
      storeAnalysis(result);
      clearInterval(interval);
      toast.success('Wallet analysis complete!');
      router.push(`/analysis/${result.analysis_id}`);
    } catch (err: any) {
      console.error('Analysis error:', err);
      clearInterval(interval);
      toast.error(err.message || 'Failed to analyze Web3 wallet. Ensure it is a valid EVM address or ENS.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-xl mx-auto px-4 sm:px-6">
        <Link
          href="/submit"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Submit Hub
        </Link>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-50 border border-violet-100 mb-4">
            <Wallet className="w-4 h-4 text-violet-600" />
            <span className="text-sm font-medium text-violet-600">Web3 Identity Analysis</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Analyze Your Wallet
          </h1>
          <p className="text-gray-600">
            Enter your EVM Address or ENS (e.g. vitalik.eth) to verify your on-chain reputation.
          </p>
        </div>

        {/* Form */}
        {!loading ? (
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 sm:p-8">
            <div className="space-y-6">
              <PersonaSelector
                selectedPersona={selectedPersona}
                onPersonaSelect={setSelectedPersona}
              />

              {selectedPersona && (
                <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Wallet Address or ENS
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Database className="w-5 h-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="e.g. 0x... or vitalik.eth"
                        className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all duration-200 text-base"
                        autoFocus
                      />
                    </div>
                  </div>

                  <div className="bg-violet-50 rounded-xl p-4 space-y-3">
                    <h4 className="text-sm font-semibold text-gray-700">What we look at on-chain:</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { icon: Globe, label: 'ENS Resolution' },
                        { icon: Activity, label: 'EVM Activity' },
                        { icon: Database, label: 'Holdings / Balance' },
                        { icon: History, label: 'Transaction Count' },
                      ].map((item) => (
                        <div key={item.label} className="flex items-center gap-2 text-xs text-gray-600">
                          <item.icon className="w-3.5 h-3.5 text-violet-400" />
                          {item.label}
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={!selectedPersona || !address.trim()}
                    className="w-full mt-6 flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-base font-semibold text-white bg-gradient-to-r from-violet-500 to-fuchsia-600 hover:from-violet-600 hover:to-fuchsia-700 shadow-lg shadow-violet-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:-translate-y-0.5"
                  >
                    <Search className="w-5 h-5" />
                    Verify On-Chain Identity
                  </button>
                </div>
              )}
            </div>
          </form>
        ) : (
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-violet-100 flex items-center justify-center">
              <Loader2 className="w-10 h-10 text-violet-600 animate-spin" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Analyzing {address}...</h2>
            <p className="text-sm text-violet-500 font-medium animate-pulse">
              {loadingMessages[loadingStep]}
            </p>
            <div className="mt-8 space-y-3">
               <div className="w-full bg-gray-100 rounded-full h-1.5 mt-4">
                 <div 
                   className="bg-violet-600 h-1.5 rounded-full transition-all duration-500"
                   style={{ width: `${((loadingStep + 1) / loadingMessages.length) * 100}%` }}
                 />
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
