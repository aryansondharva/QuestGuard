'use client';

import { useRouter } from 'next/navigation';
import { ScanLine } from 'lucide-react';
import QRScanner from '@/components/QRScanner';

export default function ScanPage() {
  const router = useRouter();

  const handleScan = (result: string) => {
    // Extract UID from URL if it's a full URL
    const urlMatch = result.match(/verify\/([a-fA-F0-9x]+)/);
    if (urlMatch) {
      router.push(`/verify/${urlMatch[1]}`);
    } else if (result.startsWith('0x')) {
      router.push(`/verify/${result}`);
    } else {
      // If it's a full URL, navigate to it
      try {
        const url = new URL(result);
        router.push(url.pathname);
      } catch {
        router.push(`/verify/${result}`);
      }
    }
  };

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-lg mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-100 mb-4">
            <ScanLine className="w-4 h-4 text-indigo-500" />
            <span className="text-sm font-medium text-indigo-600">QR Scanner</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Scan a Credential
          </h1>
          <p className="text-gray-600">
            Point your camera at a CredChain QR code to verify a credential
          </p>
        </div>

        {/* Scanner */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
          <QRScanner onScan={handleScan} />
        </div>

        {/* Info */}
        <div className="mt-6 bg-indigo-50 rounded-2xl p-4 border border-indigo-100">
          <h3 className="text-sm font-semibold text-indigo-700 mb-2">How it works</h3>
          <ol className="text-sm text-indigo-600 space-y-1 list-decimal list-inside">
            <li>Scan the QR code on a credential</li>
            <li>We&apos;ll fetch the attestation from the blockchain</li>
            <li>See the verified credential details instantly</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
