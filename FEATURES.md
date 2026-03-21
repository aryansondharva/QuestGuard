# QuestGuard — Features List

## MVP Features (Must Ship in 24h)

### 1. AI Code Analysis Engine (Layer 1) — CORE DIFFERENTIATOR
- Developer submits Python code via web UI
- AST (Abstract Syntax Tree) parsing extracts 12 quality metrics:
  - Function count, class count, docstring presence
  - Cyclomatic complexity (McCabe)
  - Comment ratio, line count
  - Error handling (try/except), type hints
  - Average function length, naming convention compliance
  - Import count, main guard presence
- Custom-trained RandomForest ML model scores quality 0-100
- Grade assignment: A (85-100), B (70-84), C (55-69), D (40-54), F (0-39)
- Improvement suggestions based on weak metrics
- Plagiarism detection via TF-IDF tokenization + cosine similarity
- **NOT a GPT wrapper** — real static analysis + real ML model

---

### 2. On-Chain Credential Issuance (Layer 2)
- Code passes quality threshold → smart contract mints credential
- `CredentialRegistry.sol` on Polygon Amoy testnet
- Stores: recipient address, skill type, quality score, code hash, timestamp
- Events emitted for transparency
- Only authorized issuers can mint (access control)
- Credentials are immutable and tamper-proof

---

### 3. Credential Wallet
- MetaMask wallet connection (ethers.js v6)
- View all earned credentials as cards
- Each card shows: skill type, quality score, grade, issue date, status
- Network check: auto-prompt for Polygon Amoy

---

### 4. QR Code Generation
- Generate ECDSA-signed QR code from credential data
- QR contains: credential ID, recipient, skill, score, signature
- Shareable and printable
- Works on any phone's camera

---

### 5. Offline QR Verification (Layer 4) — INDIA PROBLEM SOLVER
- Scan QR with phone camera (html5-qrcode)
- Verify cryptographic signature locally — NO internet needed
- Recover signer address → check against known issuer
- Display: Verified/Invalid + credential details
- Manual fallback: enter credential ID for on-chain verification
- **Works at rural job fairs, areas with no connectivity**

---

### 6. Landing Page
- Hero: "Verify Skills, Not Resumes"
- Feature cards: AI Analysis, Blockchain Trust, Offline QR
- How it works: Submit → Analyze → Credential → Verify
- CTAs: Submit Code + Verify Credential

---

## Stretch Features (If Time Permits)

### 7. Zero-Knowledge Privacy (Layer 3)
- circom circuit: prove "score > threshold" without revealing exact score
- snarkjs for proof generation + verification in browser
- Fallback: simulated ZK modal for demo ("Proof verified. Identity not revealed.")

### 8. Employer Reputation System
- Workers rate employers (1-5 stars + text review)
- `ReputationScore.sol` — on-chain trust scores
- Employer profile page with aggregate rating
- Accountability on both sides of hiring

### 9. Multi-Language Analysis
- JavaScript/TypeScript code analysis (in addition to Python)
- Different AST parsers per language
- Same ML scoring pipeline

### 10. Animated Credential Card
- Visually impressive credential display
- Shareable on social media
- framer-motion animations

---

## UI Design Tokens (from STITCH_PROMPT.md)

| Token | Hex | Usage |
|-------|-----|-------|
| Primary | `#6366f1` | Buttons, links, blockchain badges |
| Success | `#22c55e` | Verified state, high scores |
| Warning | `#f59e0b` | Medium scores (C grade) |
| Danger | `#ef4444` | Invalid state, low scores |
| Background | `#f8fafc` | Page background |
| Card | `#ffffff` | Cards with shadow-md, rounded-2xl |
| Muted | `#64748b` | Secondary labels |

---

## Feature Priority Matrix

| Priority | Feature | Owner | Time | Impact |
|----------|---------|-------|------|--------|
| P0 | AI Code Analysis | Abid | 6h | Judges love custom ML |
| P0 | Smart Contract | Person 2 | 6h | Web3 track requirement |
| P0 | Frontend (core pages) | Person 3 | 8h | What judges see |
| P0 | QR + Offline Verify | Person 3 + Abid | 4h | India differentiator |
| P0 | README | Person 4 | 4h | Mandatory submission |
| P1 | ZK Proofs | Person 2 | 4h | Wow factor |
| P1 | Employer Reputation | Person 2 + 3 | 4h | Adds depth |
| P2 | JS Analysis | Abid | 2h | Multi-language support |
| P2 | Animated Cards | Person 3 | 2h | Visual polish |

---

## Key Differentiators vs Competition

| Feature | LinkedIn | GitHub | HireRight | **QuestGuard** |
|---------|----------|--------|-----------|----------------|
| AI Code Analysis | No | Partial | No | **Custom ML** |
| Blockchain Proof | No | No | No | **Polygon** |
| ZK Privacy | No | No | No | **circom** |
| Offline Verify | No | No | Partial | **QR + ECDSA** |
| Custom ML Model | No | No | No | **RandomForest** |
| Open Source | No | Yes | No | **Yes** |

**No existing system combines all 5. That's the moat.**
