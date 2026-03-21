'use client';

import { CheckCircle2, XCircle, Hexagon } from 'lucide-react';

interface VerificationBadgeProps {
  verified: boolean;
  large?: boolean;
}

export default function VerificationBadge({ verified, large = false }: VerificationBadgeProps) {
  if (large) {
    return (
      <div className={`flex flex-col items-center gap-4 p-8 rounded-3xl ${
        verified
          ? 'bg-gradient-to-br from-emerald-50 to-green-50 border-2 border-emerald-200'
          : 'bg-gradient-to-br from-red-50 to-rose-50 border-2 border-red-200'
      }`}>
        <div className={`w-20 h-20 rounded-full flex items-center justify-center ${
          verified
            ? 'bg-emerald-100 animate-bounce-subtle'
            : 'bg-red-100'
        }`}>
          {verified ? (
            <CheckCircle2 className="w-12 h-12 text-emerald-500" />
          ) : (
            <XCircle className="w-12 h-12 text-red-500" />
          )}
        </div>
        <div className="text-center">
          <h2 className={`text-2xl font-bold ${verified ? 'text-emerald-700' : 'text-red-700'}`}>
            {verified ? 'Credential Verified' : 'Invalid Credential'}
          </h2>
          <p className={`text-sm mt-1 ${verified ? 'text-emerald-600' : 'text-red-600'}`}>
            {verified
              ? 'This credential has been verified on the blockchain'
              : 'This credential could not be verified'}
          </p>
        </div>
        {verified && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-emerald-200 shadow-sm">
            <Hexagon className="w-4 h-4 text-purple-500" />
            <span className="text-xs font-medium text-gray-600">Verified on Polygon</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full ${
      verified
        ? 'bg-emerald-50 border border-emerald-200'
        : 'bg-red-50 border border-red-200'
    }`}>
      {verified ? (
        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
      ) : (
        <XCircle className="w-4 h-4 text-red-500" />
      )}
      <span className={`text-xs font-semibold ${verified ? 'text-emerald-700' : 'text-red-700'}`}>
        {verified ? 'Verified' : 'Invalid'}
      </span>
    </div>
  );
}
