# QuestGuard — Master UI Prompt for Stitch (Antigravity)

> Copy the prompt below exactly into Stitch to generate the full UI.

---

## Master Prompt

```
Build a modern, mobile-responsive web app UI for an AI-powered blockchain credential verification platform called "QuestGuard".

Brand Identity:
- Tagline: "Verify Skills, Not Resumes"
- Tone: Professional but approachable, trustworthy, tech-forward
- Logo placeholder: Shield icon with a code bracket inside

Design Requirements:
- Clean, minimal, professional UI
- Mobile-first responsive layout
- Card-based design throughout
- Green color (#22c55e) for "Verified" states and success badges
- Purple/indigo accent (#6366f1) for primary actions and blockchain elements
- Modern soft shadows and rounded corners (rounded-2xl)
- Smooth transitions and micro-animations
- Dark mode support (optional)

Pages to create:

1. Landing Page (/)
   - Hero section with headline: "Verify Skills, Not Resumes"
   - Subheadline: "AI analyzes your code. Blockchain proves your skills. QR verifies offline."
   - Two CTA buttons: "Submit Code" (primary) and "Verify Credential" (secondary)
   - Three feature cards:
     - "AI Code Analysis" — Custom ML model scores your code quality
     - "Blockchain Credentials" — Tamper-proof credentials on Polygon
     - "Offline QR Verification" — Verify anywhere, zero internet needed
   - How-it-works section (4 steps): Submit Code → AI Analyzes → Credential Minted → QR Verified
   - Stats bar: "68% of resumes contain false claims. QuestGuard fixes that."

2. Submit Code Page (/submit)
   - Header: "Submit Your Code for Analysis"
   - Large code textarea with syntax highlighting (or monospace font)
   - Language selector: Python (default), JavaScript (coming soon - disabled)
   - "Analyze Code" submit button with loading spinner state
   - Info text: "Our AI analyzes code structure, quality, and originality using AST parsing and a custom ML model."

3. Analysis Results Page (/analysis/[id])
   - Large quality score circle: number (0-100) with grade letter (A-F)
   - Color-coded: green (A/B 70-100), yellow (C 55-69), red (D/F 0-54)
   - Metrics grid (cards): complexity, docstrings, error handling, type hints, naming, etc.
   - Improvement suggestions list (bulleted, actionable)
   - Plagiarism score indicator (progress bar)
   - "Claim Credential" button (primary, requires wallet) → shows MetaMask prompt
   - "Analyze Another" button (secondary)

4. Credential Wallet Page (/wallet)
   - Header: "My Credentials"
   - Connect Wallet button (if not connected) — MetaMask icon
   - Wallet address display (truncated: 0x1234...5678)
   - Grid of credential cards, each showing:
     - Skill type badge (e.g., "Python Backend")
     - Quality score + grade
     - Issue date
     - Status badge: ✅ Verified (green) or Revoked (red)
     - "Generate QR" button
     - "View on Polygon" link
   - QR code display modal (when generated)
   - "Verify Privately (ZK)" button → modal: "Proof verified. Identity not revealed." (stretch)

5. Verify Page (/verify)
   - Two tabs: "Scan QR" and "Enter ID"
   - Scan QR tab:
     - Camera viewfinder UI with corner markers
     - Instruction: "Point your camera at a QuestGuard QR code"
     - "Works offline — no internet needed" badge
   - Enter ID tab:
     - Text input for credential ID
     - "Verify" button
   - Result display (after scan/verify):
     - Large status: ✅ Verified or ❌ Invalid
     - Credential details card: skill type, score, grade, issuer, date
     - Animated checkmark on success (framer-motion)
     - "Verified on Polygon" badge with chain icon
     - "Verified Offline" badge if QR mode

6. Employer Dashboard (/employer) — STRETCH
   - Employer name and wallet address
   - Trust Score: large number + star rating visual (1-5)
   - "Rate this Employer" section: star selector + textarea + submit
   - Reviews list: rating, text, date, reviewer (truncated address)

UI Style Guide:
- Font: Inter or similar clean sans-serif
- Primary color: #6366f1 (indigo)
- Success color: #22c55e (green)
- Warning color: #f59e0b (amber)
- Danger color: #ef4444 (red)
- Background: #f8fafc (light gray)
- Cards: white background, shadow-md, rounded-2xl, p-6
- Buttons: rounded-xl, px-6 py-3, font-medium
- Transitions: transition-all duration-200
- Code displays: monospace font, dark background (#1e293b), rounded-lg

Focus:
- Demo-friendly — judges should understand the flow in 30 seconds
- Fast loading — no heavy animations
- Clear visual hierarchy — most important info first
- All pages linked via top navbar: Logo + [Submit Code] [My Wallet] [Verify] + [Connect Wallet button]
- Mobile: hamburger menu, touch-friendly buttons
```

---

## Usage Tips

1. Paste the full prompt into Stitch (Antigravity)
2. Export as Next.js + Tailwind components
3. Drop components into `frontend/src/` directory
4. Wire up API calls to FastAPI backend endpoints
5. Wire up smart contract reads via ethers.js + contract ABI
6. Replace placeholder data with real responses

---

## Color Reference

| Token | Hex | Usage |
|-------|-----|-------|
| Primary | `#6366f1` | Buttons, links, blockchain badges |
| Success | `#22c55e` | Verified state, A/B grades |
| Warning | `#f59e0b` | C grade, caution states |
| Danger | `#ef4444` | Invalid state, D/F grades, errors |
| Background | `#f8fafc` | Page background |
| Card | `#ffffff` | Card surfaces |
| Code BG | `#1e293b` | Code display backgrounds |
| Muted text | `#64748b` | Secondary labels |

---

## Component Checklist

After generating with Stitch, ensure these components exist:
- [ ] Navbar (logo + nav links + connect wallet button)
- [ ] HeroSection
- [ ] FeatureCard (reusable)
- [ ] CodeEditor (textarea with monospace styling)
- [ ] ScoreCircle (animated quality score display)
- [ ] MetricsGrid (grid of metric cards)
- [ ] CredentialCard (reusable credential display)
- [ ] QRCodeDisplay (generated QR with download option)
- [ ] QRScanner (camera viewfinder with html5-qrcode)
- [ ] VerificationResult (success/fail display with animation)
- [ ] WalletButton (connect/disconnect MetaMask)
- [ ] RatingForm (star selector + review textarea)
