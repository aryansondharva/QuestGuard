# CredChain — Master UI Prompt for Stitch (Antigravity)

> Copy the prompt below exactly into Stitch to generate the full UI.

---

## 🤖 Master Prompt

```
Build a modern, mobile-responsive web app UI for a blockchain-based credential verification platform called "CredChain".

Design Requirements:
- Clean, minimal, professional UI
- Mobile-first responsive layout
- Card-based design throughout
- Green color (#22c55e) for "Verified" states and success badges
- Purple/indigo accent (#6366f1) for primary actions and blockchain elements
- Modern soft shadows and rounded corners (rounded-2xl)
- Smooth transitions and micro-animations

Pages to create:

1. Landing Page
   - Hero section with headline: "Verify Skills, Not Resumes"
   - Subheadline: "Tamper-proof credentials on blockchain. Verified in seconds."
   - Two CTA buttons: "Get Started" (primary) and "Verify a Credential" (secondary)
   - Three feature cards: QR Verification, Blockchain Trust, Privacy-First
   - Simple how-it-works section (3 steps: Issue → Share → Verify)

2. Issuer Dashboard
   - Welcome header: "Issue a New Credential"
   - Form with fields: Recipient Name, Course / Skill, Institute Name, Year of Completion
   - "Issue on Blockchain" submit button with loading state
   - Success state: show credential UID, copy button, and green success banner

3. Worker Dashboard
   - Header: "My Credentials"
   - Credential card showing: Institute, Course, Year, Status badge (✅ Verified)
   - "Generate QR Code" button → shows QR below the card
   - "Verify Privately (ZK)" button → shows modal: "Proof verified. Identity not revealed."
   - Clean wallet address display (truncated)

4. Verification Page
   - Large status banner: ✅ Verified or ❌ Invalid
   - Credential details card: Institute, Course, Year, Issued On
   - Animated checkmark on success
   - "Verified on Polygon" badge with chain logo placeholder
   - Share button

5. QR Scanner Page
   - Camera viewfinder UI (placeholder box with corners)
   - Instruction text: "Point your camera at a CredChain QR code"
   - Fallback: "Enter UID manually" text input + verify button

6. Employer Profile Page
   - Employer name and wallet address
   - Trust Score display: large number + star rating visual
   - "Rate this Employer" section: 5-star selector + text area + submit
   - Reviews list: each review shows rating stars, text, and date

UI Style Guide:
- Font: Inter or similar clean sans-serif
- Primary color: #6366f1 (indigo)
- Success color: #22c55e (green)
- Background: #f8fafc (light gray)
- Cards: white background, shadow-md, rounded-2xl, p-6
- Buttons: rounded-xl, px-6 py-3, font-medium
- Transitions: transition-all duration-200

Focus:
- Demo-friendly — judges should understand the flow in 30 seconds
- Fast loading — no heavy animations
- Clear visual hierarchy — most important info first
- All pages linked via a simple top navbar with logo + role switcher
```

---

## 💡 Usage Tips

1. Paste the full prompt into Stitch
2. Export as Next.js + Tailwind components
3. Drop components into your `/app` or `/pages` directory
4. Wire up Supabase and EAS SDK calls to the form handlers
5. Replace placeholder data with real blockchain responses

---

## 🎨 Color Reference

| Token | Hex | Usage |
|---|---|---|
| Primary | `#6366f1` | Buttons, links, blockchain badges |
| Success | `#22c55e` | Verified state, success banners |
| Danger | `#ef4444` | Invalid state, errors |
| Background | `#f8fafc` | Page background |
| Card | `#ffffff` | Card surfaces |
| Muted text | `#64748b` | Secondary labels |
