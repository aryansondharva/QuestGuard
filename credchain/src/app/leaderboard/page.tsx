'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Trophy, Medal, ShieldCheck, Github, FileText, Wallet,
  TrendingUp, Crown, Sparkles, ExternalLink, GraduationCap,
  Briefcase, Users, ArrowRight, ChevronUp, ChevronDown
} from 'lucide-react';


type Candidate = {
  id: string;
  name: string;
  trust_score: number;
  tier: string;
  persona: string;
  signals: string[];
  delta?: number; // score change (simulated)
  github?: string;
};

const MOCK_GLOBAL: Candidate[] = [
  { id: 'lb-1', name: 'Alex Rivera',   trust_score: 96, tier: 'Exceptional', persona: 'industry', signals: ['github','resume','wallet'], delta: +3, github: 'alexrivera' },
  { id: 'lb-2', name: 'Priya Menon',  trust_score: 93, tier: 'Exceptional', persona: 'mentor',   signals: ['github','wallet'],          delta: +1, github: 'priyam' },
  { id: 'lb-3', name: 'Marcus Todd',  trust_score: 91, tier: 'Exceptional', persona: 'industry', signals: ['github','resume','wallet'], delta: 0,  github: 'mtodd' },
  { id: 'lb-4', name: 'Sarah Chen',   trust_score: 88, tier: 'Strong',      persona: 'student',  signals: ['github','resume'],          delta: +5, github: 'schen_dev' },
  { id: 'lb-5', name: 'Rohan Patel',  trust_score: 85, tier: 'Strong',      persona: 'student',  signals: ['github','resume','wallet'], delta: +2, github: 'rohanp' },
  { id: 'lb-6', name: 'Zara Kim',     trust_score: 82, tier: 'Strong',      persona: 'mentor',   signals: ['github','wallet'],          delta: -1, github: 'zarakim' },
  { id: 'lb-7', name: 'Dev Sharma',   trust_score: 79, tier: 'Strong',      persona: 'student',  signals: ['github'],                   delta: +4, github: 'devsharma' },
  { id: 'lb-8', name: 'Nina Okonkwo', trust_score: 74, tier: 'Moderate',    persona: 'industry', signals: ['resume','wallet'],          delta: +1 },
  { id: 'lb-9', name: 'Luis Herrera', trust_score: 71, tier: 'Moderate',    persona: 'mentor',   signals: ['github','resume'],          delta: 0 },
  { id: 'lb-10',name: 'Ayasha Gupta', trust_score: 68, tier: 'Moderate',    persona: 'student',  signals: ['resume'],                   delta: +3 },
];

const PERSONA_TABS = [
  { key: 'all',      label: 'All',      icon: Trophy },
  { key: 'student',  label: 'Students', icon: GraduationCap },
  { key: 'industry', label: 'Engineers',icon: Briefcase },
  { key: 'mentor',   label: 'Mentors',  icon: Users },
];

const tierColor: Record<string, string> = {
  Exceptional: 'text-indigo-600 bg-indigo-50 border-indigo-100',
  Strong:      'text-emerald-600 bg-emerald-50 border-emerald-100',
  Moderate:    'text-amber-600  bg-amber-50  border-amber-100',
  Developing:  'text-gray-500   bg-gray-50   border-gray-100',
};

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return (
    <div className="w-10 h-10 rounded-2xl bg-amber-400 flex items-center justify-center shadow-lg shadow-amber-200">
      <Crown className="w-5 h-5 text-white" />
    </div>
  );
  if (rank === 2) return (
    <div className="w-10 h-10 rounded-2xl bg-slate-300 flex items-center justify-center shadow-lg shadow-slate-200">
      <Medal className="w-5 h-5 text-white" />
    </div>
  );
  if (rank === 3) return (
    <div className="w-10 h-10 rounded-2xl bg-amber-700 flex items-center justify-center shadow-lg shadow-amber-100">
      <Medal className="w-5 h-5 text-white" />
    </div>
  );
  return (
    <div className="w-10 h-10 rounded-2xl bg-gray-100 flex items-center justify-center">
      <span className="text-sm font-black text-gray-500">#{rank}</span>
    </div>
  );
}

