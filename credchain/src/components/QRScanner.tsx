'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, Type, Search } from 'lucide-react';

interface QRScannerProps {
  onScan: (result: string) => void;
}

interface ScannerController {
  stop: () => Promise<void>;
}

export default function QRScanner({ onScan }: QRScannerProps) {
  const [mode, setMode] = useState<'camera' | 'manual'>('camera');
  const [manualUID, setManualUID] = useState('');
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef<HTMLDivElement>(null);
  const html5QrCodeRef = useRef<ScannerController | null>(null);

  useEffect(() => {
    if (mode !== 'camera') return;

    let mounted = true;

    const startScanner = async () => {
      try {
        const { Html5Qrcode } = await import('html5-qrcode');
        
        if (!mounted || !scannerRef.current) return;

        const scanner = new Html5Qrcode('qr-reader');
        html5QrCodeRef.current = scanner;
        setScanning(true);

        await scanner.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          (decodedText) => {
            onScan(decodedText);
            scanner.stop().catch(console.error);
          },
          () => { /* ignore scan failures */ }
        );
      } catch (err) {
        console.error('Camera error:', err);
        setError('Camera access denied or not available. Try manual input.');
        setMode('manual');
      }
    };

    startScanner();

    return () => {
      mounted = false;
      if (html5QrCodeRef.current) {
        html5QrCodeRef.current.stop().catch(() => {});
      }
    };
  }, [mode, onScan]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualUID.trim()) {
      // Extract UID from full URL or use as-is
      const urlMatch = manualUID.match(/verify\/(.+)/);
      const uid = urlMatch ? urlMatch[1] : manualUID.trim();
      onScan(uid.startsWith('http') ? uid : `${window.location.origin}/verify/${uid}`);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Mode Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setMode('camera')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
            mode === 'camera'
              ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-200'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Camera className="w-4 h-4" />
          Camera
        </button>
        <button
          onClick={() => setMode('manual')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
            mode === 'manual'
              ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-200'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Type className="w-4 h-4" />
          Manual
        </button>
      </div>

      {mode === 'camera' ? (
        <div className="relative">
          {/* Scanner Container */}
          <div
            id="qr-reader"
            ref={scannerRef}
            className="rounded-2xl overflow-hidden bg-gray-900"
          />

          {!scanning && !error && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900 rounded-2xl">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-indigo-500/20 flex items-center justify-center animate-pulse">
                  <Camera className="w-8 h-8 text-indigo-400" />
                </div>
                <p className="text-gray-400 text-sm">Starting camera...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-50 rounded-2xl border border-red-200 text-center">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <p className="text-center text-sm text-gray-500 mt-4">
            Point your camera at a QuestGuard QR code
          </p>
        </div>
      ) : (
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Enter Credential UID or Verification URL
            </label>
            <input
              type="text"
              value={manualUID}
              onChange={(e) => setManualUID(e.target.value)}
              placeholder="0x1234... or https://questguard.io/verify/0x..."
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
            />
          </div>
          <button
            type="submit"
            disabled={!manualUID.trim()}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
          >
            <Search className="w-4 h-4" />
            Verify Credential
          </button>
        </form>
      )}
    </div>
  );
}
