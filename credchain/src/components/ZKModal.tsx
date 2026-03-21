'use client';

import { useState } from 'react';
import { ShieldCheck, X, Fingerprint, Lock } from 'lucide-react';

interface ZKModalProps {
  isOpen: boolean;
  onClose: () => void;
  credentialName?: string;
}

export default function ZKModal({ isOpen, onClose, credentialName }: ZKModalProps) {
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);

  const handleVerify = () => {
    setVerifying(true);
    // Simulate ZK proof generation
    setTimeout(() => {
      setVerifying(false);
      setVerified(true);
    }, 2500);
  };

  const handleClose = () => {
    setVerified(false);
    setVerifying(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
              <Lock className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Zero-Knowledge Verification</h3>
              <p className="text-xs text-gray-500">Privacy-preserving proof</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {!verified ? (
          <div className="text-center py-6">
            <div className={`w-24 h-24 mx-auto mb-4 rounded-full flex items-center justify-center ${
              verifying 
                ? 'bg-purple-100 animate-pulse' 
                : 'bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-dashed border-purple-200'
            }`}>
              <Fingerprint className={`w-12 h-12 ${verifying ? 'text-purple-500 animate-spin' : 'text-purple-400'}`} />
            </div>
            
            {verifying ? (
              <>
                <h4 className="text-lg font-bold text-gray-900 mb-2">Generating ZK Proof...</h4>
                <p className="text-sm text-gray-500">
                  Creating a privacy-preserving proof of your credential
                </p>
                <div className="mt-4 flex justify-center gap-1">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="w-2 h-2 rounded-full bg-purple-400 animate-bounce"
                      style={{ animationDelay: `${i * 150}ms` }}
                    />
                  ))}
                </div>
              </>
            ) : (
              <>
                <h4 className="text-lg font-bold text-gray-900 mb-2">Verify Without Revealing Identity</h4>
                <p className="text-sm text-gray-500 mb-6">
                  Prove your {credentialName || 'credential'} is valid without revealing personal details using zero-knowledge proofs
                </p>
                <button
                  onClick={handleVerify}
                  className="px-8 py-3 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 shadow-lg shadow-purple-200 hover:shadow-purple-300 transition-all duration-300"
                >
                  Generate ZK Proof
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="text-center py-6">
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-emerald-100 flex items-center justify-center animate-bounce-subtle">
              <ShieldCheck className="w-12 h-12 text-emerald-500" />
            </div>
            <h4 className="text-lg font-bold text-emerald-700 mb-2">ZK Proof Verified ✅</h4>
            <p className="text-sm text-gray-600 mb-4">
              Credential matches trusted institutions.
              <br />
              <span className="text-emerald-600 font-medium">Identity not revealed.</span>
            </p>
            <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
              <div className="space-y-2 text-sm text-left">
                <div className="flex justify-between">
                  <span className="text-gray-500">Proof Status</span>
                  <span className="text-emerald-600 font-medium">Valid</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Identity Revealed</span>
                  <span className="text-emerald-600 font-medium">No</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Trusted Institution</span>
                  <span className="text-emerald-600 font-medium">Yes</span>
                </div>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="mt-4 px-6 py-2.5 rounded-xl text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all duration-200"
            >
              Close
            </button>
          </div>
        )}

        {/* Footer Note */}
        <p className="text-[10px] text-gray-400 text-center mt-4">
          🔬 Simulated ZK verification for demo purposes
        </p>
      </div>
    </div>
  );
}
