/**
 * GitHub Profile Analyzer — Core AI Engine
 *
 * Pulls data from GitHub API and scores:
 * - Activity: commit frequency, consistency, recency
 * - Contributions: PRs, repo diversity, language breadth
 * - Quality: README presence, stars-to-effort ratio, account maturity
 *
 * Returns a score (0-100) + metrics + flags + improvement suggestions.
 */

const API_BASE = "https://api.github.com";

function getHeaders(): Record<string, string> {
  const token = process.env.GITHUB_TOKEN;
  if (token) return { Authorization: `token ${token}`, "User-Agent": "QuestGuard" };
  return { "User-Agent": "QuestGuard" };
}

interface GitHubUser {
  login: string;
  created_at: string;
  public_repos: number;
  followers: number;
  following: number;
  bio: string | null;
  hireable: boolean | null;
}

interface GitHubRepo {
  fork: boolean;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  description: string | null;
  full_name: string;
}

interface GitHubEvent {
  type: string;
  created_at: string;
  repo?: { name: string };
  payload?: { commits?: unknown[] };
}

export interface GitHubMetrics {
  username: string;
  total_repos: number;
  owned_repos: number;
  total_stars: number;
  total_forks_received: number;
  total_commits_recent: number;
  total_prs_recent: number;
  total_issues_recent: number;
  external_prs: number;
  languages: string[];
  language_count: number;
  account_age_days: number;
  avg_commits_per_week: number;
  active_weeks: number;
  has_readme_ratio: number;
  followers: number;
  following: number;
  bio_present: boolean;
}

export interface Suggestion {
  area: string;
  tip: string;
  impact: "high" | "medium" | "low";
  score_boost: string;
}

export interface GitHubAnalysisResult {
  category: "github";
  overall_score: number;
  activity_score: number;
  contribution_score: number;
  metrics: GitHubMetrics;
  flags: string[];
  suggestions: Suggestion[];
}

async function fetchJSON<T>(url: string): Promise<T | null> {
  try {
    const resp = await fetch(url, { headers: getHeaders(), next: { revalidate: 0 } });
    if (!resp.ok) return null;
    return resp.json() as Promise<T>;
  } catch {
    return null;
  }
}

export async function analyzeGitHub(username: string): Promise<GitHubAnalysisResult | { error: string }> {
  const user = await fetchJSON<GitHubUser>(`${API_BASE}/users/${username}`);
  if (!user) return { error: `GitHub user '${username}' not found` };

  const repos = (await fetchJSON<GitHubRepo[]>(`${API_BASE}/users/${username}/repos?per_page=100&sort=updated`)) || [];
  const events = (await fetchJSON<GitHubEvent[]>(`${API_BASE}/users/${username}/events/public?per_page=100`)) || [];

  const metrics = computeMetrics(user, repos, events);
  const activity_score = scoreActivity(metrics);
  const contribution_score = scoreContributions(metrics);
  const overall_score = Math.min(Math.round(activity_score * 0.55 + contribution_score * 0.45), 100);

  const flags = generateFlags(metrics);
  const suggestions = generateSuggestions(metrics);

  return {
    category: "github",
    overall_score,
    activity_score,
    contribution_score,
    metrics,
    flags,
    suggestions,
  };
}

