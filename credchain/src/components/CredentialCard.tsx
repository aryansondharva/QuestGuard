'use client';

import { BadgeCheck, Calendar, GraduationCap } from 'lucide-react';
import type { Credential } from '@/lib/supabase';

interface CredentialCardProps {
  credential: Credential;
  onGenerateQR?: () => void;
  onZKVerify?: () => void;
  showActions?: boolean;
}

export default function CredentialCard({
  credential,
  onGenerateQR,
  onZKVerify,
  showActions = true,
}: CredentialCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 group">
      {/* Status Badge */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200">
          <BadgeCheck className="w-4 h-4 text-emerald-500" />
          <span className="text-xs font-semibold text-emerald-700">Verified</span>
        </div>
        <span className="text-xs text-gray-400 font-mono">
          {credential.uid?.slice(0, 10)}...{credential.uid?.slice(-6)}
        </span>
      </div>

      {/* Details */}
      <h3 className="text-lg font-bold text-gray-900 mb-1">{credential.name}</h3>
      
      <div className="space-y-2 mt-3">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <GraduationCap className="w-4 h-4 text-indigo-400" />
          <span>{credential.course}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <BadgeCheck className="w-4 h-4 text-indigo-400" />
          <span>{credential.institute}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <Calendar className="w-4 h-4" />
          <span>{new Date(credential.created_at).toLocaleDateString()}</span>
        </div>
      </div>

      {/* Actions */}
      {showActions && (
        <div className="flex gap-2 mt-5 pt-4 border-t border-gray-100">
          {onGenerateQR && (
            <button
              onClick={onGenerateQR}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-md shadow-indigo-200 hover:shadow-lg transition-all duration-300"
            >
              Generate QR
            </button>
          )}
          {onZKVerify && (
            <button
              onClick={onZKVerify}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-all duration-200"
            >
              ZK Verify
            </button>
          )}
        </div>
      )}
    </div>
  );
}
