# CredChain — 24-Hour Hackathon Build Plan

## 👥 Team of 4 — Role Split

| Role | Person | Responsibility |
|---|---|---|
| Blockchain Dev | Dev 1 | EAS setup, schema registration, attest/verify functions |
| Full-stack Dev | Dev 2 | Next.js app, Supabase integration, API routes |
| Frontend Dev | Dev 3 | UI components from Stitch, QR generation/scanning |
| Full-stack / Integration | Dev 4 | Glue layer — connect blockchain + DB + UI, demo prep |

---

## ⏱️ Hour-by-Hour Plan

### Hour 0–2 | Setup & Foundation (All together)
- [ ] Create Next.js project with Tailwind
- [ ] Set up Supabase project — create tables (users, credentials, employers, ratings)
- [ ] Set up Polygon Mumbai in MetaMask, get testnet MATIC from faucet
- [ ] Register EAS schema on Mumbai testnet
- [ ] Generate Stitch UI using master prompt → export components
- [ ] Create `.env.local` with all keys

---

### Hour 2–5 | Core Blockchain (Dev 1)
- [ ] Install EAS SDK
- [ ] Write `issueCredential(data, recipientAddress)` function
- [ ] Write `verifyCredential(uid)` function
- [ ] Test both functions in a standalone script
- [ ] Export functions as reusable hooks

### Hour 2–5 | Core Pages (Dev 2 + Dev 3)
- [ ] Build Issuer Dashboard page + form
- [ ] Build Worker Dashboard page
- [ ] Build Verification page (static first, wire later)
- [ ] Build QR generation component
- [ ] Build QR scanner component

---

### Hour 5–8 | Integration Round 1

- [ ] Connect Issuer form → `issueCredential()` → store UID in Supabase
- [ ] Connect Verification page → `verifyCredential(uid)` → show result
- [ ] Generate QR from stored UID → display on Worker Dashboard
- [ ] QR scan → parse UID → redirect to Verification page

**Checkpoint:** Full issuance → QR → verification flow working end-to-end

---

### Hour 8–11 | Secondary Features

- [ ] Supabase Auth — email OTP login for all 3 roles
- [ ] Employer rating form → store in Supabase → display trust score
- [ ] ZK simulation button → modal with fake proof result
- [ ] Role-based dashboard routing (worker / issuer / employer)

---

### Hour 11–14 | UI Polish

- [ ] Apply Stitch components throughout
- [ ] Add verified/invalid badge animations
- [ ] Mobile responsiveness check
- [ ] Error states (invalid UID, wallet not connected, etc.)
- [ ] Loading states on all async actions

---

### Hour 14–18 | Testing & Bug Fixes

- [ ] Full demo flow walkthrough — catch any broken steps
- [ ] Test on mobile device
- [ ] Fix MetaMask connection edge cases
- [ ] Verify Supabase RLS policies are not blocking queries
- [ ] Test QR scan on real device camera

---

### Hour 18–21 | README + Submission Prep

- [ ] Write `README.md` with:
  - Project description
  - Problem it solves
  - Architecture diagram
  - Setup and run instructions
  - Team members
- [ ] Deploy frontend to Vercel
- [ ] Record a 2-minute demo video (optional but recommended)
- [ ] Submit on official platform

---

### Hour 21–24 | Demo Rehearsal & Buffer

- [ ] Practice the 5-step demo flow (issue → QR → scan → verify → trust score)
- [ ] Prepare 2-minute pitch: problem → solution → tech → demo
- [ ] Prepare answers for judge questions:
  - "Why blockchain?" → no central authority, tamper-proof
  - "Why not a database?" → anyone can alter a database
  - "Is the ZK real?" → simulated in MVP, real circuit post-hackathon
- [ ] Buffer time for last-minute fixes

---

## 🎯 Demo Script (for judges)

**Step 1 — Issue**
> "I'm a college issuing a degree. I fill this form, hit Issue — it's now an on-chain attestation on Polygon."

**Step 2 — Worker QR**
> "The student gets this credential in their dashboard. One tap generates a QR code."

**Step 3 — Scan & Verify**
> "The employer scans the QR. The app fetches the attestation from Polygon and shows Verified ✅ — nobody can fake this."

**Step 4 — Trust Score**
> "Workers can rate employers. This trust score lives on-chain — it can't be deleted or manipulated."

**Step 5 — ZK Verify**
> "The worker can also prove they're qualified without revealing who they are — privacy-preserving verification."

---

## ⚠️ Risk Register

| Risk | Mitigation |
|---|---|
| EAS transaction fails | Keep pre-issued UIDs as fallback for demo |
| MetaMask not connecting | Have a pre-connected demo wallet ready |
| Supabase rate limit | Keep queries minimal, cache locally |
| QR scanner not working on device | Have manual UID input as fallback |
| Vercel deploy fails | Keep localhost as backup demo environment |
