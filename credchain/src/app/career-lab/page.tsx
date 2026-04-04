'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Brain,
  Building2,
  Briefcase,
  Database,
  Loader2,
  Sparkles,
  Target,
  AlertTriangle,
  CalendarDays,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  analyzeBehavioralTraits,
  analyzeCareerIntelligence,
  analyzeCompanyIntelligence,
  generateCareerAdvice,
  getLiveJobs,
  matchCandidateToCompany,
  scoreCompanyFit,
  simulateRoleWeek,
  validateSignals,
  type BehavioralAnalysisResponse,
  type CareerAdvisorResponse,
  type CareerIntelligenceResponse,
  type CompanyFitScoreResponse,
  type CompanyIntelligenceResponse,
  type MatchEngineResponse,
  type ValidationResponse,
  type LiveJobResponse,
  type WeeklySimulationResponse,
} from '@/lib/api';

interface CareerLabResult {
  signals: CareerIntelligenceResponse;
  behavioral: BehavioralAnalysisResponse;
  validation: ValidationResponse;
  fitScores: CompanyFitScoreResponse;
  company: CompanyIntelligenceResponse;
  match: MatchEngineResponse;
  advice: CareerAdvisorResponse;
  simulation: WeeklySimulationResponse;
}

const sampleCandidate = `I want to switch because my current company is very slow.
Every decision takes too many approvals.
I want to work in a fast-paced environment where I can take ownership.
But I don't want too much pressure or long working hours.
I want good salary growth as well.`;

const sampleCompany = `Series A fintech building internal lending and risk products.
Teams move quickly, but there is some process because the company is scaling.
People are expected to own projects end to end, work cross-functionally, and handle ambiguity.
Decisions are usually made within a day or two, and priorities can shift based on business needs.`;

