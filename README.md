# QuestGuard — Your Hiring Trust Score

🚀 **Live Demo:** [https://tech-assassin.vercel.app](https://tech-assassin.vercel.app)

> **CIBIL solved trust in lending. QuestGuard solves trust in hiring.**

## 🚨 The Problem

- **68% of resumes in India contain false claims** (HireRight Report).
- **Fake certificates** cost ₹500 on Telegram and are untraceable.
- Employers have **no reliable pre-interview assessment** method.
- **No baseline "CIBIL" exists** for professional hiring evaluations.
- Existing verification systems are binary ("Verified / Not Verified") and do not account for overall profile strength.

## 💡 The Solution

QuestGuard computes a holistic **Trust Score** (0-100) by analyzing multiple professional signals.

| Signal | AI Technique | What It Catches |
|--------|-------------|----------------|
| **GitHub Profile** | API analysis + Activity scoring | Fake/inflated profiles, low contribution quality |
| **Resume & LinkedIn** | NLP + Timeline analysis | Gaps, skill mismatches, title exaggeration |
| **Certificates** | OCR + Institution matching | Fake degrees, unrecognized 'diploma mills' |

### 🚀 The Improvement Engine
We don't just score you — we help you improve. After analysis, QuestGuard provides **actionable improvement suggestions**:
- "Contribute to open source projects (+8 pts)"
- "Address the 8-month timeline gap in your resume (+10 pts)"
- "Add documentation/READMEs to your active repositories (+5 pts)"

### 🔗 Tamper-Proof & Verifiable
- **Blockchain**: Your Trust Score is minted as an EAS (Ethereum Attestation Service) attestation on the Sepolia network. It's permanent, verifiable, and portable.
- **Offline QR**: Employers scan your candidate QR code and instantly view your Trust Score and exact metadata — working perfectly even in an offline / low-bandwidth job fair.

---

## 🏗️ Architecture & Orchestration

QuestGuard uses an agentic architecture orchestrated by **n8n**. When a candidate submits their signals, multiple specialized AI agents fire in parallel to analyze, cross-reference, and verify claims.

```mermaid
graph TD
    User((Candidate)) -->|GitHub / Resume| Web[Next.js Frontend]
    Web -->|POST /api/analyze| Orchestrator{n8n Orchestrator}
    
    subgraph AI Agents
        Orchestrator -->|GH API| GH[GitHub Agent]
        Orchestrator -->|NLP| RS[Resume Agent]
        Orchestrator -->|OCR| CT[Cert Agent]
    end
    
    GH -->|Activity Data| Aggregator[Trust Engine]
    RS -->|Timeline Data| Aggregator
    CT -->|Credential Data| Aggregator
    
    Aggregator -->|Compute| Score[Final Trust Score]
    Aggregator -->|Actionable| Tips[Improvement Tips]
    
    Score -->|Persist| DB[(Supabase)]
    Score -->|Anchor| EAS[EAS Sepolia]
    
    EAS -->|UID| QR[QR Generator]
    QR -->|Scan| VerifyApp[Offline Verifier]
```

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 15, React 19, Tailwind CSS v4, Lucide Icons |
| **Backend/Auth**| Supabase (PostgreSQL, Row Level Security) |
| **AI Pipeline** | Python FastAPI, n8n orchestrator |
| **Blockchain** | Polygon / Sepolia (EAS Contract: `0xC2679fBD37d5...`) |
| **QR Handling** | `qrcode.react`, `html5-qrcode` |

## 🤖 n8n Workflow Automation

We use **n8n** as our core orchestration engine to process credentials intelligently without overloading the frontend backend. 

1. **Webhook Trigger:** Frontend submits `github_username` or `resume_text` to the n8n webhook (`N8N_analysis_webhook`).
2. **Data Enrichment (HTTP Nodes):** n8n sequentially calls the GitHub API (GraphQL + REST) to gather all raw metrics.
3. **AI Agents (LLM Nodes):** We route the raw text/data to specialized AI nodes (e.g., OpenAI or local models) customized for strict JSON output grading.
4. **Scoring Nodes (Code Nodes):** Custom JavaScript processes the normalized AI output, flags discrepancies, and calculates the exact Trust Score using our weighted formulas.
5. **Response:** Webhook replies back to the Next.js frontend with the fully formed `TrustScoreResponse` object.

## 🧠 How the AI Works

### GitHub Analysis
- **Data Gathering:** Pulls data via GitHub API (repos, commits, PRs, stars, languages).
- **Scoring:** Activity (commit frequency, consistency) + Contributions (PRs, diversity).
- **Flags:** Identifies suspicious patterns (e.g., new account + many stars but zero PRs).

### Resume Analysis
- **NLP Parsing:** Extracts employment timeline, skills, and role claims.
- **Checks:** Looks for timeline gaps, skill-role alignment, career progression logic.
- **Flags:** Gaps, mismatches, keyword stuffing.

### Trust Score Aggregation
- **Weighted Math:** GitHub (35%) + Resume (35%) + Certificates (20%) + Completeness Bonus (10%).
- **Tiers:** Exceptional (85+), Strong (70-84), Average (50-69), Weak (<50).

---

## 🚀 Setup & Run

### Prerequisites
- Node.js > 18.x
- Git

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/DotSlash-9-0/Tech-Assassin.git
   cd Tech-Assassin/credchain
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Setup Environment Variables

Create a `.env.local` inside the `credchain` directory:
```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_VERCEL_URL=https://tech-assassin.vercel.app

NEXT_PUBLIC_SUPABASE_URL=https://zjidpcnbofpqczyxkdvb.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI...[your_anon_key]

NEXT_PUBLIC_EAS_CONTRACT_ADDRESS=0xC2679fBD37d54388Ce493F1DB75320D236e1815e
NEXT_PUBLIC_SCHEMA_UID=0x0000000000000000000000000000000000000000000000000000000000000000 # Update when available
NEXT_PUBLIC_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
NEXT_PUBLIC_CHAIN_ID=11155111

NEXT_PUBLIC_API_URL=http://localhost:8000
N8N_analysis_webhook=your_n8n_webhook_url
```

4. **Verify the Application Runs:**
   Start the Next.js development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000)

