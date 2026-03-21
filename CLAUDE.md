# QuestGuard — AI-Verified On-Chain Skill Credentials

## Context
24-hour hackathon project (DotSlash 9.0, Web3 track, SVNIT campus).
4-layer architecture: AI Code Analysis → On-Chain Credential → ZK Privacy → Offline QR Verification.
Integrates into Adventurers Guild (500+ users) as its verification layer.

## Team Plans Synthesized From:
- `DotSlash9_Battle_Plan.md` — Abid's master plan: full 4-layer architecture, ML pipeline, smart contracts, demo script, competitive analysis
- `BUILD_PLAN.md` — Teammate hour-by-hour plan for "CredChain" using EAS + Supabase
- `FEATURES.md` — CredChain feature list: issuance, verification, QR, employer ratings, ZK simulation
- `PRD.md` — CredChain product requirements: 3 user roles (Workers, Issuers, Employers)
- `SERVICES.md` — Tech services reference: Polygon Mumbai (DEPRECATED → use Amoy), EAS SDK, Supabase, Vercel
- `STITCH_PROMPT.md` — UI generation prompt for Stitch tool with design specs and color palette
- `TRD.md` — Technical architecture: Next.js + Supabase + EAS

## Key Decisions (Conflicts Resolved):
- **Custom Solidity contracts over EAS** — shows more technical depth for judges, gives full control
- **Polygon Amoy testnet** (NOT Mumbai — Mumbai is deprecated, chain ID 80002)
- **FastAPI backend required** — ML model can't run in Supabase Edge Functions
- **Project name: QuestGuard** — merged concept from QuestGuard + CredChain
- **Wallet-based auth (MetaMask)** — more appropriate for Web3 track than email OTP
- **Supabase for metadata only** — user profiles, analysis results caching, off-chain data

## Agreed Architecture
```
[Developer] → Submit Code
      ↓
[Layer 1: AI Analysis] — Python FastAPI + scikit-learn
  AST parsing → feature extraction → ML quality scoring → plagiarism check
      ↓
[Layer 2: On-Chain Credential] — Solidity on Polygon Amoy
  CredentialRegistry.sol mints credential with quality score + code hash
      ↓
[Layer 3: Privacy] — ZK Proofs (stretch goal)
  circom circuit: prove score > threshold without revealing score
      ↓
[Layer 4: Offline Verification] — ECDSA-signed QR codes
  Cryptographic signature → scan with phone → verify without internet
```

## Tech Stack
- Frontend: Next.js 14 / TypeScript / Tailwind / ethers.js v6
- Backend: Python FastAPI (ML model serving + code analysis)
- Contracts: Solidity 0.8.20 / Hardhat / Polygon Amoy testnet
- ML: scikit-learn RandomForest, AST-based feature extraction
- ZK: circom + snarkjs (stretch goal)
- QR: ECDSA-signed payloads via eth-account for offline verification
- Wallet: ethers.js + MetaMask
- Database: Supabase (metadata only — user profiles, analysis cache)
- Deploy: Vercel (frontend) + Render (API)

## MVP (Must ship in 24h):
1. Code analysis API (AST parsing + ML quality scoring)
2. Smart contract for credential issuance + verification on Polygon Amoy
3. Frontend: submit code → see analysis → claim credential → view wallet
4. QR code generation + offline verification
5. README.md with architecture diagram

## Stretch (if time permits):
6. Zero-Knowledge Proof for score privacy
7. Employer dashboard + reputation scoring
8. Multi-language code analysis (Python + JavaScript)
9. DAO dispute resolution
10. Animated credential card

## UI Design (from teammate STITCH_PROMPT.md):
- Primary color: #6366f1 (indigo)
- Success color: #22c55e (green)
- Background: #f8fafc (light gray)
- Cards: white bg, shadow-md, rounded-2xl
- Mobile-first responsive layout
- Pages: Landing, Submit Code, Analysis Results, Credential Wallet, Verify, QR Scanner

## API Endpoints (FastAPI Backend):
```
POST /api/analyze        — Submit code, get quality score + metrics
GET  /api/analysis/{id}  — Get stored analysis result
POST /api/credential     — Trigger on-chain credential issuance
POST /api/verify-qr      — Verify a QR code payload offline
GET  /api/health         — Health check + model status
```

## Smart Contracts (Polygon Amoy):
- `CredentialRegistry.sol` — issue, verify, revoke credentials
- `ReputationScore.sol` — employer + developer ratings (stretch)

## Rules
- Ship working features over perfect code — 24h hackathon
- Every API endpoint needs error handling
- Smart contracts must be tested before testnet deploy
- Frontend must be mobile-responsive
- README.md is MANDATORY (judges require it)
- No unused imports, no dead code, no hardcoded secrets
- All ML training code must be reproducible
- Judges value: custom trained ML models, offline-first, NOT AI wrappers

## Monorepo Structure
```
questguard/
├── frontend/          # Next.js 14 + Tailwind + ethers.js
├── backend/           # Python FastAPI — ML model serving
│   ├── app/
│   │   ├── main.py
│   │   ├── analyzer.py
│   │   ├── ml_model.py
│   │   └── qr_signer.py
│   └── requirements.txt
├── contracts/         # Solidity + Hardhat — Polygon Amoy
├── ml-pipeline/       # Training scripts + model artifacts
├── zk-circuits/       # circom circuits (stretch)
├── docs/              # Architecture diagrams
├── CLAUDE.md
└── README.md
```

## Current Phase
PHASE 1: Foundation + Scaffold (Hours 0-2)
- [x] Read all team planning files
- [x] Create unified CLAUDE.md
- [ ] Scaffold monorepo
- [ ] Initialize all subprojects
- [ ] Build AI code analysis pipeline
- [ ] Train ML model
- [ ] FastAPI backend running