export default function CareerLabPage() {
  const [candidateText, setCandidateText] = useState(sampleCandidate);
  const [companyText, setCompanyText] = useState(sampleCompany);
  const [jobRole, setJobRole] = useState('Product Analyst');
  const [loading, setLoading] = useState(false);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsQuery, setJobsQuery] = useState('');
  const [liveJobs, setLiveJobs] = useState<LiveJobResponse[]>([]);
  const [result, setResult] = useState<CareerLabResult | null>(null);
  const simulationEntries = result ? (Object.entries(result.simulation) as Array<[keyof WeeklySimulationResponse, string[]]>) : [];

  useEffect(() => {
    const loadJobs = async () => {
      setJobsLoading(true);
      try {
        const response = await getLiveJobs(jobsQuery, 8);
        setLiveJobs(response.jobs);
      } catch (error) {
        console.error(error);
        toast.error(error instanceof Error ? error.message : 'Failed to load live jobs');
      } finally {
        setJobsLoading(false);
      }
    };

    loadJobs();
  }, [jobsQuery]);

  const loadLiveJob = (job: LiveJobResponse) => {
    setJobRole(job.role);
    setCompanyText(job.company_description);
    toast.success(`Loaded ${job.role} at ${job.company}`);
  };

  const runAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!candidateText.trim()) {
      toast.error('Please add candidate input');
      return;
    }

    if (!companyText.trim()) {
      toast.error('Please add company description');
      return;
    }

    if (!jobRole.trim()) {
      toast.error('Please add a job role');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const signals = await analyzeCareerIntelligence(candidateText.trim());
      const behavioral = await analyzeBehavioralTraits(signals);
      const validation = await validateSignals(
        {
          ...signals.preferences,
          risk_appetite: signals.risk_appetite,
          growth_goal: signals.growth_goal,
        },
        {
          ...behavioral.true_work_style,
          contradictions: behavioral.contradictions,
          confidence_score: behavioral.confidence_score,
        }
      );
      const fitScores = await scoreCompanyFit(
        behavioral.true_work_style,
        signals.risk_appetite,
        signals.growth_goal
      );
      const company = await analyzeCompanyIntelligence(companyText.trim());
      const match = await matchCandidateToCompany(fitScores.scores, company);
      const advice = await generateCareerAdvice(match, {
        ...signals,
        name: 'Candidate',
      });
      const simulation = await simulateRoleWeek(jobRole.trim(), company.company_type);

      setResult({
        signals,
        behavioral,
        validation,
        fitScores,
        company,
        match,
        advice,
        simulation,
      });

      toast.success('Career lab analysis complete');
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 border border-amber-200 mb-4">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-medium text-amber-700">Inside View Career Platform</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold text-gray-900 mb-3">
            Understand the Job Before You Apply
          </h1>
          <p className="text-gray-600 max-w-3xl">
            Put in what the candidate actually wants, add the company or job description, and the platform will explain fit, risks, and what the role is likely to feel like week to week.
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-md border border-gray-100 p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 mb-1">
                <Database className="w-4 h-4 text-indigo-500" />
                Live Jobs From Supabase
              </div>
              <p className="text-sm text-gray-600">
                Pick a real job from the database to auto-fill the company and role inputs. This lets the MVP run on actual scraped data instead of only manual examples.
              </p>
            </div>
            <input
              value={jobsQuery}
              onChange={(e) => setJobsQuery(e.target.value)}
              className="w-full lg:w-72 rounded-2xl border border-gray-200 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
              placeholder="Search live jobs..."
            />
          </div>

          {jobsLoading ? (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading live jobs...
            </div>
          ) : liveJobs.length === 0 ? (
            <p className="text-sm text-gray-500">No live jobs matched your search.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {liveJobs.map((job) => (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => loadLiveJob(job)}
                  className="text-left rounded-2xl border border-gray-200 bg-gray-50 hover:bg-indigo-50 hover:border-indigo-200 p-4 transition-all"
                >
                  <div className="text-sm font-bold text-gray-900 line-clamp-2">{job.role}</div>
                  <div className="text-xs font-medium text-indigo-600 mt-1">{job.company}</div>
                  <div className="text-xs text-gray-500 mt-1">{job.source}</div>
                  <p className="text-xs text-gray-600 mt-3 line-clamp-4">{job.summary}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1.05fr_0.95fr] gap-8">
          <form
            onSubmit={runAnalysis}
            className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 sm:p-8 space-y-6"
          >
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-900 mb-2">
                <Brain className="w-4 h-4 text-indigo-500" />
                Candidate Input
              </label>
              <textarea
                value={candidateText}
                onChange={(e) => setCandidateText(e.target.value)}
                className="w-full h-52 rounded-2xl border border-gray-200 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                placeholder="Paste the candidate's raw response here..."
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-900 mb-2">
                <Building2 className="w-4 h-4 text-emerald-500" />
                Company Description
              </label>
              <textarea
                value={companyText}
                onChange={(e) => setCompanyText(e.target.value)}
                className="w-full h-44 rounded-2xl border border-gray-200 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                placeholder="Paste a job description or scraped company profile..."
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-900 mb-2">
                <Briefcase className="w-4 h-4 text-blue-500" />
                Job Role
              </label>
              <input
                value={jobRole}
                onChange={(e) => setJobRole(e.target.value)}
                className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                placeholder="e.g. Product Analyst"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-2xl text-base font-semibold text-white bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 hover:opacity-95 shadow-xl shadow-blue-200 transition-all duration-300 disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Target className="w-5 h-5" />}
              Run Full Career Analysis
            </button>
          </form>

          <div className="space-y-6">
            {!result ? (
              <div className="bg-white rounded-3xl shadow-md border border-gray-100 p-8">
                <h2 className="text-lg font-bold text-gray-900 mb-3">What this MVP now does</h2>
                <div className="space-y-3 text-sm text-gray-600">
                  <p>It reads raw candidate text, extracts intent and frustrations, infers real work style, and checks for hidden contradictions.</p>
                  <p>Then it classifies the company, scores startup/growth/corporate fit, explains the match in plain language, and simulates a realistic week in the role.</p>
                  <p className="text-gray-900 font-medium">This is the first place in the app where the new product direction is actually testable end to end.</p>
                </div>
              </div>
            ) : (
              <>
                <div className="bg-white rounded-3xl shadow-md border border-gray-100 p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">Fit Snapshot</h2>
                  <div className="grid grid-cols-3 gap-3 mb-5">
                    <div className="rounded-2xl bg-amber-50 border border-amber-100 p-4 text-center">
                      <div className="text-2xl font-extrabold text-amber-700">{result.fitScores.scores.startup}</div>
                      <div className="text-xs text-amber-700 font-medium mt-1">Startup</div>
                    </div>
                    <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4 text-center">
                      <div className="text-2xl font-extrabold text-emerald-700">{result.fitScores.scores.growth_company}</div>
                      <div className="text-xs text-emerald-700 font-medium mt-1">Growth</div>
                    </div>
                    <div className="rounded-2xl bg-blue-50 border border-blue-100 p-4 text-center">
                      <div className="text-2xl font-extrabold text-blue-700">{result.fitScores.scores.corporate}</div>
                      <div className="text-xs text-blue-700 font-medium mt-1">Corporate</div>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-gray-50 border border-gray-100 p-4 text-sm text-gray-700">
                    <p><span className="font-semibold text-gray-900">Company type:</span> {result.company.company_type || 'Unknown'}</p>
                    <p><span className="font-semibold text-gray-900">Decision speed:</span> {result.company.decision_speed || 'Unknown'}</p>
                    <p><span className="font-semibold text-gray-900">Ownership:</span> {result.company.ownership_level || 'Unknown'}</p>
                    <p><span className="font-semibold text-gray-900">Structure:</span> {result.company.structure || 'Unknown'}</p>
                    <p className="mt-2"><span className="font-semibold text-gray-900">Match score:</span> {result.match.match_score}</p>
                  </div>
                </div>

                <div className="bg-white rounded-3xl shadow-md border border-gray-100 p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-3">Advisor Output</h2>
                  <p className="text-sm leading-7 text-gray-700">{result.advice.advice}</p>
                </div>

                <div className="bg-white rounded-3xl shadow-md border border-gray-100 p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">Why / Risks</h2>
                  <div className="space-y-4 text-sm">
                    <div>
                      <h3 className="font-semibold text-emerald-700 mb-2">Why this fits</h3>
                      <ul className="space-y-2 text-gray-700">
                        {result.match.match_reason.map((reason) => (
                          <li key={reason}>• {reason}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-semibold text-amber-700 mb-2 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        Risks
                      </h3>
                      <ul className="space-y-2 text-gray-700">
                        {(result.match.mismatch_risks.length > 0 ? result.match.mismatch_risks : ['No major mismatch risks surfaced from the current inputs.']).map((risk) => (
                          <li key={risk}>• {risk}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-3xl shadow-md border border-gray-100 p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <CalendarDays className="w-5 h-5 text-indigo-500" />
                    Weekly Role Simulation
                  </h2>
                  <div className="space-y-4">
                    {simulationEntries.map(([day, items]) => (
                      <div key={day} className="rounded-2xl bg-gray-50 border border-gray-100 p-4">
                        <h3 className="text-sm font-bold text-gray-900 capitalize mb-2">{day}</h3>
                        <ul className="space-y-1 text-sm text-gray-700">
                          {items.map((item: string) => (
                            <li key={item}>• {item}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
