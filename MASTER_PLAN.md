# QuestGuard — MASTER PLAN (Trust Score Platform)
## DotSlash 9.0 | Web3 Track | 24 Hours | SVNIT

> **READ THIS FIRST. This is the single source of truth after the mentor meeting.**

---

## WHAT WE'RE BUILDING (Final Direction)

### One-Line Pitch
> "CIBIL solved trust in lending. QuestGuard solves trust in hiring — AI analyzes your GitHub, resume, and certificates, computes a Trust Score, stores it tamper-proof on blockchain, and employers verify via QR even offline."

### NOT a certificate verification tool. NOT a DigiLocker clone.
We are building a **Trust Score platform** — like CIBIL but for employability.

### The Key Differentiator (what no other team will have)
1. **Multi-signal AI analysis** — not just one input, we analyze GitHub + Resume + LinkedIn + Certificates
2. **Trust Score** — single number (0-100) aggregating all signals
3. **Improvement suggestions** — after scoring, we tell users HOW to improve (mentor's suggestion)
4. **Blockchain proof** — score is tamper-proof on-chain
5. **Offline QR** — employer scans, sees score, zero internet

---

## THE PROBLEM

- 68% of resumes in India contain false claims (HireRight Report)
- Fake certificates cost Rs.500 on Telegram
- Employers have NO reliable way to assess candidates before interviews
- CIBIL solved trust in lending. **Nothing exists for hiring.**
- Affects ALL fields — engineering, medicine, commerce, arts, design

---

## THE PRODUCT FLOW

```
User signs up
    ↓
Connects signals:
  → Links GitHub profile
  → Pastes resume / LinkedIn profile text
  → Uploads certificates (stretch)
    ↓
AI "Agents" analyze each signal (orchestrated via n8n):
  → GitHub Agent: API data → activity score + contribution score
  → Resume Agent: NLP → consistency score + experience score + flags
  → Certificate Agent: OCR + institution matching (stretch)
    ↓
Trust Score Engine:
  → Aggregates all signal scores → Trust Score (0-100)
  → Tiers: Exceptional (85+), Strong (70-84), Average (50-69), Weak (<50)
    ↓
Improvement Suggestions (MENTOR'S KEY ADDITION):
  → "Your GitHub has low PR count — contribute to open source (+8 pts)"
  → "Resume has timeline gap — address it with freelancing/courses (+10 pts)"
  → "Add READMEs to repos — shows communication skills (+5 pts)"
    ↓
Blockchain:
  → Trust Score minted as EAS attestation on testnet
  → Tamper-proof, portable, verifiable
    ↓
QR Code:
  → Encodes Trust Score + ECDSA signature
  → Employer scans → sees score → works OFFLINE
    ↓
Employer Dashboard:
  → View candidate Trust Scores
  → Rate candidates/companies (reverse trust)
```

---

## TECH STACK (Final)

| Layer | Tech | Who Sets Up |
|-------|------|-------------|
| Frontend | Next.js 15 + Tailwind v4 (Ayush's existing code) | Person 3 (Ayush) |
| Backend/DB | Supabase (PostgreSQL + Auth) — already set up | Person 3 (Ayush) |
| AI Processing | Python FastAPI OR n8n workflow nodes | Abid |
| Workflow Orchestration | n8n (multi-agent pipeline) | Abid |
| Blockchain | EAS on Sepolia (or Polygon Amoy if EAS works there) | Person 2 |
| QR | qrcode.react + html5-qrcode (already in codebase) | Person 3 |
| Scraping | Scraping Bee (for LinkedIn data) — stretch | Abid |

---

## WHAT ALREADY EXISTS (Ayush's PR #9)

Ayush built a working frontend prototype. Here's what's there:

### Pages (6)
| Route | What It Does | Status |
|-------|-------------|--------|
| `/` | Landing page — hero, feature cards, how-it-works | Done, needs copy update |
| `/issuer` | Form to issue credential (name, course, institute) | Done, needs to become multi-type submit page |
| `/dashboard` | Lists credentials, QR generation, ZK button | Done, needs Trust Score display |
| `/verify/[uid]` | Shows verified/invalid badge | Done, needs Trust Score display |
| `/scan` | QR scanner (real camera + manual input) | Done, keep as-is |
| `/employer/[id]` | Employer profile, ratings, reviews | Done, keep as-is |

### Components (7)
| Component | Reusable? | Changes Needed |
|-----------|-----------|---------------|
| Navbar | Yes | Update links + name |
| CredentialCard | Partially | Add Trust Score fields |
| QRGenerator | Yes, as-is | Perfect |
| QRScanner | Yes, as-is | Perfect |
| RatingStars | Yes, as-is | Perfect |
| VerificationBadge | Partially | Extend for score tiers |
| ZKModal | Remove or keep as stretch | Currently fake |

### Integrations
- **Supabase**: Connected, 4 tables (users, credentials, employers, ratings), RLS enabled
- **EAS**: Code exists but `DEMO_MODE = true` — needs to be made real
- **Auth**: Missing — needs Supabase Auth added

### Tech Details
- Next.js 15, TypeScript strict, Tailwind v4
- ethers.js v5 (not v6), EAS SDK 2.9.0
- Supabase project ID: `zjidpcnbofpqczyxkdvb`

---

## TEAM ROLES (Updated)

| Person | Role | What They Build | Branch |
|--------|------|----------------|--------|
| **Abid** | AI + Integration Lead | AI engines (GitHub, Resume), n8n workflows, Trust Score algorithm, connects everything | Works on AI engines separately, merges into main |
| **Person 2** | Blockchain | Make EAS REAL (not demo mode), register Trust Score schema, real attestation | `feat/blockchain-real` |
| **Person 3 (Ayush)** | Frontend Lead | Pivot existing UI to Trust Score, add submit hub, Trust Score display, suggestions page | `feat/frontend-pivot` |
| **Person 4** | README + Demo + Data | README (mandatory), architecture diagram, demo script, institution list | `feat/docs-readme` |

### How Integration Works
- Everyone builds on their branch independently
- Abid merges PRs and connects pieces
- Shared interfaces defined below — **don't deviate from these**

---

## SHARED INTERFACES (Code Against These)

### API: Trust Score Analysis

This is what the AI backend returns. Frontend displays this.

```json
{
  "analysis_id": "uuid",
  "trust_score": 78,
  "tier": "Strong",
  "breakdown": {
    "github": {
      "score": 82,
      "metrics": {
        "total_repos": 42,
        "total_commits_last_year": 847,
        "total_stars": 156,
        "total_prs": 23,
        "languages": ["Python", "TypeScript", "Solidity"],
        "account_age_days": 1825,
        "avg_commits_per_week": 16.3,
        "has_readme_ratio": 0.7
      },
      "flags": ["Low PR count relative to commits"],
      "suggestions": [
        {
          "area": "Open Source Contributions",
          "tip": "Submit PRs to 3-5 open source projects to demonstrate collaboration",
          "impact": "high",
          "score_boost": "+8 points"
        },
        {
          "area": "Documentation",
          "tip": "Add README files to repositories missing them (30% of yours lack one)",
          "impact": "medium",
          "score_boost": "+5 points"
        }
      ]
    },
    "resume": {
      "score": 65,
      "flags": [
        "Timeline gap: 8 months between positions (2023-2024)",
        "Skills list doesn't match claimed Senior role"
      ],
      "suggestions": [
        {
          "area": "Career Timeline",
          "tip": "Address the 8-month gap — mention freelancing, courses, or personal projects",
          "impact": "high",
          "score_boost": "+10 points"
        },
        {
          "area": "Skills Alignment",
          "tip": "For a Senior role, highlight leadership and architecture experience",
          "impact": "high",
          "score_boost": "+7 points"
        }
      ]
    },
    "certificate": {
      "score": 92,
      "institution_recognized": true,
      "suggestions": []
    }
  },
  "top_suggestions": [
    "Address resume timeline gap (+10 pts)",
    "Contribute to open source (+8 pts)",
    "Align skills with target role (+7 pts)"
  ]
}
```

### Trust Score Tiers
```
85-100: Exceptional — "Top candidate. Highly recommended."
70-84:  Strong      — "Solid profile. Ready for interviews."
50-69:  Average     — "Some gaps. Review suggestions."
0-49:   Weak        — "Significant improvements needed."
```

### Trust Score Weights
```
GitHub:      35%  (if provided)
Resume:      35%  (if provided)
Certificate: 20%  (if provided)
Completeness: 10% (bonus for providing more signals)

If a signal is not provided, redistribute its weight to others.
```

### EAS Schema (for blockchain attestation)
```
string name, uint8 trustScore, uint8 githubScore, uint8 resumeScore, uint8 certScore, string tier, uint256 analyzedAt
```

### QR Payload
```json
{
  "name": "John Doe",
  "trustScore": 78,
  "tier": "Strong",
  "githubScore": 82,
  "resumeScore": 65,
  "certScore": 92,
  "issuedAt": 1711036800,
  "signature": "0x..."
}
```

### Supabase Tables (Updated)

**Existing tables (keep):** users, credentials, employers, ratings

**New/modified:**
```sql
-- Add to credentials table (or create trust_scores table)
ALTER TABLE credentials ADD COLUMN trust_score integer;
ALTER TABLE credentials ADD COLUMN tier text;
ALTER TABLE credentials ADD COLUMN github_score integer;
ALTER TABLE credentials ADD COLUMN resume_score integer;
ALTER TABLE credentials ADD COLUMN cert_score integer;
ALTER TABLE credentials ADD COLUMN analysis_data jsonb;  -- full breakdown
ALTER TABLE credentials ADD COLUMN suggestions jsonb;     -- improvement tips
```

---

## FRONTEND CHANGES NEEDED (Person 3 / Ayush)

### 1. Rebrand: CredChain → QuestGuard
- Update Navbar title
- Update landing page copy
- Update meta tags in layout.tsx
- New tagline: "Your Hiring Trust Score" or "CIBIL for Careers"

### 2. New/Modified Pages

**Landing Page (`/`) — Update Copy**
```
Old: "Verify Skills, Not Resumes"
New: "Know Your Hiring Trust Score"
Subtitle: "AI analyzes your GitHub, resume, and certificates.
           Blockchain makes it tamper-proof. QR works offline."

Old feature cards: QR, Blockchain, Privacy
New feature cards:
  1. "AI Trust Score" — Multi-signal analysis of your professional profile
  2. "Improvement Coach" — Not just scoring — we tell you how to improve
  3. "Blockchain Verified" — Tamper-proof score on Polygon, QR offline
```

**Submit Hub (`/submit`) — NEW PAGE (replaces /issuer)**
```
Three cards:
  🐙 "Analyze GitHub" → /submit/github
     Input: GitHub username text field
     Button: "Analyze Profile"

  📄 "Analyze Resume" → /submit/resume
     Input: Large textarea (paste resume/LinkedIn text)
     Button: "Analyze Resume"

  📜 "Verify Certificate" → /submit/certificate (stretch)
     Input: File upload
     Button: "Verify Certificate"
```

**GitHub Submit (`/submit/github`) — NEW PAGE**
```
- Input field for GitHub username
- "Analyze" button → calls API → loading state (show "Analyzing commits, repos, PRs...")
- On success → redirect to /analysis/[id]
```

**Resume Submit (`/submit/resume`) — NEW PAGE**
```
- Large textarea for pasting resume text or LinkedIn profile copy
- "Analyze" button → calls API → loading state
- On success → redirect to /analysis/[id]
```

**Analysis Results (`/analysis/[id]`) — MAJOR REWORK**
```
Top section:
  - BIG Trust Score circle (like CIBIL display)
  - Score number (78) + Tier badge ("Strong")
  - Color: green (70+), amber (50-69), red (<50)

Breakdown section:
  - GitHub Score bar: 82/100 ████████░░
  - Resume Score bar: 65/100 ██████░░░░
  - Certificate Score: 92/100 █████████░ (if provided)

Flags section:
  - Warning cards: "Timeline gap detected", "Low PR count"

IMPROVEMENT SUGGESTIONS section (⭐ THE MONEY FEATURE):
  - Ordered by impact (high → medium → low)
  - Each suggestion card shows:
    - Area (e.g., "Open Source")
    - Tip (actionable advice)
    - Impact badge (High/Medium/Low)
    - Score boost estimate ("+8 points")

Bottom:
  - "Claim Trust Score" button → connects wallet → mints EAS attestation
  - "Generate QR" button → generates signed QR code
```

**Dashboard (`/dashboard`) — UPDATE**
```
- Show Trust Score prominently (not just credential list)
- "My Trust Score: 78 — Strong"
- Breakdown bars
- "View Suggestions" link
- QR generation for Trust Score
- History of analyses
```

**Verify Page (`/verify/[uid]`) — UPDATE**
```
Instead of just "Verified ✅ / Invalid ❌":
- Show Trust Score: 78
- Show tier: "Strong"
- Show breakdown bars
- "Verified on Polygon" badge
- "Scanned Offline" badge (if QR mode)
```

### 3. New Component: TrustScoreCircle
```tsx
// Big circular score display (like CIBIL)
// Props: score (0-100), tier (string), size (sm/md/lg)
// Colors: green (70+), amber (50-69), red (<50)
// Animated fill on mount
```

### 4. New Component: SuggestionCard
```tsx
// Props: area, tip, impact (high/medium/low), scoreBoost
// Green border for high impact, amber for medium, gray for low
// Icon based on area (GitHub icon, document icon, etc.)
```

### 5. API Client (update `lib/api.ts`)
```typescript
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function analyzeGithub(username: string) {
  const res = await fetch(`${API_URL}/api/verify/github`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username }),
  });
  return res.json(); // Returns shape from "Shared Interfaces" above
}

export async function analyzeResume(text: string) {
  const res = await fetch(`${API_URL}/api/verify/resume`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  return res.json();
}

export async function getAnalysis(id: string) {
  const res = await fetch(`${API_URL}/api/analysis/${id}`);
  return res.json();
}
```

### 6. Environment Variables Needed
```env
# Add to .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000    # Abid's FastAPI (dev)
# Later: https://questguard-api.onrender.com (prod)
```

---

## BLOCKCHAIN CHANGES NEEDED (Person 2)

### Goal: Make ONE real attestation work

### Step 1: Pick a Network Where EAS Works
- **Best bet: Sepolia** — EAS is definitely deployed there
- EAS contract on Sepolia: `0xC2679fBD37d54388Ce493F1DB75320D236e1815e`
- Schema Registry on Sepolia: `0x0a7E2Ff54e76B8E6659aedc9103FB21c038050D0`
- Get Sepolia ETH: https://sepoliafaucet.com or https://faucets.chain.link

### Step 2: Register Trust Score Schema
```
string name, uint8 trustScore, uint8 githubScore, uint8 resumeScore, uint8 certScore, string tier, uint256 analyzedAt
```

Script to register:
```typescript
import { SchemaRegistry } from "@ethereum-attestation-service/eas-sdk";
import { ethers } from "ethers";

const SCHEMA_REGISTRY = "0x0a7E2Ff54e76B8E6659aedc9103FB21c038050D0"; // Sepolia

async function registerSchema() {
  const provider = new ethers.providers.JsonRpcProvider("YOUR_SEPOLIA_RPC");
  const signer = new ethers.Wallet("YOUR_PRIVATE_KEY", provider);

  const registry = new SchemaRegistry(SCHEMA_REGISTRY);
  registry.connect(signer);

  const tx = await registry.register({
    schema: "string name, uint8 trustScore, uint8 githubScore, uint8 resumeScore, uint8 certScore, string tier, uint256 analyzedAt",
    resolverAddress: "0x0000000000000000000000000000000000000000",
    revocable: true,
  });

  const uid = await tx.wait();
  console.log("Schema UID:", uid);
  // SHARE THIS UID WITH EVERYONE
}
```

### Step 3: Update eas.ts
- Change `DEMO_MODE = false`
- Update EAS contract address to Sepolia
- Update schema UID to the one you registered
- **CRITICAL: Move private key to server-side** — don't use `NEXT_PUBLIC_PRIVATE_KEY`
  - Option A: Create a Next.js API route (`/api/attest`) that signs server-side
  - Option B: Use MetaMask signer from the user's wallet (simpler for hackathon)

### Step 4: Test
- Issue one attestation
- Read it back
- Share the schema UID + network info with team

### After Deploying — Share on the Issue:
1. Network: Sepolia (chain ID 11155111)
2. EAS contract: `0xC2679fBD37d54388Ce493F1DB75320D236e1815e`
3. Schema UID: `0x...` (you fill this after registering)
4. Explorer link to the schema

---

## README REQUIREMENTS (Person 4)

### This is MANDATORY for submission. Judges require it.

```markdown
# QuestGuard — Your Hiring Trust Score

> CIBIL solved trust in lending. QuestGuard solves trust in hiring.

## The Problem
- 68% of resumes in India contain false claims
- Fake certificates cost Rs.500 on Telegram
- Employers have no reliable pre-interview assessment
- No "CIBIL" exists for hiring

## The Solution
QuestGuard computes a **Trust Score** (0-100) by analyzing multiple signals:

| Signal | AI Technique | What It Catches |
|--------|-------------|----------------|
| GitHub Profile | API analysis + activity scoring | Fake/inflated profiles, low contribution quality |
| Resume | NLP + timeline analysis | Gaps, skill mismatches, exaggeration |
| Certificates | OCR + institution matching | Fake degrees, unrecognized institutions |

### But we don't just score you — we help you improve.
After analysis, QuestGuard provides **actionable improvement suggestions**:
- "Contribute to open source (+8 pts)"
- "Address timeline gap in resume (+10 pts)"
- "Add documentation to repositories (+5 pts)"

### Blockchain makes it tamper-proof.
Your Trust Score is minted as an EAS attestation — permanent, verifiable, portable.

### QR works offline.
Employers scan a QR code → see your Trust Score → even without internet.

## Architecture
[INSERT DIAGRAM — Mermaid or image]

User → Frontend (Next.js) → n8n Workflow → AI Agents (GitHub/Resume/Cert)
                                            → Trust Score Engine
                                            → Improvement Suggestions
                         → EAS Attestation (Sepolia)
                         → QR Code (ECDSA signed, offline-verifiable)

## Tech Stack
| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15 + Tailwind v4 |
| Backend/DB | Supabase (PostgreSQL + Auth) |
| AI Pipeline | Python FastAPI + n8n workflows |
| Blockchain | EAS on Sepolia |
| QR | qrcode.react + html5-qrcode |

## How the AI Works
### GitHub Analysis
- Pulls data via GitHub API: repos, commits, PRs, stars, languages
- Scores: Activity (commit frequency, consistency) + Contributions (PRs, diversity)
- Flags suspicious patterns (new account + many stars, no PRs)

### Resume Analysis
- Extracts employment timeline, skills, role claims
- Checks: timeline gaps, skill-role alignment, career progression logic
- Flags: gaps, mismatches, keyword stuffing

### Trust Score
- Weighted aggregation: GitHub (35%) + Resume (35%) + Certificates (20%) + Completeness (10%)
- Tiers: Exceptional (85+), Strong (70-84), Average (50-69), Weak (<50)

## Setup & Run
[Person 4: fill these after testing with the team]

## Screenshots
[Capture after frontend pivot is done]

## Team
| Name | Role |
|------|------|
| Abid | AI Engineer + Architect |
| [Person 2] | Blockchain Engineer |
| Ayush | Frontend Lead |
| [Person 4] | Data + Docs + Demo |

## Built at DotSlash 9.0 — SVNIT, March 2026
```

### Also prepare:
- Architecture diagram (Mermaid, Excalidraw, or draw.io)
- Demo script (see demo flow below)
- Judge Q&A answers

---

## DEMO FLOW (3 Minutes)

**[0:00-0:15] Problem**
"CIBIL solved trust in lending. Nobody has solved trust in hiring. 68% of resumes are fake."

**[0:15-0:50] GitHub Analysis**
→ Enter GitHub username → AI analyzes
→ Score: 82/100. Flags: "Low PR count."
→ Suggestion: "Contribute to open source. +8 points."

**[0:50-1:20] Resume Analysis**
→ Paste resume → AI analyzes
→ Score: 65/100. Flags: "Timeline gap. Skills mismatch."
→ Suggestion: "Address the gap. Align skills to role. +17 points."

**[1:20-1:50] Trust Score**
→ Combined: Trust Score = 78 / Strong
→ "Here's your score. Here's exactly how to improve it."
→ Mint on blockchain → real EAS attestation

**[1:50-2:20] QR + Offline**
→ Generate QR → airplane mode → scan → Trust Score: 78 ✅
→ "Works at a rural job fair. Zero internet."

**[2:20-2:50] Employer Side**
→ Employer sees candidate scores
→ Can rate candidates too — reverse trust

**[2:50-3:00] Close**
"Not another certificate wallet. Not another LinkedIn clone. We're building CIBIL for hiring."

---

## IMPORTANT NOTES

### What's REAL vs SIMULATED
| Feature | Must Be Real | Can Simulate |
|---------|-------------|-------------|
| GitHub analysis | YES — demo centerpiece | — |
| Resume analysis | YES — rule-based NLP is fine | — |
| Trust Score | YES — weighted math | — |
| Suggestions | YES — rule-based mapping | — |
| EAS attestation | Need at least ONE real tx | — |
| QR offline verify | — | URL-based redirect OK for demo |
| LinkedIn scraping | — | Paste text instead |
| ZK proofs | — | Simulated modal OK |
| n8n workflow | Show it working | Can hardcode connections |

### Security
- NEVER put private keys in `NEXT_PUBLIC_*` env vars (they're exposed to browser)
- Use server-side API routes for blockchain signing
- Keep Supabase anon key in env, never commit `.env.local`

### Git Workflow
```
main (always deployable)
  ├── feat/frontend-pivot    (Ayush — UI changes)
  ├── feat/blockchain-real   (Person 2 — EAS)
  ├── feat/docs-readme       (Person 4 — README)
  └── Abid merges everything + builds AI engines
```