export default function LeaderboardPage() {
  const [tab, setTab]             = useState('all');
  const [candidates, setCandidates] = useState<Candidate[]>([]);

  useEffect(() => {
    const real: Candidate[] = [];

    if (typeof window !== 'undefined') {
      // Scan EVERY key in localStorage for full analysis objects
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key?.startsWith('questguard_analysis_')) continue;

        try {
          const full = JSON.parse(localStorage.getItem(key) || '');
          if (!full?.analysis_id || typeof full.trust_score !== 'number') continue;

          const bd = full.breakdown || {};

          // Signals
          const signals = Object.keys(bd).filter((k) => !!bd[k]);

          // Name: derive from stored fields
          const ghUser    = bd.github?.metrics?.username || bd.github?.metrics?.login;
          const ensName   = bd.wallet?.metrics?.ens_name;
          const walletAddr= bd.wallet?.metrics?.address;
          const name: string =
            (full.name && full.name !== 'Trust Score' ? full.name : null)
            ?? ensName
            ?? ghUser
            ?? (walletAddr ? `${String(walletAddr).slice(0, 6)}…${String(walletAddr).slice(-4)}` : null)
            ?? 'Anonymous';

          real.push({
            id:          full.analysis_id,
            name,
            trust_score: full.trust_score,
            tier:        full.tier,
            persona:     full.persona_type || 'student',
            signals,
            delta:       0,
            github:      ghUser,
          });
        } catch {
          // skip corrupted entries
        }
      }
    }

    // Sort real data descending by score
    real.sort((a, b) => b.trust_score - a.trust_score);

    // Only pad with mock data if fewer than 5 real entries exist
    const filler = real.length < 5 ? MOCK_GLOBAL.slice(0, 10 - real.length) : [];
    const merged = [...real, ...filler]
      .sort((a, b) => b.trust_score - a.trust_score)
      .slice(0, 20);

    setCandidates(merged);
  }, []);


  const filtered = tab === 'all'
    ? candidates
    : candidates.filter((c) => c.persona === tab);

  const top3 = filtered.slice(0, 3);

  return (
    <div className="min-h-screen bg-[#f8faff] py-12 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">

        {/* ── Header ── */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-100 mb-4">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">Live · Global Board</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tight mb-3">
            Trust Leaderboard
          </h1>
          <p className="text-gray-500 max-w-md mx-auto text-sm">
            The most credible, blockchain-verified developers on QuestGuard — ranked by Trust Score.
          </p>
        </div>

        {/* ── Podium (Top 3) ── */}
        {top3.length >= 3 && (
          <div className="grid grid-cols-3 gap-4 mb-10 items-end">
            {/* #2 */}
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-slate-300 to-slate-400 flex items-center justify-center text-xl font-black text-white shadow-lg mb-2">
                {top3[1].name.charAt(0)}
              </div>
              <span className="text-xs font-bold text-gray-700 truncate w-full text-center">{top3[1].name}</span>
              <div className="w-full mt-2 py-4 rounded-t-[1.5rem] bg-slate-100 border border-slate-200 flex flex-col items-center gap-1">
                <Medal className="w-5 h-5 text-slate-400" />
                <span className="text-2xl font-black text-slate-600">{top3[1].trust_score}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase">#2</span>
              </div>
            </div>

            {/* #1 */}
            <div className="flex flex-col items-center -mt-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center text-2xl font-black text-white shadow-xl shadow-amber-200 mb-2 ring-4 ring-amber-300/50">
                {top3[0].name.charAt(0)}
              </div>
              <span className="text-xs font-bold text-gray-700 truncate w-full text-center">{top3[0].name}</span>
              <div className="w-full mt-2 py-6 rounded-t-[1.5rem] bg-amber-50 border border-amber-200 flex flex-col items-center gap-1">
                <Crown className="w-6 h-6 text-amber-500" />
                <span className="text-3xl font-black text-amber-600">{top3[0].trust_score}</span>
                <span className="text-[10px] font-bold text-amber-400 uppercase">#1</span>
              </div>
            </div>

            {/* #3 */}
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-700 to-amber-800 flex items-center justify-center text-xl font-black text-white shadow-lg mb-2">
                {top3[2].name.charAt(0)}
              </div>
              <span className="text-xs font-bold text-gray-700 truncate w-full text-center">{top3[2].name}</span>
              <div className="w-full mt-2 py-3 rounded-t-[1.5rem] bg-amber-50/50 border border-amber-100 flex flex-col items-center gap-1">
                <Medal className="w-5 h-5 text-amber-600" />
                <span className="text-2xl font-black text-amber-700">{top3[2].trust_score}</span>
                <span className="text-[10px] font-bold text-amber-500 uppercase">#3</span>
              </div>
            </div>
          </div>
        )}

        {/* ── Tabs ── */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
          {PERSONA_TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all duration-200 ${
                  tab === t.key
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                    : 'bg-white text-gray-500 border border-gray-100 hover:border-indigo-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* ── Full Ranked List ── */}
        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-xl overflow-hidden">
          {filtered.map((c, idx) => {
            const rank = idx + 1;
            return (
              <div
                key={c.id}
                className={`flex items-center gap-4 px-6 py-5 border-b border-gray-50 last:border-0 hover:bg-indigo-50/30 group transition-all duration-200 ${rank <= 3 ? 'bg-indigo-50/10' : ''}`}
              >
                {/* Rank */}
                <RankBadge rank={rank} />

                {/* Avatar */}
                <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-black text-white shadow-md ${
                  rank === 1 ? 'bg-amber-500' : rank === 2 ? 'bg-slate-400' : rank === 3 ? 'bg-amber-700' : 'bg-gradient-to-br from-indigo-500 to-purple-600'
                }`}>
                  {c.name.charAt(0)}
                </div>

                {/* Name + Meta */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-black text-gray-900 truncate">{c.name}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${tierColor[c.tier] || tierColor.Developing}`}>
                      {c.tier}
                    </span>
                  </div>
                  {/* Signals */}
                  <div className="flex items-center gap-1.5 mt-1">
                    {c.signals.includes('github')  && <Github   className="w-3 h-3 text-gray-400" />}
                    {c.signals.includes('resume')  && <FileText className="w-3 h-3 text-blue-400" />}
                    {c.signals.includes('wallet')  && <Wallet   className="w-3 h-3 text-purple-400" />}
                    <ShieldCheck className="w-3 h-3 text-emerald-400" />
                    <span className="text-[9px] text-gray-400 font-bold uppercase">Verified</span>
                  </div>
                </div>

                {/* Delta */}
                <div className={`hidden sm:flex items-center gap-0.5 text-xs font-black ${
                  (c.delta ?? 0) > 0 ? 'text-emerald-500' : (c.delta ?? 0) < 0 ? 'text-rose-500' : 'text-gray-300'
                }`}>
                  {(c.delta ?? 0) > 0 ? <ChevronUp className="w-3 h-3" /> : (c.delta ?? 0) < 0 ? <ChevronDown className="w-3 h-3" /> : null}
                  {(c.delta ?? 0) !== 0 ? `${Math.abs(c.delta!)}` : '—'}
                </div>

                {/* Score */}
                <div className="text-right flex-shrink-0">
                  <div className={`text-2xl font-black ${rank === 1 ? 'text-amber-500' : 'text-gray-900'}`}>
                    {c.trust_score}
                  </div>
                  <div className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">pts</div>
                </div>

                {/* Actions */}
                <div className="hidden md:flex items-center gap-2">
                  <Link
                    href={`/verify/${c.id}`}
                    className="p-2 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors"
                    title="View full audit"
                  >
                    <ShieldCheck className="w-4 h-4" />
                  </Link>
                  {c.github && (
                    <a
                      href={`https://github.com/${c.github}`}
                      target="_blank" rel="noreferrer"
                      className="p-2 rounded-xl bg-gray-50 text-gray-500 hover:bg-gray-100 transition-colors"
                      title="GitHub Profile"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="py-20 text-center text-gray-400">
              <Trophy className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p className="text-sm font-bold">No candidates in this category yet.</p>
            </div>
          )}
        </div>

        {/* ── CTA ── */}
        <div className="mt-10 text-center">
          <p className="text-sm text-gray-500 mb-4">
            Don't see yourself on the list? Claim your spot.
          </p>
          <Link
            href="/submit"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-200 transition-all hover:-translate-y-0.5"
          >
            <Sparkles className="w-4 h-4" />
            Get Your Trust Score
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </div>
  );
}
