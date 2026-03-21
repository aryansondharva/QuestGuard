# QuestGuard — 24-Hour Build Plan

## Team of 4 — Role Split

| Role | Person | Responsibility | GitHub Issue |
|------|--------|---------------|-------------|
| ML Engineer + Architect | Abid | AI code analysis pipeline, FastAPI backend, system integration | #2, #6 |
| Web3 Engineer | Person 2 | Smart contracts (Solidity/Hardhat), Polygon Amoy deployment, ZK proofs | #3 |
| Frontend Lead | Person 3 | Next.js UI, MetaMask wallet, QR generation/scanning, all pages | #4 |
| Data + Docs + Demo | Person 4 | Training data, README (mandatory), architecture diagrams, demo prep | #5 |

---

## Phase 0: Planning + Setup (Hours 0-2) — ALL TOGETHER

### Everyone:
- [ ] Read all planning docs: `PRD.md`, `TRD.md`, `BUILD_PLAN.md`, `FEATURES.md`, `CLAUDE.md`
- [ ] Set up development environment
- [ ] Clone repo, create your feature branch

### Abid:
- [ ] Create monorepo scaffold (directories for frontend, backend, contracts, ml-pipeline)
- [ ] Initialize Python backend with FastAPI + requirements
- [ ] Initialize ml-pipeline directory
- [ ] Create `.env.example` with all required variables
- [ ] Deploy blank Next.js to Vercel (live URL from minute 1)

### Person 2 (Web3):
- [ ] Set up MetaMask with Polygon Amoy testnet (chain ID 80002)
- [ ] Get test MATIC from https://faucet.polygon.technology (select Amoy)
- [ ] Initialize Hardhat project (TypeScript) in `contracts/`
- [ ] Install OpenZeppelin contracts

### Person 3 (Frontend):
- [ ] Initialize Next.js 14 in `frontend/` (TypeScript + Tailwind + App Router)
- [ ] Install: ethers@6, qrcode, html5-qrcode, framer-motion
- [ ] Set up Tailwind with design tokens from `STITCH_PROMPT.md`
- [ ] Create basic layout + navbar component

### Person 4 (Data/Docs):
- [ ] Start writing `generate_data.py` for synthetic training data
- [ ] Set up README.md skeleton with all required sections
- [ ] Start architecture diagram (Mermaid, Excalidraw, or draw.io)

---

## Phase 1: Core Build — Parallel Sprint (Hours 2-8)

### Abid (ML Pipeline + API):
- [ ] Build `analyzer.py` — AST parser extracting 12 code quality metrics
- [ ] Build `generate_data.py` — 500+ synthetic Python code samples
- [ ] Build `train.py` — Train RandomForest, save model, print metrics
- [ ] Build `main.py` — FastAPI with `/api/analyze` endpoint
- [ ] Build `qr_signer.py` — ECDSA signing/verification for QR payloads
- [ ] Test: submit Python code → get quality score + grade + suggestions

**Checkpoint (Hour 8):** `POST /api/analyze` works and returns real ML-scored results.

### Person 2 (Smart Contracts):
- [ ] Write `CredentialRegistry.sol` with all functions:
  - `issueCredential(recipient, skillType, qualityScore, codeHash)`
  - `verifyCredential(id)`
  - `revokeCredential(id)`
  - `getRecipientCredentials(address)`
- [ ] Write unit tests for all contract functions
- [ ] Run tests with Hardhat (`npx hardhat test`)
- [ ] Deploy to Polygon Amoy testnet
- [ ] Document deployed contract address

**Checkpoint (Hour 8):** Contract deployed on Amoy, issue + verify working.

### Person 3 (Frontend Pages):
- [ ] Landing page (`/`) — hero, feature cards, CTAs
- [ ] Submit Code page (`/submit`) — code textarea + analyze button
- [ ] Analysis Results page (`/analysis/[id]`) — score, grade, metrics, suggestions
- [ ] MetaMask wallet connection (ethers.js v6)
- [ ] Network check: auto-prompt to switch to Polygon Amoy

**Checkpoint (Hour 8):** Can submit code and see analysis results (mock data OK if API not ready).

### Person 4 (Training Data):
- [ ] Generate 500+ synthetic Python samples (varying quality levels)
- [ ] Label quality based on features (docstrings, error handling, complexity, etc.)
- [ ] Save as JSON/CSV for training pipeline
- [ ] Help Abid with data pipeline + model validation

**Checkpoint (Hour 8):** Training data ready, model training can begin.

---

## Phase 2: Connect + Integrate (Hours 8-14)

### Abid (Integration Lead):
- [ ] Connect FastAPI → Smart Contract (web3.py or ethers call for credential minting)
- [ ] `/api/credential` endpoint triggers on-chain `issueCredential()`
- [ ] CORS configured for frontend domain
- [ ] Deploy FastAPI to Render (free tier)
- [ ] Share API URL + contract address with frontend team

### Person 2 (Web3 — Advanced):
- [ ] Export contract ABI for frontend
- [ ] Help Abid with contract integration from backend
- [ ] (Stretch) Start `ReputationScore.sol` — employer ratings
- [ ] (Stretch) Start ZK circuit with circom:
  ```
  // Prove score > threshold without revealing score
  signal input score;       // private
  signal input threshold;   // public
  signal output valid;
  ```