---

## 📸 Screenshots

*(Replace with actual screenshots of the application post-integration)*

| Trust Score Result | Submission Hub | Dashboard View | Output QR Scan |
| :---: | :---: | :---: | :---: |
| ![Trust Score Placeholder](public/landing_page_ui.png) | ![Hub Placeholder](public/submit_hub_ui.png) | ![Dashboard Placeholder](public/dashboard_ui.png) | ![Scan Placeholder](public/scan_ui.png) |

---

## 👥 Team Tech-Assassin
Built during **DotSlash 9.0 Hackathon — March 2026** at SVNIT.

| Name | Role |
|------|------|
| **Abid** | AI Engineer & Architect |
| **Ayush** | Blockchain Engineer/architech |
| **Person 2** | Frontend Lead |
| **Person 4** | Data, Documentation & Integrations |

---

## 🗣️ Judge Q&A Cheat Sheet

- **"This already exists via credential wallets."**
  *Our angle:* "Credential verification exists. Trust SCORING across multiple signals doesn't. We're not DigiLocker — we're CIBIL for hiring. We analyze behavior, not just paper."
  
- **"Why do you need blockchain for this?"**
  *Our angle:* "The Trust Score must be portable, tamper-proof, and universally accessible. No single employer should control it. The blockchain is the layer of immutable truth, allowing completely offline QR checks."

- **"Is the AI real?"**
  *Our angle:* "Yes — GitHub API analysis scores real activity tracking. The Resume NLP parses actual text vectors for sequence consistency. We're running deterministic pipelines, not just GPT wrappers."

- **"What's the 'Improvement Engine'?"**
  *Our angle:* "Our platform doesn't just judge you, it coaches you. It provides granular actions (e.g. 'Fix an 8-month gap', 'Contribute to open source') attached to estimated score point boosts, Gamifying user improvement."
