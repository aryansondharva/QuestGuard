# 🛡️ QuestGuard: The "CIBIL" of Technical Trust

QuestGuard is an AI-powered technical trust and identity verification platform. It solves the "Trust Gap" in hiring by quantifying a developer's professional credibility into a single, tamper-proof **Trust Score** — minted on-chain and verifiable via QR.

**Built for the DotSlash 9.0 Hackathon (SVNIT).**

---

## 📽️ The Problem
- **68%** of technical resumes contain false claims or exaggerated timelines.
- Fake certificates are easily forgeable or bought for as little as ₹500.
- Employers spend weeks manually verifying GitHubs and Wallets.

## 🛡️ The Solution: QuestGuard
QuestGuard creates an aggregate technical "Credit Score" by cross-verifying multiple identities:
1.  **GitHub Profile:** Real-time analysis of commit consistency, PR frequency, and OS contributions.
2.  **Professional Resume:** AI-driven timeline consistency check and keyword-exaggeration detection.
3.  **Web3 Wallet:** Verifying long-term ecosystem participation and on-chain identity.

---

## ✨ Key Features (Implemented)

### 🤖 AI Trust Score Engine
- **Multi-Signal Parallel Analysis:** Analyze GitHub, Resume (PDF Extraction), and Wallet simultaneously.
- **Persona-Aware Logic:** Scoring weights automatically adjust if you are a **Student**, **Industry Professional**, or **Mentor**.
- **AI Trust Insights:** Rule-based narrative summary generated based on your data patterns.

### ⛓️ On-Chain Verification Hub (`/verify/[id]`)
- **EAS Integration:** Trust Scores are minted as **Ethereum Attestation Service (EAS)** attestations on Sepolia Testnet.
- **Public Audit Portal:** Recruiters can paste a UID or scan a QR to see the **live blockchain-proof** of a candidate's score.
- **Tamper-Proof:** Scores cannot be edited after issuance without revoking the attestation.

### 💼 Recruiter Discovery Hub (`/employer/dashboard`)
- **Talent Marketplace:** HR can browse "QuestGuard Verified" candidates.
- **Search & Filter:** Filter by **Persona** or **Trust Score** minimums to find the best-matched talent.

### 📄 Professional Certificate Export
- **A4 Portrait Layout:** 1-click "Export PDF" prints a high-fidelity, professional Trust Certificate.
- **QR Enabled:** The certificate includes a dynamic QR code pointing back to the **QuestGuard Verification Hub**.

---

## 🛠️ Technology Stack
- **Frontend:** Next.js 14, Tailwind CSS, Lucide Icons, Framer Motion
- **Blockchain:** Ethereum Sepolia, EAS (Ethereum Attestation Service), Ethers.js
- **AI Analysis:** Rule-based heuristics & prompt-logic simulation for GitHub/Resume
- **Processing:** PDF-parse (API-based extraction)
- **Deployment:** Vercel (Ready)

---

## 🚦 Getting Started

### 1. Clone & Install
```bash
git clone https://github.com/DotSlash-9-0/Tech-Assassin.git
cd Tech-Assassin/credchain
npm install
```

### 2. Environment Setup
Create a `.env.local` based on `.env.example`:
```env
NEXT_PUBLIC_RPC_URL=your_sepolia_rpc
NEXT_PUBLIC_SCHEMA_UID=your_eas_schema_uid
# EAS Sepolia Address is hardcoded in lib/eas.ts for ease of demo
```

### 3. Run Development
```bash
npm run dev
```

---

## 🗺️ Product Roadmap
- [x] Multi-signal AI scoring
- [x] EAS On-chain Attestations
- [x] Public Verification Portal
- [x] Recruiter Discovery Dashboard
- [x] PDF Certificate Generation
- [ ] World ID Integration (Sybil-Shield)
- [ ] Wallet-to-Wallet "Vouching"
- [ ] LinkedIn Scraper Hook

---

## 🤝 Team DotSlash 9.0: Tech-Assassin
*Solving trust, one attestation at a time.*
🛡️ **[Try QuestGuard Now](https://questguard.io)**
