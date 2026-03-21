'use client';

import Link from 'next/link';
import { Shield, QrCode, Lock, ArrowRight, ChevronRight, CheckCircle2, Hexagon } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-purple-50 to-white" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-200/30 rounded-full blur-3xl" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-32">
          <div className="text-center max-w-3xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 border border-indigo-100 shadow-sm mb-8">
              <Hexagon className="w-4 h-4 text-indigo-500" />
              <span className="text-sm font-medium text-gray-600">Powered by Polygon & EAS</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
              Know Your Hiring
              <br />
              <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Trust Score
              </span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg sm:text-xl text-gray-600 mb-10 max-w-xl mx-auto">
              AI analyzes your GitHub, resume, and certificates.
              <br />
              Blockchain makes it tamper-proof. QR works offline.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/submit"
                className="group flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-xl shadow-indigo-200 hover:shadow-indigo-300 transition-all duration-300 hover:-translate-y-0.5"
              >
                Get Your Trust Score
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/scan"
                className="group flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold text-gray-700 bg-white hover:bg-gray-50 border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5"
              >
                Verify Someone
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Why QuestGuard?
          </h2>
          <p className="text-gray-600 max-w-lg mx-auto">
            A trust layer for credentials that eliminates fraud and empowers transparency
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Hexagon,
              title: 'AI Trust Score',
              description: 'Multi-signal analysis of your GitHub, resume, and certificates scores your profile.',
              gradient: 'from-emerald-500 to-teal-500',
              shadow: 'shadow-emerald-200',
              bg: 'bg-emerald-50',
            },
            {
              icon: Shield,
              title: 'Improvement Coach',
              description: 'Not just scoring — we tell you exactly HOW to improve your profile for top roles.',
              gradient: 'from-indigo-500 to-purple-600',
              shadow: 'shadow-indigo-200',
              bg: 'bg-indigo-50',
            },
            {
              icon: Lock,
              title: 'Blockchain Verified',
              description: 'Tamper-proof score on Polygon, verifiable via QR code even without internet.',
              gradient: 'from-purple-500 to-pink-500',
              shadow: 'shadow-purple-200',
              bg: 'bg-purple-50',
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="group bg-white rounded-2xl shadow-md hover:shadow-xl border border-gray-100 p-6 transition-all duration-300 hover:-translate-y-1"
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center shadow-lg ${feature.shadow} mb-5 group-hover:scale-110 transition-transform duration-300`}>
                <feature.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-gradient-to-br from-gray-900 to-indigo-950 py-16 sm:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              How It Works
            </h2>
            <p className="text-gray-400 max-w-lg mx-auto">
              Three simple steps to verified credentials
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Issue',
                description: 'Institutions issue credentials on-chain using EAS attestations on Polygon.',
              },
              {
                step: '02',
                title: 'Share',
                description: 'Workers share a QR code that links directly to their verified credential.',
              },
              {
                step: '03',
                title: 'Verify',
                description: 'Employers scan the QR and see instant blockchain verification. No intermediary.',
              },
            ].map((item, i) => (
              <div key={item.step} className="relative">
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6 hover:bg-white/10 transition-all duration-300">
                  <div className="text-5xl font-extrabold text-indigo-500/30 mb-4">{item.step}</div>
                  <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{item.description}</p>
                </div>
                {i < 2 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                    <ChevronRight className="w-6 h-6 text-indigo-500/50" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl p-8 sm:p-12 text-center shadow-2xl shadow-indigo-200">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to Verify?
          </h2>
          <p className="text-indigo-100 mb-8 max-w-md mx-auto">
            Join the future of trustworthy credentials. Issue, share, and verify — all on-chain.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/submit"
              className="group flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold text-indigo-600 bg-white hover:bg-gray-50 shadow-lg transition-all duration-300 hover:-translate-y-0.5"
            >
              <CheckCircle2 className="w-5 h-5" />
              Get Your Trust Score
            </Link>
            <Link
              href="/scan"
              className="group flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold text-white border-2 border-white/30 hover:bg-white/10 transition-all duration-300 hover:-translate-y-0.5"
            >
              <QrCode className="w-5 h-5" />
              Scan & Verify
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-sm text-gray-500">
            © 2026 QuestGuard — Built with Next.js, Supabase & Polygon EAS
          </p>
        </div>
      </footer>
    </div>
  );
}
