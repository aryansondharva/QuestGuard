'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  Building2,
  CalendarDays,
  Compass,
  Database,
  Loader2,
  Search,
  Target,
  Users,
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
  type LiveJobResponse,
  type MatchEngineResponse,
  type ValidationResponse,
  type WeeklySimulationResponse,
} from '@/lib/api';

interface CandidateRunResult {
  signals: CareerIntelligenceResponse;
  behavioral: BehavioralAnalysisResponse;
  validation: ValidationResponse;
  fitScores: CompanyFitScoreResponse;
  company: CompanyIntelligenceResponse;
  match: MatchEngineResponse;
  advice: CareerAdvisorResponse;
  simulation: WeeklySimulationResponse;
}

interface RecruiterRunResult {
  company: CompanyIntelligenceResponse;
  simulation: WeeklySimulationResponse;
  ideal_candidate_signals: string[];
  risk_notes: string[];
}

const defaultCandidateText = `I want to switch because my current company is very slow.
Every decision takes too many approvals.
I want to work in a fast-paced environment where I can take ownership.
But I don't want too much pressure or long working hours.
I want good salary growth as well.`;

const defaultCompanyText = `Series A fintech building internal lending and risk products.
Teams move quickly, but there is some process because the company is scaling.
People are expected to own projects end to end, work cross-functionally, and handle ambiguity.
Decisions are usually made within a day or two, and priorities can shift based on business needs.`;

function dayLabel(day: keyof WeeklySimulationResponse) {
  return day.charAt(0).toUpperCase() + day.slice(1);
}

function buildIdealCandidateSignals(company: CompanyIntelligenceResponse) {
  const signals: string[] = [];

  if (company.decision_speed === 'fast') {
    signals.push('Comfortable making decisions without waiting for heavy approval chains.');
  } else if (company.decision_speed === 'slow') {
    signals.push('More likely to suit someone who values predictability over speed.');
  }

  if (company.ownership_level === 'high') {
    signals.push('Needs someone who can own work end to end without constant direction.');
  } else if (company.ownership_level === 'low') {
    signals.push('Better for candidates who want explicit instructions and tight guidance.');
  }

  if (company.structure === 'unstructured') {
    signals.push('Best for people who can tolerate ambiguity and shape their own process.');
  } else if (company.structure === 'structured') {
    signals.push('Best for candidates who prefer clear process, stable expectations, and guardrails.');
  }

  if (company.company_type === 'startup') {
    signals.push('Likely to reward risk tolerance, range, and willingness to do a bit beyond the role.');
  } else if (company.company_type === 'corporate') {
    signals.push('Likely to reward patience, stakeholder navigation, and consistency over chaos tolerance.');
  }

  return signals.slice(0, 4);
}

function buildRiskNotes(company: CompanyIntelligenceResponse) {
  const notes: string[] = [];

  if (company.company_type === 'startup' && company.decision_speed === 'fast') {
    notes.push('Candidates wanting low pressure or narrow scope may feel stretched here.');
  }

  if (company.structure === 'structured' && company.ownership_level === 'high') {
    notes.push('Ownership is real, but it may still come with process and stakeholder alignment overhead.');
  }

  if (company.decision_speed === 'slow') {
    notes.push('Strong operators may get frustrated if they expect fast iteration or instant approvals.');
  }

  if (company.structure === 'unstructured') {
    notes.push('Role clarity may shift as the business changes, so expectations can move midstream.');
  }

  return notes.slice(0, 4);
}

function toneForHealth(jobsLoading: boolean, liveJobs: LiveJobResponse[]) {
  if (jobsLoading) {
    return {
      badge: 'Checking live job feed...',
      detail: 'Pulling real job context from Supabase so the matching screen runs on actual market data.',
    };
  }

  return {
    badge: `${liveJobs.length} live jobs loaded`,
    detail: 'This shell now uses the teammate frontend direction, while the matching engine and job-reality analysis run on the backend support we built here.',
  };
}