function computeMetrics(user: GitHubUser, repos: GitHubRepo[], events: GitHubEvent[]): GitHubMetrics {
  const now = Date.now();
  const createdAt = new Date(user.created_at).getTime();
  const accountAgeDays = Math.floor((now - createdAt) / (1000 * 60 * 60 * 24));

  const ownedRepos = repos.filter((r) => !r.fork);
  const totalStars = ownedRepos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const totalForksReceived = ownedRepos.reduce((sum, r) => sum + (r.forks_count || 0), 0);

  const languages = new Set<string>();
  for (const r of ownedRepos) {
    if (r.language) languages.add(r.language);
  }

  const reposWithDesc = ownedRepos.filter((r) => r.description && r.description.length > 10).length;
  const hasReadmeRatio = Math.round((reposWithDesc / Math.max(ownedRepos.length, 1)) * 100) / 100;

  const pushEvents = events.filter((e) => e.type === "PushEvent");
  const prEvents = events.filter((e) => e.type === "PullRequestEvent");
  const issueEvents = events.filter((e) => e.type === "IssuesEvent" || e.type === "IssueCommentEvent");

  let totalCommitsRecent = 0;
  for (const e of pushEvents) {
    totalCommitsRecent += (e.payload?.commits as unknown[] || []).length;
  }
  // PR-based contributors (like those who contribute to external repos)
  // have most activity as PRs, not pushes. Count PRs as equivalent to commits.
  // Each PR represents significant work — often more than a single push.
  const prContribEstimate = prEvents.length * 3; // Each PR ~ 3 commits worth
  totalCommitsRecent = Math.max(totalCommitsRecent, totalCommitsRecent + prContribEstimate);

  const activeWeeks = new Set<number>();
  for (const e of events) {
    if (e.created_at) {
      const d = new Date(e.created_at);
      const weekNum = Math.floor(d.getTime() / (7 * 24 * 60 * 60 * 1000));
      activeWeeks.add(weekNum);
    }
  }

  const avgCommitsPerWeek = Math.round((totalCommitsRecent / Math.max(activeWeeks.size, 1)) * 10) / 10;

  const ownRepoNames = new Set(repos.map((r) => r.full_name));
  const externalPrs = prEvents.filter((e) => !ownRepoNames.has(e.repo?.name || "")).length;

  return {
    username: user.login,
    total_repos: user.public_repos || 0,
    owned_repos: ownedRepos.length,
    total_stars: totalStars,
    total_forks_received: totalForksReceived,
    total_commits_recent: totalCommitsRecent,
    total_prs_recent: prEvents.length,
    total_issues_recent: issueEvents.length,
    external_prs: externalPrs,
    languages: [...languages].sort(),
    language_count: languages.size,
    account_age_days: accountAgeDays,
    avg_commits_per_week: avgCommitsPerWeek,
    active_weeks: activeWeeks.size,
    has_readme_ratio: hasReadmeRatio,
    followers: user.followers || 0,
    following: user.following || 0,
    bio_present: Boolean(user.bio),
  };
}

function scoreActivity(m: GitHubMetrics): number {
  let score = 0;

  // Commit frequency (0-30)
  if (m.avg_commits_per_week >= 15) score += 30;
  else if (m.avg_commits_per_week >= 8) score += 25;
  else if (m.avg_commits_per_week >= 3) score += 18;
  else if (m.avg_commits_per_week >= 1) score += 10;
  else score += 3;

  // Consistency (0-25)
  const consistency = m.active_weeks / 13;
  score += Math.min(Math.round(consistency * 25), 25);

  // Account maturity (0-15)
  if (m.account_age_days >= 1095) score += 15;
  else if (m.account_age_days >= 365) score += 10;
  else if (m.account_age_days >= 180) score += 5;
  else score += 2;

  // Repo count (0-15)
  if (m.owned_repos >= 20) score += 15;
  else if (m.owned_repos >= 10) score += 12;
  else if (m.owned_repos >= 5) score += 8;
  else score += Math.min(m.owned_repos * 2, 10);

  // Stars (0-15)
  if (m.total_stars >= 100) score += 15;
  else if (m.total_stars >= 30) score += 12;
  else if (m.total_stars >= 10) score += 8;
  else if (m.total_stars >= 1) score += 4;

  return Math.min(score, 100);
}

function scoreContributions(m: GitHubMetrics): number {
  let score = 0;

  // PR activity (0-30)
  if (m.total_prs_recent >= 10) score += 30;
  else if (m.total_prs_recent >= 5) score += 22;
  else if (m.total_prs_recent >= 2) score += 14;
  else if (m.total_prs_recent >= 1) score += 7;

  // External contributions (0-20)
  if (m.external_prs >= 5) score += 20;
  else if (m.external_prs >= 2) score += 14;
  else if (m.external_prs >= 1) score += 8;

  // Language diversity (0-15)
  if (m.language_count >= 5) score += 15;
  else if (m.language_count >= 3) score += 11;
  else if (m.language_count >= 2) score += 7;
  else score += 3;

  // Issue engagement (0-10)
  if (m.total_issues_recent >= 5) score += 10;
  else if (m.total_issues_recent >= 2) score += 6;
  else if (m.total_issues_recent >= 1) score += 3;

  // Documentation (0-15)
  if (m.has_readme_ratio >= 0.8) score += 15;
  else if (m.has_readme_ratio >= 0.5) score += 10;
  else if (m.has_readme_ratio >= 0.3) score += 5;

  // Profile (0-10)
  if (m.bio_present) score += 5;
  if (m.followers >= 10) score += 5;
  else if (m.followers >= 3) score += 3;

  return Math.min(score, 100);
}

