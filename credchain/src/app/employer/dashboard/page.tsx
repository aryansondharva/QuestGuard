'use client';

import { useState, useEffect } from 'react';
import { 
  Building2, Users, Search, Filter, ArrowRight, 
  Github, FileText, Wallet, ShieldCheck, 
  TrendingUp, Award, ExternalLink, Briefcase
} from 'lucide-react';
import Link from 'next/link';
import { getStoredAnalyses } from '@/lib/api';

export default function EmployerDashboard() {
  const [candidates, setCandidates] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    // Mocking a candidate pool from local storage + some global mock data
    const local = getStoredAnalyses();
    
    const mockGlobal = [
      { id: 'ext-1', name: 'Alex Rivera', trust_score: 94, tier: 'Exceptional', persona: 'Industry Professional', signals: ['github', 'resume', 'wallet'], top_skill: 'Rust / Solana' },
      { id: 'ext-2', name: 'Sarah Chen', trust_score: 88, tier: 'Strong', persona: 'Student', signals: ['github', 'resume'], top_skill: 'React / Next.js' },
      { id: 'ext-3', name: 'Marcus Todd', trust_score: 91, tier: 'Exceptional', persona: 'Mentor', signals: ['github', 'wallet'], top_skill: 'Go / K8s' },
    ];

    const combined = [
      ...local.map((a: any) => ({
        id: a.id,
        name: a.name || 'Local Candidate',
        trust_score: a.trust_score,
        tier: a.tier,
        persona: a.persona_type || 'General',
        signals: Object.keys(a.breakdown || {}).filter(k => a.breakdown[k]),
        top_skill: 'Extracted Profile',
      })),
      ...mockGlobal
    ];

    setCandidates(combined.sort((a, b) => b.trust_score - a.trust_score));
  }, []);

  const filteredCandidates = candidates.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || c.persona.toLowerCase().includes(filter.toLowerCase());
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-[#f8fafc] py-12 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-lg bg-indigo-600 text-white shadow-lg">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-indigo-600 uppercase tracking-widest">Recruiter Portal</span>
            </div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">
              Talent Discovery Hub
            </h1>
            <p className="text-gray-500 mt-2 max-w-lg">
              Browse QuestGuard-verified developers. Review trust scores, on-chain evidence, and technical signals before you interview.
            </p>
          </div>

          <div className="flex items-center gap-4">
             <div className="px-5 py-3 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center gap-8">
                <div className="text-center">
                   <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Verified</p>
                   <p className="text-xl font-black text-gray-900">{candidates.length}</p>
                </div>
                <div className="w-px h-8 bg-gray-100" />
                <div className="text-center">
                   <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Exceptional</p>
                   <p className="text-xl font-black text-indigo-600">{candidates.filter(c => c.tier === 'Exceptional').length}</p>
                </div>
             </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
           <div className="md:col-span-2 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search by name or skill..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 shadow-sm focus:ring-2 focus:ring-indigo-500 bg-white transition-all outline-none"
              />
           </div>
           
           <div className="relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select 
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-4 rounded-2xl border border-gray-100 shadow-sm appearance-none bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-gray-600"
              >
                <option value="all">All Personas</option>
                <option value="student">Students</option>
                <option value="industry">Engineers</option>
                <option value="mentor">Mentors</option>
              </select>
           </div>

           <Link href="/scan" className="px-6 py-4 rounded-2xl bg-gray-900 text-white font-bold flex items-center justify-center gap-2 hover:bg-black transition-all shadow-lg shadow-gray-200">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              Scan QR to Verify
           </Link>
        </div>

        {/* Candidate List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {filteredCandidates.map((candidate) => (
             <div key={candidate.id} className="group bg-white rounded-[2.5rem] border border-gray-100 shadow-lg shadow-gray-100/50 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 overflow-hidden flex flex-col">
                
                {/* Card Top: Gradient & Badge */}
                <div className={`h-24 bg-gradient-to-br ${candidate.trust_score >= 90 ? 'from-indigo-600 to-purple-700' : 'from-gray-100 to-gray-200'} p-6 relative`}>
                   <div className="absolute -bottom-6 left-6 w-14 h-14 rounded-2xl bg-white shadow-xl flex items-center justify-center border border-gray-100">
                      <div className={`text-xl font-black ${candidate.trust_score >= 90 ? 'text-indigo-600' : 'text-gray-600'}`}>
                         {candidate.trust_score}
                      </div>
                   </div>
                   <div className="absolute top-6 right-6 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-black text-white uppercase tracking-widest border border-white/30">
                      {candidate.tier}
                   </div>
                </div>

                {/* Card Body */}
                <div className="p-8 pt-10 flex-1">
                   <h3 className="text-xl font-black text-gray-900 mb-1">{candidate.name}</h3>
                   <div className="flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase tracking-wider mb-6">
                      <Briefcase className="w-3 h-3" />
                      {candidate.persona}
                   </div>

                   <div className="space-y-4 mb-8">
                      <div className="flex flex-wrap gap-2">
                         {candidate.signals.map((s: string) => (
                           <div key={s} className="p-2 rounded-xl bg-gray-50 text-gray-400 border border-gray-100 grayscale hover:grayscale-0 transition-all">
                              {s === 'github' && <Github className="w-4 h-4" />}
                              {s === 'resume' && <FileText className="w-4 h-4 text-blue-500" />}
                              {s === 'wallet' && <Wallet className="w-4 h-4 text-purple-600" />}
                           </div>
                         ))}
                      </div>
                      <div className="flex items-center gap-2">
                         <div className="px-3 py-1.5 rounded-lg bg-emerald-50 text-[10px] font-black text-emerald-700 uppercase tracking-widest border border-emerald-100">
                            {candidate.top_skill}
                         </div>
                         <div className="px-3 py-1.5 rounded-lg bg-indigo-50 text-[10px] font-black text-indigo-700 uppercase tracking-widest border border-indigo-100">
                            Verified ✓
                         </div>
                      </div>
                   </div>

                   <div className="grid grid-cols-2 gap-3">
                      <Link 
                        href={`/verify/${candidate.id}`}
                        className="flex-1 py-3 rounded-2xl bg-gray-50 hover:bg-gray-100 text-gray-900 text-xs font-black text-center transition-all flex items-center justify-center gap-2"
                      >
                         <ShieldCheck className="w-4 h-4 text-indigo-600" />
                         Full Audit
                      </Link>
                      <button className="flex-1 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black transition-all shadow-md shadow-indigo-100">
                         Interview
                      </button>
                   </div>
                </div>

                <div className="px-8 py-4 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
                   <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Last Verified</span>
                   <span className="text-[10px] font-black text-gray-600">Today</span>
                </div>

             </div>
           ))}
        </div>

        {/* Empty State */}
        {filteredCandidates.length === 0 && (
          <div className="text-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-gray-100">
             <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="w-10 h-10 text-gray-300" />
             </div>
             <h3 className="text-2xl font-black text-gray-900 mb-2">No Candidates Found</h3>
             <p className="text-gray-500 max-w-sm mx-auto">Try adjusting your filters or search terms to find talent.</p>
          </div>
        )}

      </div>
    </div>
  );
}