export default function MatchOrbitHome() {
  const [activeScreen, setActiveScreen] = useState<'aspirant' | 'recruiter'>('aspirant');
  const [candidateText, setCandidateText] = useState(defaultCandidateText);
  const [companyText, setCompanyText] = useState(defaultCompanyText);
  const [jobRole, setJobRole] = useState('Product Analyst');
  const [jobsQuery, setJobsQuery] = useState('');
  const [jobsLoading, setJobsLoading] = useState(true);
  const [candidateLoading, setCandidateLoading] = useState(false);
  const [recruiterLoading, setRecruiterLoading] = useState(false);
  const [liveJobs, setLiveJobs] = useState<LiveJobResponse[]>([]);
  const [selectedJob, setSelectedJob] = useState<LiveJobResponse | null>(null);
  const [candidateResult, setCandidateResult] = useState<CandidateRunResult | null>(null);
  const [recruiterResult, setRecruiterResult] = useState<RecruiterRunResult | null>(null);

  useEffect(() => {
    const loadJobs = async () => {
      setJobsLoading(true);
      try {
        const response = await getLiveJobs(jobsQuery, 8);
        setLiveJobs(response.jobs);
        setSelectedJob((current) => {
          const currentStillExists = current
            ? response.jobs.some((job) => job.id === current.id)
            : false;

          if (currentStillExists) {
            return current;
          }

          const fallback = response.jobs[0] ?? null;
          if (fallback) {
            setJobRole(fallback.role);
            setCompanyText(fallback.company_description);
          }

          return fallback;
        });
      } catch (error) {
        console.error(error);
        toast.error(error instanceof Error ? error.message : 'Failed to load live jobs');
      } finally {
        setJobsLoading(false);
      }
    };

    loadJobs();
  }, [jobsQuery]);

  const health = useMemo(() => toneForHealth(jobsLoading, liveJobs), [jobsLoading, liveJobs]);

  const applyLiveJob = (job: LiveJobResponse, shouldToast = true) => {
    setSelectedJob(job);
    setJobRole(job.role);
    setCompanyText(job.company_description);

    if (shouldToast) {
      toast.success(`Loaded ${job.role} at ${job.company}`);
    }
  };

  const runCandidateFlow = async () => {
    if (!candidateText.trim() || !companyText.trim() || !jobRole.trim()) {
      toast.error('Candidate text, job role, and company context are all required.');
      return;
    }

    setCandidateLoading(true);
    setCandidateResult(null);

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
      const simulation = await simulateRoleWeek(jobRole.trim(), company.company_type || 'growth');

      setCandidateResult({
        signals,
        behavioral,
        validation,
        fitScores,
        company,
        match,
        advice,
        simulation,
      });
      setActiveScreen('aspirant');
      toast.success('Candidate-job match generated');
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'Matching failed');
    } finally {
      setCandidateLoading(false);
    }
  };

  const runRecruiterFlow = async () => {
    if (!companyText.trim() || !jobRole.trim()) {
      toast.error('Job role and company context are required.');
      return;
    }

    setRecruiterLoading(true);
    setRecruiterResult(null);

    try {
      const company = await analyzeCompanyIntelligence(companyText.trim());
      const simulation = await simulateRoleWeek(jobRole.trim(), company.company_type || 'growth');

      setRecruiterResult({
        company,
        simulation,
        ideal_candidate_signals: buildIdealCandidateSignals(company),
        risk_notes: buildRiskNotes(company),
      });
      setActiveScreen('recruiter');
      toast.success('Job reality report ready');
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'Job analysis failed');
    } finally {
      setRecruiterLoading(false);
    }
  };

  const candidateDays = candidateResult
    ? (Object.entries(candidateResult.simulation) as Array<[keyof WeeklySimulationResponse, string[]]>)
    : [];
  const recruiterDays = recruiterResult
    ? (Object.entries(recruiterResult.simulation) as Array<[keyof WeeklySimulationResponse, string[]]>)
    : [];

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.82),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(193,139,45,0.18),transparent_18%),linear-gradient(135deg,#f5efe4,#f0dfc5)] text-[#1f1b18]">
      <div className="mx-auto w-[min(1380px,calc(100%-24px))] px-1 py-8 sm:px-4 sm:py-10">
        <section className="overflow-hidden rounded-[34px] border border-white/20 bg-[linear-gradient(135deg,rgba(31,27,24,0.95),rgba(72,104,77,0.92))] p-6 text-[#fff8ee] shadow-[0_24px_60px_rgba(77,47,24,0.14)] sm:p-8">
          <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr] lg:items-end">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-[#f7debf]">
                MatchOrbit x Inside View
              </p>
              <h1 className="max-w-[10ch] font-serif text-5xl leading-[0.95] sm:text-7xl">
                Understand the job before the application becomes a mistake.
              </h1>
              <p className="mt-5 max-w-3xl text-sm leading-7 text-[#f9ecdf]/82 sm:text-base">
                Your teammate&apos;s frontend had the right shape: aspirant on one side, recruiter on the other. We&apos;ve now connected that direction to the stronger backend support here, so the product can use real Supabase job data, candidate intent extraction, fit reasoning, and week-by-week job simulation in one place.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/career-lab"
                  className="inline-flex items-center gap-2 rounded-full bg-[#fff7ec] px-5 py-3 text-sm font-semibold text-[#1f1b18] transition hover:-translate-y-0.5"
                >
                  Open Full Workbench
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setActiveScreen('aspirant')}
                  className="rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
                >
                  Start in Aspirant View
                </button>
              </div>
            </div>

            <div className="rounded-[24px] border border-white/12 bg-white/10 p-5 backdrop-blur-md">
              <p className="text-sm font-semibold">What this merged MVP does</p>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-[#f9ecdf]/84">
                <li>Uses real scraped jobs from Supabase instead of only hand-written examples.</li>
                <li>Matches candidate behavior and preferences to job reality, not just keywords.</li>
                <li>Lets recruiters inspect decision speed, ownership, structure, and weekly role shape.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="mt-5 rounded-[22px] border border-[rgba(73,54,30,0.12)] bg-[rgba(255,251,244,0.9)] p-4 shadow-[0_24px_60px_rgba(77,47,24,0.08)]">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold text-[#1f1b18]">{health.badge}</p>
              <p className="text-sm text-[#60564c]">{health.detail}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm text-[#60564c]">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#fff7ee] px-3 py-2">
                <Database className="h-4 w-4 text-[#d85f3c]" />
                Supabase job feed
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#fff7ee] px-3 py-2">
                <Compass className="h-4 w-4 text-[#48684d]" />
                Behavior + reality matching
              </span>
            </div>
          </div>
        </section>

        <section className="mt-6 inline-flex rounded-full border border-[rgba(73,54,30,0.12)] bg-[rgba(255,249,240,0.88)] p-2 shadow-[0_24px_60px_rgba(77,47,24,0.08)]">
          {[
            { id: 'aspirant', label: 'Aspirant View' },
            { id: 'recruiter', label: 'Recruiter View' },
          ].map((screen) => {
            const isActive = activeScreen === screen.id;
            return (
              <button
                key={screen.id}
                type="button"
                onClick={() => setActiveScreen(screen.id as 'aspirant' | 'recruiter')}
                className={`rounded-full px-5 py-3 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[#1f1b18] text-[#fff7ec]'
                    : 'text-[#60564c] hover:-translate-y-0.5'
                }`}
              >
                {screen.label}
              </button>
            );
          })}
        </section>

        {activeScreen === 'aspirant' ? (
          <section className="mt-6">
            <div className="px-1">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9a6d16]">Aspirant Journey</p>
              <h2 className="mt-2 text-3xl font-bold text-[#1f1b18] sm:text-4xl">
                Tell the platform what the candidate really wants, then match against a real job.
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-[#60564c] sm:text-base">
                This screen is the cleanest expression of your current product idea: candidate intent in, real job context in, honest fit output out.
              </p>
            </div>

            <div className="mt-6 grid gap-5 xl:grid-cols-[1.08fr_0.92fr]">
              <section className="rounded-[28px] border border-[rgba(73,54,30,0.12)] bg-[rgba(255,252,246,0.88)] p-6 shadow-[0_24px_60px_rgba(77,47,24,0.12)] backdrop-blur-xl">
                <div className="mb-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9a6d16]">Aspirant Side</p>
                    <h3 className="mt-2 text-2xl font-bold text-[#1f1b18]">Candidate Match Copilot</h3>
                  </div>
                  <span className="rounded-full bg-[#fff2e9] px-3 py-2 text-xs font-semibold text-[#d85f3c]">
                    Live Supabase jobs
                  </span>
                </div>

                <div className="mb-4 rounded-2xl border border-[rgba(73,54,30,0.12)] bg-[#fffaf3] p-4 text-sm text-[#60564c]">
                  Pick a real job, paste raw candidate thinking, and let the engine judge fit, mismatch risk, and likely day-to-day reality.
                </div>

                <label className="mb-2 block text-sm font-semibold text-[#1f1b18]">Candidate Input</label>
                <textarea
                  value={candidateText}
                  onChange={(event) => setCandidateText(event.target.value)}
                  className="h-44 w-full rounded-[20px] border border-[rgba(73,54,30,0.18)] bg-white/90 px-4 py-3 text-sm leading-6 text-[#1f1b18] outline-none transition focus:border-[#d85f3c]"
                  placeholder="Paste what the candidate said in raw language..."
                />

                <div className="mt-5">
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#1f1b18]">
                    <Search className="h-4 w-4 text-[#48684d]" />
                    Live Jobs Search
                  </label>
                  <input
                    value={jobsQuery}
                    onChange={(event) => setJobsQuery(event.target.value)}
                    className="w-full rounded-[18px] border border-[rgba(73,54,30,0.18)] bg-white/90 px-4 py-3 text-sm text-[#1f1b18] outline-none transition focus:border-[#48684d]"
                    placeholder="Search role, company, domain, or summary..."
                  />
                </div>

                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {jobsLoading ? (
                    <div className="col-span-full flex items-center gap-2 rounded-2xl border border-[rgba(73,54,30,0.12)] bg-[#fffaf3] p-4 text-sm text-[#60564c]">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading live jobs...
                    </div>
                  ) : liveJobs.length === 0 ? (
                    <div className="col-span-full rounded-2xl border border-[rgba(73,54,30,0.12)] bg-[#fffaf3] p-4 text-sm text-[#60564c]">
                      No live jobs matched the current search.
                    </div>
                  ) : (
                    liveJobs.map((job) => {
                      const isActive = selectedJob?.id === job.id;
                      return (
                        <button
                          key={job.id}
                          type="button"
                          onClick={() => applyLiveJob(job)}
                          className={`rounded-[20px] border p-4 text-left transition ${
                            isActive
                              ? 'border-[#d85f3c] bg-[#fff2e9]'
                              : 'border-[rgba(73,54,30,0.12)] bg-[#fffaf3] hover:border-[#c18b2d]'
                          }`}
                        >
                          <div className="text-sm font-bold text-[#1f1b18]">{job.role}</div>
                          <div className="mt-1 text-xs font-medium text-[#48684d]">{job.company}</div>
                          <div className="mt-1 text-xs text-[#9a6d16]">{job.source}</div>
                          <p className="mt-3 line-clamp-4 text-xs leading-5 text-[#60564c]">{job.summary}</p>
                        </button>
                      );
                    })
                  )}
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#1f1b18]">Selected Job Role</label>
                    <input
                      value={jobRole}
                      onChange={(event) => setJobRole(event.target.value)}
                      className="w-full rounded-[18px] border border-[rgba(73,54,30,0.18)] bg-white/90 px-4 py-3 text-sm text-[#1f1b18] outline-none transition focus:border-[#d85f3c]"
                    />
                  </div>
                  <div className="rounded-[18px] border border-[rgba(73,54,30,0.12)] bg-[#fffaf3] p-4 text-sm text-[#60564c]">
                    <p className="font-semibold text-[#1f1b18]">Current job context</p>
                    <p className="mt-2">
                      {selectedJob
                        ? `${selectedJob.company} from ${selectedJob.source}`
                        : 'No live job selected yet. You can still paste company text manually.'}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <label className="mb-2 block text-sm font-semibold text-[#1f1b18]">Company / Job Description</label>
                  <textarea
                    value={companyText}
                    onChange={(event) => setCompanyText(event.target.value)}
                    className="h-40 w-full rounded-[20px] border border-[rgba(73,54,30,0.18)] bg-white/90 px-4 py-3 text-sm leading-6 text-[#1f1b18] outline-none transition focus:border-[#48684d]"
                    placeholder="Paste or edit the job context here..."
                  />
                </div>

                <button
                  type="button"
                  onClick={runCandidateFlow}
                  disabled={candidateLoading}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-[18px] bg-[linear-gradient(135deg,#1f1b18,#48684d)] px-5 py-4 text-sm font-semibold text-[#fff7ec] transition hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70"
                >
                  {candidateLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Target className="h-4 w-4" />}
                  Run candidate-to-job match
                </button>
              </section>

              <section className="rounded-[28px] border border-[rgba(73,54,30,0.12)] bg-[rgba(255,252,246,0.88)] p-6 shadow-[0_24px_60px_rgba(77,47,24,0.12)] backdrop-blur-xl">
                <div className="mb-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9a6d16]">For The Aspirant</p>
                    <h3 className="mt-2 text-2xl font-bold text-[#1f1b18]">Match + Job Reality</h3>
                  </div>
                  <span className="rounded-full bg-[#eef5ef] px-3 py-2 text-xs font-semibold text-[#48684d]">
                    Honest output
                  </span>
                </div>

                {!candidateResult ? (
                  <div className="space-y-4 rounded-[22px] border border-[rgba(73,54,30,0.12)] bg-[#fffaf3] p-5 text-sm leading-7 text-[#60564c]">
                    <p>The best alignment with your prompts is here:</p>
                    <ul className="list-disc space-y-2 pl-5">
                      <li>Candidate frustrations become structured behavioral signals.</li>
                      <li>Job data comes from Supabase instead of fake cards.</li>
                      <li>The output explains fit, likely risks, and what the actual week could feel like.</li>
                    </ul>
                    <p className="font-semibold text-[#1f1b18]">
                      Select a live job, run the flow, and this panel becomes the real decision report.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="grid gap-3 sm:grid-cols-4">
                      <div className="rounded-[20px] bg-[#fff2e9] p-4 text-center">
                        <div className="text-3xl font-bold text-[#d85f3c]">{candidateResult.match.match_score}</div>
                        <div className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#9a6d16]">Match</div>
                      </div>
                      <div className="rounded-[20px] bg-[#eef5ef] p-4 text-center">
                        <div className="text-3xl font-bold text-[#48684d]">{candidateResult.fitScores.scores.growth_company}</div>
                        <div className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#48684d]">Growth Fit</div>
                      </div>
                      <div className="rounded-[20px] bg-[#f5f2ff] p-4 text-center">
                        <div className="text-3xl font-bold text-[#6555cc]">{candidateResult.fitScores.scores.startup}</div>
                        <div className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#6555cc]">Startup Fit</div>
                      </div>
                      <div className="rounded-[20px] bg-[#edf4ff] p-4 text-center">
                        <div className="text-3xl font-bold text-[#356ab6]">{candidateResult.fitScores.scores.corporate}</div>
                        <div className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#356ab6]">Corporate Fit</div>
                      </div>
                    </div>

                    <div className="rounded-[22px] border border-[rgba(73,54,30,0.12)] bg-[#fffaf3] p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#f0dfc5] px-3 py-1 text-xs font-semibold text-[#1f1b18]">
                          {candidateResult.company.company_type || 'unknown'} company
                        </span>
                        <span className="rounded-full bg-[#f0dfc5] px-3 py-1 text-xs font-semibold text-[#1f1b18]">
                          {candidateResult.company.decision_speed || 'unknown'} decisions
                        </span>
                        <span className="rounded-full bg-[#f0dfc5] px-3 py-1 text-xs font-semibold text-[#1f1b18]">
                          {candidateResult.company.ownership_level || 'unknown'} ownership
                        </span>
                        <span className="rounded-full bg-[#f0dfc5] px-3 py-1 text-xs font-semibold text-[#1f1b18]">
                          {candidateResult.company.structure || 'unknown'} structure
                        </span>
                      </div>
                      <p className="mt-4 text-sm leading-7 text-[#60564c]">{candidateResult.advice.advice}</p>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2">
                      <div className="rounded-[22px] border border-[rgba(73,54,30,0.12)] bg-[#fffaf3] p-5">
                        <h4 className="text-sm font-bold uppercase tracking-[0.16em] text-[#48684d]">Why this fits</h4>
                        <ul className="mt-3 space-y-2 text-sm leading-6 text-[#60564c]">
                          {candidateResult.match.match_reason.map((reason) => (
                            <li key={reason}>• {reason}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-[22px] border border-[rgba(73,54,30,0.12)] bg-[#fffaf3] p-5">
                        <h4 className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em] text-[#a23b37]">
                          <AlertTriangle className="h-4 w-4" />
                          Mismatch risks
                        </h4>
                        <ul className="mt-3 space-y-2 text-sm leading-6 text-[#60564c]">
                          {(candidateResult.match.mismatch_risks.length > 0
                            ? candidateResult.match.mismatch_risks
                            : ['No major mismatch risk surfaced from the current inputs.']).map((risk) => (
                            <li key={risk}>• {risk}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="rounded-[22px] border border-[rgba(73,54,30,0.12)] bg-[#fffaf3] p-5">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 text-[#48684d]" />
                        <h4 className="text-sm font-bold uppercase tracking-[0.16em] text-[#1f1b18]">
                          Weekly role simulation
                        </h4>
                      </div>
                      <div className="mt-4 grid gap-3 md:grid-cols-2">
                        {candidateDays.map(([day, items]) => (
                          <div key={day} className="rounded-[18px] bg-white/75 p-4">
                            <p className="text-sm font-semibold text-[#1f1b18]">{dayLabel(day)}</p>
                            <ul className="mt-2 space-y-1 text-xs leading-5 text-[#60564c]">
                              {items.map((item) => (
                                <li key={item}>• {item}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </section>
        ) : (
          <section className="mt-6">
            <div className="px-1">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9a6d16]">Recruiter Journey</p>
              <h2 className="mt-2 text-3xl font-bold text-[#1f1b18] sm:text-4xl">
                Inspect the job reality before you ask people to apply into it.
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-[#60564c] sm:text-base">
                The zip frontend promised a recruiter-side control panel. This version turns that into a practical MVP: choose a real job, inspect speed, ownership, structure, and the actual weekly shape of the role.
              </p>
            </div>

            <div className="mt-6 grid gap-5 xl:grid-cols-[1.02fr_0.98fr]">
              <section className="rounded-[28px] border border-[rgba(73,54,30,0.12)] bg-[rgba(255,252,246,0.88)] p-6 shadow-[0_24px_60px_rgba(77,47,24,0.12)] backdrop-blur-xl">
                <div className="mb-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9a6d16]">Recruiter Side</p>
                    <h3 className="mt-2 text-2xl font-bold text-[#1f1b18]">Job Reality Workspace</h3>
                  </div>
                  <span className="rounded-full bg-[#eef5ef] px-3 py-2 text-xs font-semibold text-[#48684d]">
                    Backend-supported
                  </span>
                </div>

                <div className="rounded-2xl border border-[rgba(73,54,30,0.12)] bg-[#fffaf3] p-4 text-sm text-[#60564c]">
                  This is the half-step that makes sense under time pressure: use the teammate shell, but replace speculative recruiter chat with deterministic job intelligence that already works.
                </div>

                <div className="mt-5">
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#1f1b18]">
                    <Database className="h-4 w-4 text-[#d85f3c]" />
                    Pick a live job
                  </label>
                  <div className="grid gap-3 md:grid-cols-2">
                    {liveJobs.slice(0, 6).map((job) => {
                      const isActive = selectedJob?.id === job.id;
                      return (
                        <button
                          key={job.id}
                          type="button"
                          onClick={() => applyLiveJob(job)}
                          className={`rounded-[20px] border p-4 text-left transition ${
                            isActive
                              ? 'border-[#48684d] bg-[#eef5ef]'
                              : 'border-[rgba(73,54,30,0.12)] bg-[#fffaf3] hover:border-[#48684d]'
                          }`}
                        >
                          <div className="text-sm font-bold text-[#1f1b18]">{job.role}</div>
                          <div className="mt-1 text-xs font-medium text-[#48684d]">{job.company}</div>
                          <p className="mt-3 line-clamp-4 text-xs leading-5 text-[#60564c]">{job.summary}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#1f1b18]">Role Name</label>
                    <input
                      value={jobRole}
                      onChange={(event) => setJobRole(event.target.value)}
                      className="w-full rounded-[18px] border border-[rgba(73,54,30,0.18)] bg-white/90 px-4 py-3 text-sm text-[#1f1b18] outline-none transition focus:border-[#48684d]"
                    />
                  </div>
                  <div className="rounded-[18px] border border-[rgba(73,54,30,0.12)] bg-[#fffaf3] p-4 text-sm text-[#60564c]">
                    <p className="font-semibold text-[#1f1b18]">Selected source</p>
                    <p className="mt-2">
                      {selectedJob ? `${selectedJob.company} • ${selectedJob.source}` : 'Using pasted company text'}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#1f1b18]">
                    <Building2 className="h-4 w-4 text-[#48684d]" />
                    Company / Job Context
                  </label>
                  <textarea
                    value={companyText}
                    onChange={(event) => setCompanyText(event.target.value)}
                    className="h-52 w-full rounded-[20px] border border-[rgba(73,54,30,0.18)] bg-white/90 px-4 py-3 text-sm leading-6 text-[#1f1b18] outline-none transition focus:border-[#48684d]"
                    placeholder="Paste or refine the job description here..."
                  />
                </div>

                <button
                  type="button"
                  onClick={runRecruiterFlow}
                  disabled={recruiterLoading}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-[18px] bg-[linear-gradient(135deg,#48684d,#1f1b18)] px-5 py-4 text-sm font-semibold text-[#fff7ec] transition hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70"
                >
                  {recruiterLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Users className="h-4 w-4" />}
                  Analyze job reality
                </button>
              </section>

              <section className="rounded-[28px] border border-[rgba(73,54,30,0.12)] bg-[rgba(255,252,246,0.88)] p-6 shadow-[0_24px_60px_rgba(77,47,24,0.12)] backdrop-blur-xl">
                <div className="mb-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9a6d16]">For The Recruiter</p>
                    <h3 className="mt-2 text-2xl font-bold text-[#1f1b18]">Role Reality Report</h3>
                  </div>
                  <span className="rounded-full bg-[#fff2e9] px-3 py-2 text-xs font-semibold text-[#d85f3c]">
                    Short-on-time MVP
                  </span>
                </div>

                {!recruiterResult ? (
                  <div className="space-y-4 rounded-[22px] border border-[rgba(73,54,30,0.12)] bg-[#fffaf3] p-5 text-sm leading-7 text-[#60564c]">
                    <p>This screen helps the recruiter side align with your new product without rebuilding everything from scratch.</p>
                    <ul className="list-disc space-y-2 pl-5">
                      <li>It classifies the company type and operating style.</li>
                      <li>It previews the real weekly rhythm of the role.</li>
                      <li>It hints at who will thrive and who may churn or self-select out.</li>
                    </ul>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-[20px] bg-[#eef5ef] p-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#48684d]">Decision speed</p>
                        <p className="mt-2 text-2xl font-bold capitalize text-[#1f1b18]">
                          {recruiterResult.company.decision_speed || 'Unknown'}
                        </p>
                      </div>
                      <div className="rounded-[20px] bg-[#fff2e9] p-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#d85f3c]">Ownership</p>
                        <p className="mt-2 text-2xl font-bold capitalize text-[#1f1b18]">
                          {recruiterResult.company.ownership_level || 'Unknown'}
                        </p>
                      </div>
                      <div className="rounded-[20px] bg-[#edf4ff] p-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#356ab6]">Company type</p>
                        <p className="mt-2 text-2xl font-bold capitalize text-[#1f1b18]">
                          {recruiterResult.company.company_type || 'Unknown'}
                        </p>
                      </div>
                      <div className="rounded-[20px] bg-[#f5f2ff] p-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6555cc]">Structure</p>
                        <p className="mt-2 text-2xl font-bold capitalize text-[#1f1b18]">
                          {recruiterResult.company.structure || 'Unknown'}
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2">
                      <div className="rounded-[22px] border border-[rgba(73,54,30,0.12)] bg-[#fffaf3] p-5">
                        <h4 className="text-sm font-bold uppercase tracking-[0.16em] text-[#48684d]">Ideal candidate signals</h4>
                        <ul className="mt-3 space-y-2 text-sm leading-6 text-[#60564c]">
                          {recruiterResult.ideal_candidate_signals.map((signal) => (
                            <li key={signal}>• {signal}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-[22px] border border-[rgba(73,54,30,0.12)] bg-[#fffaf3] p-5">
                        <h4 className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em] text-[#a23b37]">
                          <AlertTriangle className="h-4 w-4" />
                          Hiring risks
                        </h4>
                        <ul className="mt-3 space-y-2 text-sm leading-6 text-[#60564c]">
                          {(recruiterResult.risk_notes.length > 0
                            ? recruiterResult.risk_notes
                            : ['No major risk note surfaced from the current job context.']).map((note) => (
                            <li key={note}>• {note}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="rounded-[22px] border border-[rgba(73,54,30,0.12)] bg-[#fffaf3] p-5">
                      <div className="flex items-center gap-2">
                        <Briefcase className="h-4 w-4 text-[#48684d]" />
                        <h4 className="text-sm font-bold uppercase tracking-[0.16em] text-[#1f1b18]">
                          Day-to-day role preview
                        </h4>
                      </div>
                      <div className="mt-4 grid gap-3 md:grid-cols-2">
                        {recruiterDays.map(([day, items]) => (
                          <div key={day} className="rounded-[18px] bg-white/75 p-4">
                            <p className="text-sm font-semibold text-[#1f1b18]">{dayLabel(day)}</p>
                            <ul className="mt-2 space-y-1 text-xs leading-5 text-[#60564c]">
                              {items.map((item) => (
                                <li key={item}>• {item}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </section>
        )}

        <section className="mt-8 rounded-[30px] border border-[rgba(73,54,30,0.12)] bg-[rgba(255,252,246,0.88)] p-6 shadow-[0_24px_60px_rgba(77,47,24,0.12)] sm:p-8">
          <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9a6d16]">Project Lead View</p>
              <h2 className="mt-2 text-3xl font-bold text-[#1f1b18]">What changed in the alignment</h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-[#60564c] sm:text-base">
                The frontend now reflects the actual product direction from your prompts and your teammate&apos;s shell: job understanding first, fit matching second, legacy trust tooling in the background instead of at the center.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Link
                href="/career-lab"
                className="inline-flex items-center gap-2 rounded-full bg-[#1f1b18] px-5 py-3 text-sm font-semibold text-[#fff7ec] transition hover:-translate-y-0.5"
              >
                Advanced workbench
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/submit"
                className="inline-flex items-center gap-2 rounded-full border border-[rgba(73,54,30,0.12)] bg-white px-5 py-3 text-sm font-semibold text-[#1f1b18] transition hover:-translate-y-0.5"
              >
                Legacy tools
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