### Person 3 (Frontend — Wire Up):
- [ ] Connect Submit page → `POST /api/analyze` (real API)
- [ ] Connect Analysis page → `GET /api/analysis/{id}`
- [ ] Build Credential Wallet page (`/wallet`) — list credentials from contract
- [ ] Build Verify page (`/verify`) — scan QR or enter ID
- [ ] Build QR Scanner page (`/scan`) — camera + manual fallback
- [ ] Credential claiming: "Claim Credential" → MetaMask transaction

### Person 4 (README Progress):
- [ ] Fill in architecture section with real diagram
- [ ] Document ML model: features, training process, metrics
- [ ] Document smart contract: address, functions, events
- [ ] Start capturing screenshots of working pages

**Checkpoint (Hour 14):** Full flow works: submit code → analysis → claim credential → view in wallet.

---

## Phase 3: Polish + QR System (Hours 14-18)

### Abid:
- [ ] End-to-end testing: full demo flow
- [ ] Edge case handling (empty code, syntax errors, huge files)
- [ ] API performance optimization (analysis < 2 seconds)

### Person 2:
- [ ] Gas optimization on contracts
- [ ] (Stretch) ZK proof generation + verification working
- [ ] (Stretch) Deploy ReputationScore.sol

### Person 3:
- [ ] QR code generation from credential data (ECDSA signed)
- [ ] QR scanner with offline verification logic
- [ ] **TEST: Airplane mode QR verification on real phone**
- [ ] Employer profile page with reputation (stretch)
- [ ] UI polish: loading states, error states, animations
- [ ] Mobile responsiveness on ALL pages

### Person 4:
- [ ] Complete README with all sections
- [ ] Screenshots of every page
- [ ] Architecture diagram finalized
- [ ] Start demo script preparation

**Checkpoint (Hour 18):** QR generation + offline verification working. UI polished.

---

## Phase 4: Demo Prep + Final Testing (Hours 18-22)

### Everyone:
- [ ] Full E2E test: submit code → analysis → credential → QR → offline verify
- [ ] Test on Polygon Amoy: real transactions go through
- [ ] Test offline QR on real phone (airplane mode)
- [ ] Deploy final versions:
  - Vercel (frontend)
  - Render (backend API)
  - Polygon Amoy (contracts)

### Person 4 (Lead on Demo):
- [ ] Finalize README.md — last chance to update
- [ ] Record backup demo video
- [ ] Prepare presentation slides (if needed)
- [ ] Write judge Q&A answers

---

## Phase 5: Submission + Rehearsal (Hours 22-24)

- [ ] Practice 3-minute demo flow (see PRD.md for script)
- [ ] Ensure all URLs are live and working
- [ ] Submit on official hackathon platform
- [ ] Prepare for judge Q&A:
  - "Why blockchain?" → Credentials must be tamper-proof, no central authority can fake them
  - "Why not a database?" → Anyone can alter a DB, blockchain is immutable + publicly verifiable
  - "Is the ML real?" → Yes — trained on 500+ samples, AST features, not a GPT wrapper. Here's the training script.
  - "Is the ZK real?" → [Real circuit if shipped / Simulated for demo, real implementation post-hackathon]
  - "What about scale?" → Polygon handles 7000+ TPS, ML inference < 100ms
- [ ] Buffer time for last-minute fixes

---

## Git Workflow

```
main (protected — always deployable)
  ├── feat/ml-pipeline     (Abid — backend + ML)
  ├── feat/contracts       (Person 2 — smart contracts)
  ├── feat/frontend        (Person 3 — UI + QR)
  └── feat/data-docs       (Person 4 — training data + README)
```

**Rules:**
- Merge to main every 4 hours via PR
- Test before merging — main must always be deployable
- Use conventional commits: `feat:`, `fix:`, `docs:`, `test:`
- Never push secrets to git — use `.env` files

---

## MVP Priorities (What MUST Ship)

| Priority | Feature | Owner | Hours |
|----------|---------|-------|-------|
| P0 | AI code analysis API | Abid | 6h |
| P0 | Smart contract (issue + verify) | Person 2 | 6h |
| P0 | Frontend (submit → results → wallet → verify) | Person 3 | 10h |
| P0 | QR generation + offline verify | Person 3 + Abid | 4h |
| P0 | README.md | Person 4 | 4h |
| **Total MVP** | | | **~20h parallel** |

## Stretch Goals (If Time Permits)

| Priority | Feature | Owner | Hours |
|----------|---------|-------|-------|
| P1 | ZK proof circuit (circom) | Person 2 | 4h |
| P1 | Employer reputation (ReputationScore.sol) | Person 2 | 3h |
| P1 | Employer dashboard UI | Person 3 | 3h |
| P2 | JavaScript code analysis | Abid | 2h |
| P2 | Animated credential card | Person 3 | 2h |

---

## Risk Mitigation

| Risk | Mitigation |
|------|-----------|
| Smart contract bugs | Use OpenZeppelin base, test extensively, testnet only |
| ML model accuracy | Even 70% is impressive for hackathon — focus on the pipeline, not perfection |
| ZK proofs too complex | Fallback: simulated ZK modal in frontend (still demonstrates the concept) |
| 24h not enough | MVP priorities are clear — stretch goals are optional |
| Internet issues at venue | Pre-deploy everything before going. Local dev servers as backup |
| Polygon faucet down | Get test MATIC early. Have a pre-funded wallet ready |
| API slow | Pre-compute analysis for demo code samples |
