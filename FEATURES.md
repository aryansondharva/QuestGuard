# CredChain MVP — Features List

## ✅ Core Features

### 1. On-chain Credential Issuance
- Issuer fills a form (name, course, institute, year)
- Credential stored as an attestation via EAS on Polygon
- Unique UID returned and saved to Supabase

---

### 2. Credential Verification
- Fetch attestation from chain using UID
- Display validity status (✅ Verified / ❌ Invalid)
- Show credential details: institute, course, year

---

### 3. QR Code Generation
- Worker dashboard generates a QR code for their credential
- QR encodes the verification URL with UID
- Shareable and printable

---

### 4. QR Code Scanner
- Camera-based QR scanner (html5-qrcode)
- Auto-redirects to verification page on scan
- Works on mobile browsers

---

### 5. Employer Reputation System
- Workers rate employers after an interaction (1–5 stars)
- Optional text review
- Aggregate trust score displayed on employer profile
- Stored in Supabase, publicly visible

---

### 6. Privacy Verification — ZK Simulation
- "Verify Privately" button on worker dashboard
- Shows a simulated zero-knowledge proof result
- UI communicates: identity not revealed, credential validity confirmed
- Concept demo for judges (real ZK post-MVP)

---

## 🎨 UI Features

- Clean, minimal dashboard for each user role (Worker / Issuer / Employer)
- Mobile-first responsive layout
- Verification badge with animation (✅ on success)
- Card-based design with soft shadows and rounded corners
- Role-based navigation

---

## 🔥 Key Differentiators

| Feature | Why It Matters |
|---|---|
| Blockchain-based verification | Tamper-proof, no central authority |
| Offline-ready QR | Works without internet at point of use |
| Privacy-first ZK design | Worker controls what they reveal |
| Employer trust layer | Accountability on both sides of hiring |
| EAS standard | Interoperable with broader Web3 ecosystem |

---

## 🗺️ Feature Priority for 24-Hour Build

| Priority | Feature | Est. Time |
|---|---|---|
| P0 | Credential issuance (EAS) | 3 hrs |
| P0 | Verification page | 2 hrs |
| P0 | QR generation + scan | 2 hrs |
| P1 | Worker + Issuer dashboards | 3 hrs |
| P1 | Employer rating UI | 2 hrs |
| P2 | ZK simulation button | 1 hr |
| P2 | Landing page | 2 hrs |
| P3 | Polish + demo prep | 2 hrs |
