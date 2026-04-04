'use client';

import Link from 'next/link';
import { Shield, QrCode, ArrowRight, ChevronRight, TrendingUp, Brain, Sparkles, BarChart3, FileText } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-purple-50 to-white" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-200/30 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-indigo-100/20 to-purple-100/20 rounded-full blur-3xl" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-32">
          <div className="text-center max-w-3xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 border border-indigo-100 shadow-sm mb-8 animate-in">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              <span className="text-sm font-medium text-gray-600">Inside View Career Platform</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
              Understand the Job
              <br />
              <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Before You Apply
              </span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg sm:text-xl text-gray-600 mb-10 max-w-xl mx-auto">
              Replace vague job descriptions with job reality.
              <br />
              Match it against what the candidate actually wants from work.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/career-lab"
                className="group flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-xl shadow-indigo-200 hover:shadow-indigo-300 transition-all duration-300 hover:-translate-y-0.5"
              >
                Start Career Match
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/submit"
                className="group flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold text-gray-700 bg-white hover:bg-gray-50 border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5"
              >
                Explore Legacy Tools
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/career-lab"
                className="group flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5"
              >
                Try the MVP
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="bg-white border-y border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: '100+', label: 'Jobs many candidates apply to blindly', color: 'text-red-500' },
              { value: '1000+', label: 'Resumes recruiters skim per role', color: 'text-amber-500' },
              { value: '0-100', label: 'Fit score range', color: 'text-indigo-500' },
              { value: '5 Days', label: 'Role simulation in plain English', color: 'text-emerald-500' },
            ].map((stat) => (
              <div key={stat.label}>
                <div className={`text-3xl font-extrabold ${stat.color} mb-1`}>{stat.value}</div>
                <div className="text-xs text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Why This Matters
          </h2>
          <p className="text-gray-600 max-w-lg mx-auto">
            Discovery is easy. Understanding whether a job is right for you is still broken.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Brain,
              title: 'Candidate Intelligence',
              description: 'We turn messy candidate answers into real signals about speed, ownership, structure, risk, and growth goals.',
              gradient: 'from-indigo-500 to-purple-600',
              shadow: 'shadow-indigo-200',
            },
            {
              icon: TrendingUp,
              title: 'Fit Reasoning',
              description: 'The platform explains why a role fits, where it can go wrong, and what mismatch risks are hiding behind the job description.',
              gradient: 'from-emerald-500 to-teal-500',
              shadow: 'shadow-emerald-200',
            },
            {
              icon: Shield,
              title: 'Job Reality',
              description: 'Instead of generic JDs, we simulate what the actual week may look like so candidates can decide with more clarity.',
              gradient: 'from-purple-500 to-pink-500',
              shadow: 'shadow-purple-200',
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
              The new MVP flow is about decision intelligence, not resume volume
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                icon: FileText,
                title: 'Express',
                description: 'Candidates describe what they want, what frustrates them, and what kind of environment they are trying to move into.',
              },
              {
                step: '02',
                icon: BarChart3,
                title: 'Decode',
                description: 'The system extracts behavior, preferences, contradictions, and growth intent from raw candidate language.',
              },
              {
                step: '03',
                icon: Brain,
                title: 'Match',
                description: 'We compare candidate behavior with company speed, ownership expectations, and job reality.',
              },
              {
                step: '04',
                icon: QrCode,
                title: 'Preview',
                description: 'Candidates see fit score, mismatch risks, honest advice, and a realistic weekly simulation before they apply.',
              },
            ].map((item, i) => (
              <div key={item.step} className="relative">
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6 hover:bg-white/10 transition-all duration-300 h-full">
                  <div className="text-4xl font-extrabold text-indigo-500/30 mb-3">{item.step}</div>
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center mb-3">
                    <item.icon className="w-5 h-5 text-indigo-400" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{item.description}</p>
                </div>
                {i < 3 && (
                  <div className="hidden md:block absolute top-1/2 -right-3 transform -translate-y-1/2 z-10">
                    <ChevronRight className="w-5 h-5 text-indigo-500/50" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Signals Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            What We Compare
          </h2>
          <p className="text-gray-600 max-w-lg mx-auto">
            Candidate intent meets job reality in one decision flow
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Brain,
              title: 'Candidate Intent',
              weight: 'Signals',
              items: ['Why they want to switch', 'What frustrates them today', 'Ownership, speed, and work style preference', 'Risk appetite and growth goals'],
              gradient: 'from-gray-800 to-gray-900',
            },
            {
              icon: FileText,
              title: 'Job Reality',
              weight: 'Role',
              items: ['Decision speed and operating style', 'Execution vs coordination load', 'Ownership level and ambiguity', 'Weekly work simulation'],
              gradient: 'from-blue-600 to-indigo-700',
            },
            {
              icon: Shield,
              title: 'Decision Output',
              weight: 'Match',
              items: ['Fit score by environment', 'Match reasoning in plain language', 'Mismatch risks and contradiction flags', 'Career advice before applying'],
              gradient: 'from-purple-600 to-pink-600',
            },
          ].map((signal) => (
            <div key={signal.title} className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">
              <div className={`bg-gradient-to-r ${signal.gradient} p-5 flex items-center justify-between`}>
                <div className="flex items-center gap-3">
                  <signal.icon className="w-6 h-6 text-white" />
                  <h3 className="text-lg font-bold text-white">{signal.title}</h3>
                </div>
                <span className="text-white/80 text-sm font-medium">{signal.weight}</span>
              </div>
              <ul className="p-5 space-y-3">
                {signal.items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-gray-600">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl p-8 sm:p-12 text-center shadow-2xl shadow-indigo-200">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to See the Inside View?
          </h2>
          <p className="text-indigo-100 mb-8 max-w-md mx-auto">
            Start with a candidate response and a company description. The platform will tell you whether the job is likely to fit in the real world.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/career-lab"
              className="group flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold text-indigo-600 bg-white hover:bg-gray-50 shadow-lg transition-all duration-300 hover:-translate-y-0.5"
            >
              <BarChart3 className="w-5 h-5" />
              Open Career Lab
            </Link>
            <Link
              href="/submit"
              className="group flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold text-white border-2 border-white/30 hover:bg-white/10 transition-all duration-300 hover:-translate-y-0.5"
            >
              <QrCode className="w-5 h-5" />
              Legacy Tools
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-sm text-gray-500">
            © 2026 Inside View Career Platform — Career matching through behavior, job reality, and role simulation
          </p>
        </div>
      </footer>
    </div>
  );
}
