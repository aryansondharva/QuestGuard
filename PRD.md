# QuestGuard — Product Requirement Document (PRD)

## Product Overview

**QuestGuard** is an AI-powered skill verification engine that analyzes developer code submissions, scores quality with a custom ML model, and issues tamper-proof on-chain credentials — verifiable offline via QR code, with zero-knowledge privacy.

> **One-Line Pitch:** "AI analyzes your code. Blockchain proves your skills. QR verifies offline. Zero trust required."

This is the merged vision of QuestGuard (AI + blockchain) and CredChain (credential verification platform).

---

## The Problem (India-specific, real, emotional)

- **68% of resumes in India contain exaggerated or false claims** (HireRight India Employment Screening Report)
- Fake degree certificates available for Rs.500 on Telegram
- Real skilled developers can't PROVE what they've built — portfolios are self-reported, LinkedIn endorsements are meaningless
- Employers waste crores on bad hires because verification is broken
- No system combines: AI code analysis + blockchain trust + privacy + offline access

---

## Goals (24h MVP)

1. Developers can submit code and receive an AI-generated quality assessment
2. High-quality code earns an on-chain credential on Polygon (tamper-proof)
3. Credentials are shareable via cryptographically signed QR codes
4. Employers can verify credentials offline — zero internet required
5. Demonstrate privacy-preserving verification (ZK simulation or real circuit)

---

## Target Users

### 1. Developers (Workers)
- Students, job seekers, freelancers
- Want to PROVE their skills with verifiable evidence
- Submit code → get analyzed → earn credentials

### 2. Issuers (QuestGuard Platform / Adventurers Guild)
- The AI system acts as the automated issuer
- Analyzes code, generates score, triggers credential minting
- In production: Adventurers Guild (500+ users) integrates this as its verification layer

### 3. Employers (Verifiers)
- Recruiters, HR teams, hiring managers
- Scan QR or enter credential ID to verify
- See skill type, quality score, and verification status

---

## Core Features (MVP Scope)

### 1. AI Code Analysis (Layer 1) — THE DIFFERENTIATOR
- Developer submits Python code
- AST parsing extracts 12+ quality metrics
- Custom-trained ML model (RandomForest) scores quality 0-100
- Grade assignment: A (85-100), B (70-84), C (55-69), D (40-54), F (0-39)
- Improvement suggestions based on weak areas
- Plagiarism detection via code similarity

**Why this matters for judges:** "Higher value for custom trained ML models" + "Avoid AI wrappers" — we do REAL static analysis + ML scoring, not GPT prompting.

### 2. On-Chain Credential Issuance (Layer 2)
- Code passes quality threshold → smart contract mints credential
- CredentialRegistry.sol on Polygon Amoy testnet
- Stores: recipient, skill type, quality score, code hash, timestamp
- Immutable, tamper-proof, publicly verifiable

### 3. QR Code Sharing (Layer 4)
- Credential data serialized + ECDSA signed
- QR code generated from signed payload
- Shareable, printable, works on any phone

### 4. Offline Verification (Layer 4)
- Scan QR → extract payload + signature
- Recover signer address → check against known issuer
- Display result: Verified/Invalid + credential details
- **ZERO internet required** — pure cryptographic verification

### 5. Privacy Verification (Layer 3 — Stretch)
- ZK proof: "My score is above 80" without revealing exact score
- circom circuit + snarkjs (if time permits)
- Fallback: simulated ZK modal for demo

### 6. Employer Reputation (Stretch)
- Workers rate employers (1-5 stars + review)
- On-chain trust score — can't be deleted or manipulated
- Accountability on both sides of hiring

---

## Out of Scope (24h MVP)

- Full DAO governance
- Multi-chain support
- Tokenomics / token issuance
- JavaScript code analysis (Python only for MVP)
- Real-time collaborative features
- Payment processing

---

## User Flows

### Developer Flow
1. Open QuestGuard → "Submit Code" page
2. Paste Python code into editor
3. Click "Analyze" → see quality score, grade, metrics, suggestions
4. Connect MetaMask wallet (Polygon Amoy)
5. Click "Claim Credential" → transaction mints on-chain credential
6. View credential in wallet page
7. Generate QR code → share with employers

### Employer Flow
1. Open QuestGuard → "Verify" page
2. Scan QR code with phone camera (works offline!)
3. OR enter credential ID manually
4. See verification result: Verified + skill type + score + date

---

## Success Metrics (Demo Day)

- Full flow works end-to-end in under 3 minutes
- AI analysis returns score in <2 seconds
- Credential mints on Polygon Amoy (real transaction)
- QR verification works in airplane mode
- UI is clean, mobile-responsive, demo-friendly

---

## Demo Script (3 Minutes)

**[0:00-0:20] Problem** — "68% of resumes in India contain false claims..."

**[0:20-1:00] AI Analysis** — Paste code, show real-time analysis, quality score 87/100, "This is a custom-trained ML model using AST parsing — not a GPT wrapper."

**[1:00-1:40] On-Chain Credential** — Connect MetaMask, claim credential, show Polygon transaction. "This credential is now on the blockchain. It cannot be faked."

**[1:40-2:10] Offline Verification** — Generate QR, turn on airplane mode, scan QR, show "Verified". "Zero internet. Works at a rural job fair in Rajasthan."

**[2:10-2:40] Real-World Integration** — "This isn't a hackathon toy. QuestGuard is being built as the verification layer for Adventurers Guild — a live platform with 500+ users."

**[2:40-3:00] Close** — "India has 5 million developers and a trust crisis. QuestGuard makes skills real, verifiable, private, and trusted."
