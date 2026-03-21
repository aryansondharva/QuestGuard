'use client';

import { QRCodeSVG } from 'qrcode.react';
import { Copy, Check, ExternalLink } from 'lucide-react';
import { useState } from 'react';

interface QRGeneratorProps {
  uid: string;
  onClose?: () => void;
}

export default function QRGenerator({ uid, onClose }: QRGeneratorProps) {
  const [copied, setCopied] = useState(false);
  const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL || window.location.origin}/verify/${uid}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(verifyUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-900">Credential QR Code</h3>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors text-xl leading-none"
          >
            ×
          </button>
        )}
      </div>

      {/* QR Code */}
      <div className="flex justify-center p-6 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl mb-4">
        <div className="bg-white p-4 rounded-xl shadow-md">
          <QRCodeSVG
            value={verifyUrl}
            size={200}
            level="H"
            includeMargin={false}
            fgColor="#4338ca"
          />
        </div>
      </div>

      {/* URL */}
      <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl mb-3">
        <code className="text-xs text-gray-600 truncate flex-1">{verifyUrl}</code>
        <button
          onClick={handleCopy}
          className="flex-shrink-0 p-2 rounded-lg hover:bg-gray-200 transition-colors"
        >
          {copied ? (
            <Check className="w-4 h-4 text-emerald-500" />
          ) : (
            <Copy className="w-4 h-4 text-gray-400" />
          )}
        </button>
      </div>

      {/* Actions */}
      <a
        href={verifyUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-all duration-200"
      >
        <ExternalLink className="w-4 h-4" />
        Open Verification Page
      </a>

      <p className="text-xs text-gray-400 text-center mt-3">
        Scan this QR code to verify the credential on-chain
      </p>
    </div>
  );
}
