import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import Navbar from '@/components/Navbar';
import './globals.css';

export const metadata: Metadata = {
  title: 'MatchOrbit | Inside View Career Platform',
  description:
    'Match candidates to the right jobs by combining candidate intent, job reality, and realistic day-to-day role previews.',
  keywords: [
    'career intelligence',
    'job matching',
    'candidate fit',
    'job reality',
    'inside view',
    'career platform',
    'matchorbit',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=Instrument+Serif:ital@0;1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#f5efe4] text-[#1f1b18] antialiased">
        <Navbar />
        <main className="pt-16">{children}</main>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              borderRadius: '16px',
              background: '#1f1b18',
              color: '#fff7ec',
              fontSize: '14px',
              fontFamily: "'Space Grotesk', sans-serif",
            },
          }}
        />
      </body>
    </html>
  );
}