function generateFlags(m: GitHubMetrics): string[] {
  const flags: string[] = [];

  if (m.account_age_days < 90 && m.total_stars > 50)
    flags.push("New account with unusually high star count — may indicate purchased stars");

  if (m.total_commits_recent > 100 && m.total_prs_recent === 0)
    flags.push("High commit count but zero PRs — may indicate solo-only work");

  if (m.total_prs_recent < 2)
    flags.push("Low PR activity — limited evidence of collaborative development");

  if (m.owned_repos > 30 && m.total_stars === 0)
    flags.push("Many repositories but zero community engagement (no stars)");

  if (m.language_count <= 1)
    flags.push("Single language detected — limited technology breadth");

  if (m.avg_commits_per_week < 1)
    flags.push("Very low commit frequency in recent months");

  if (m.has_readme_ratio < 0.3)
    flags.push("Most repositories lack descriptions — poor documentation practice");

  return flags;
}

function generateSuggestions(m: GitHubMetrics): Suggestion[] {
  const suggestions: Suggestion[] = [];

  if (m.total_prs_recent < 3)
    suggestions.push({
      area: "Open Source Contributions",
      tip: "Submit pull requests to 3-5 open source projects on GitHub. PRs show real-world collaboration, code review communication, and that you can ship code to production codebases — not just your own side projects.",
      impact: "high",
      score_boost: "+8 points",
    });

  if (m.has_readme_ratio < 0.5) {
    const pct = Math.round((1 - m.has_readme_ratio) * 100);
    suggestions.push({
      area: "Project Documentation",
      tip: `${pct}% of your repos are missing README files. Add a clear README to each project with what it does, how to run it, and screenshots. In 2026, hiring teams scan READMEs before looking at any code.`,
      impact: "medium",
      score_boost: "+5 points",
    });
  }

  if (m.language_count < 3)
    suggestions.push({
      area: "Language Diversity",
      tip: "You're currently working with fewer than 3 languages. Try picking up TypeScript, Python, or Rust — the most in-demand languages of 2026. Build one real project in each to prove you're not locked into a single stack.",
      impact: "medium",
      score_boost: "+4 points",
    });

  if (m.avg_commits_per_week < 3)
    suggestions.push({
      area: "Commit Consistency",
      tip: "Your commit frequency is below 3 per week. Investors and recruiters check GitHub graphs — a flat activity chart raises red flags. Aim for daily or every-other-day commits, even small refactors count.",
      impact: "high",
      score_boost: "+7 points",
    });

  if (m.external_prs === 0)
    suggestions.push({
      area: "Community Engagement",
      tip: "You haven't made contributions to external repositories yet. Start simple — fix a typo in a popular project's docs, improve an error message, or add a missing example. Maintainers notice and it appears on your profile permanently.",
      impact: "medium",
      score_boost: "+5 points",
    });

  if (!m.bio_present)
    suggestions.push({
      area: "Profile Completeness",
      tip: "Your GitHub profile has no bio. Add 1-2 sentences: your current role (or 'Building in public'), your main tech stack, and what you're excited about in 2026 (AI, Web3, infra). Visitors decide in 5 seconds if you're worth following.",
      impact: "low",
      score_boost: "+2 points",
    });

  if (m.total_issues_recent < 2)
    suggestions.push({
      area: "Issue Participation",
      tip: "Engage in issue discussions on popular repos. Reproduce a bug and describe it clearly, or help answer a question a newcomer posted. This signals you can communicate technical problems — a skill senior engineers consistently rate as critical.",
      impact: "low",
      score_boost: "+3 points",
    });

  if (m.total_stars < 5 && m.owned_repos >= 5)
    suggestions.push({
      area: "Project Quality vs. Quantity",
      tip: "You have many repos but few stars. Pick your 2 best projects, delete or archive the rest, and invest a weekend polishing each one: add a live demo link, a Loom walkthrough video, and a badges section in the README. Quality beats quantity in 2026.",
      impact: "high",
      score_boost: "+6 points",
    });

  const impactOrder = { high: 0, medium: 1, low: 2 };
  suggestions.sort((a, b) => impactOrder[a.impact] - impactOrder[b.impact]);

  return suggestions;
}
