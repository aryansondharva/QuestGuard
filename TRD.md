# QuestGuard — Technical Requirement Document (TRD)

## Architecture Overview

```
                    +-----------------+
                    |   Developer     |
                    |  (Submit Code)  |
                    +--------+--------+
                             |
                             v
                    +--------+--------+
                    |    Frontend     |
                    |  Next.js 14    |
                    |  + Tailwind    |
                    |  + ethers.js   |
                    +---+--------+---+
                        |        |
              API calls |        | Smart contract
                        v        | reads (ethers.js)
                +-------+------+ |
                |   Backend    | |
                | Python FastAPI| |
                |  + ML Model  | |
                +---+------+---+ |
                    |      |     |
          Analysis  |      | Issue credential
                    v      v     v
              +-----+------+----+---+
              |   Polygon Amoy      |
              |   (Smart Contracts) |
              |   CredentialRegistry|
              +---------------------+
                        |
                        v
              +---------+---------+
              | ECDSA-Signed QR   |
              | (Offline Verify)  |
              +-------------------+
```

---

## Tech Stack

### Frontend
- **Next.js 14** (App Router, TypeScript, SSR)
- **Tailwind CSS** (utility-first styling)
- **ethers.js v6** (wallet connection + contract reads)
- **framer-motion** (animations)
- **qrcode** (QR generation)
- **html5-qrcode** (QR scanning via camera)

### Backend (ML API)
- **Python FastAPI** (async REST API)
- **scikit-learn** (RandomForest quality classifier)
- **joblib** (model serialization)
- **numpy** (numerical operations)
- **eth-account** (ECDSA signing for QR payloads)
- **pydantic** (request/response validation)

### Smart Contracts
- **Solidity 0.8.20** (contract language)
- **Hardhat** (development framework, TypeScript config)
- **OpenZeppelin** (access control, security patterns)
- **Polygon Amoy Testnet** (deployment target)

### Database
- **Supabase** (metadata only — user profiles, analysis result caching)
- NOT used for credential storage (that's on-chain)

### Deployment
| Layer | Platform | URL |
|-------|----------|-----|
| Frontend | Vercel | [TBD after deploy] |
| Backend API | Render | [TBD after deploy] |
| Contracts | Polygon Amoy | [TBD after deploy] |

---

## Monorepo Structure

```
Tech-Assassin/
├── frontend/                # Next.js 14 + Tailwind + ethers.js
│   ├── src/
│   │   ├── app/            # App Router pages
│   │   │   ├── page.tsx           # Landing page
│   │   │   ├── submit/page.tsx    # Submit code
│   │   │   ├── analysis/[id]/     # Analysis results
│   │   │   ├── wallet/page.tsx    # Credential wallet
│   │   │   ├── verify/page.tsx    # Verify credential
│   │   │   └── scan/page.tsx      # QR scanner
│   │   ├── components/     # Reusable UI components
│   │   └── lib/            # Utilities, contract ABI, API client
│   ├── package.json
│   └── next.config.js
│
├── backend/                 # Python FastAPI — ML model serving
│   ├── app/
│   │   ├── main.py         # FastAPI app + CORS + routes
│   │   ├── analyzer.py     # AST-based code analysis
│   │   ├── ml_model.py     # Model loading + prediction
│   │   └── qr_signer.py   # ECDSA signing + verification
│   └── requirements.txt
│
├── contracts/               # Solidity + Hardhat
│   ├── contracts/
│   │   ├── CredentialRegistry.sol
│   │   └── ReputationScore.sol    # (stretch)
│   ├── test/
│   ├── scripts/
│   │   └── deploy.ts
│   └── hardhat.config.ts
│
├── ml-pipeline/             # ML training scripts
│   ├── generate_data.py    # Synthetic training data generation
│   ├── train.py            # Model training + evaluation
│   └── models/             # Saved model artifacts (.joblib)
│
├── zk-circuits/             # circom circuits (stretch goal)
├── docs/                    # Architecture diagrams, screenshots
│
├── CLAUDE.md               # Single source of truth (for Claude AI)
├── README.md               # Required by judges
├── .env.example            # Environment variable template
└── .gitignore
```

---

## Blockchain Details

### Network: Polygon Amoy Testnet
| Property | Value |
|----------|-------|
| Chain ID | `80002` |
| RPC URL | `https://rpc-amoy.polygon.technology` |
| Block Explorer | `https://amoy.polygonscan.com` |
| Faucet | https://faucet.polygon.technology (select Amoy) |
| Currency | MATIC (test) |

> **WARNING:** Polygon Mumbai is DEPRECATED. All CredChain docs referencing Mumbai (chain ID 80001) are outdated. Use Amoy.

### Smart Contract: CredentialRegistry.sol

```solidity
struct Credential {
    address issuer;
    address recipient;
    string skillType;      // "python-backend", "react-frontend"
    uint8 qualityScore;    // 0-100 from ML model
    uint256 issuedAt;
    bool revoked;
    bytes32 codeHash;      // keccak256 hash of analyzed code
}
```

**Key Functions:**
- `issueCredential(recipient, skillType, qualityScore, codeHash)` → uint256 credentialId
- `verifyCredential(id)` → (recipient, skillType, score, issuedAt, isValid)
- `revokeCredential(id)` — issuer only
- `getRecipientCredentials(address)` → uint256[] credentialIds

**Events:** `CredentialIssued(id, recipient, skillType, score)`, `CredentialRevoked(id)`

### Smart Contract: ReputationScore.sol (Stretch)
- Employer + developer ratings (1-5 stars)
- On-chain aggregate trust score

---

## API Endpoints (FastAPI Backend)

### POST /api/analyze
Submit code for AI analysis.
```json
// Request
{ "code": "def hello():\n    print('hi')", "language": "python" }

// Response
{
  "analysis_id": "uuid",
  "quality_score": 87,
  "grade": "A",
  "metrics": {
    "num_functions": 5,
    "num_classes": 1,
    "has_docstrings": true,
    "cyclomatic_complexity": 4,
    "line_count": 45,
    "comment_ratio": 0.12,
    "has_error_handling": true,
    "has_type_hints": true,
    "avg_function_length": 8.2,
    "naming_score": 0.95,
    "import_count": 3,
    "has_main_guard": true
  },
  "suggestions": [
    "Consider reducing cyclomatic complexity in function 'process_data'",
    "Add type hints to function 'calculate_total'"
  ],
  "plagiarism_score": 0.02
}
```

### GET /api/analysis/{analysis_id}
Retrieve stored analysis result.

### POST /api/credential
Trigger on-chain credential minting.
```json
// Request
{ "analysis_id": "uuid", "wallet_address": "0x..." }

// Response
{ "credential_id": 42, "tx_hash": "0x...", "contract_address": "0x..." }
```

### POST /api/verify-qr
Verify a QR code payload (server-side fallback).
```json
// Request
{ "payload": "{...}", "signature": "0x..." }

// Response
{ "valid": true, "credential": { "skillType": "python-backend", "score": 87 } }
```

### GET /api/health
```json
{ "status": "ok", "model_loaded": true, "version": "1.0.0" }
```

---

## QR Code Offline Verification (Layer 4)

### How It Works
1. **Generate:** Serialize credential data to canonical JSON → ECDSA sign with server key → encode payload+signature into QR
2. **Verify (offline):** Scan QR → parse payload+signature → recover signer address → check against hardcoded issuer address → display result

### QR Payload Structure
```json
{
  "credentialId": 42,
  "recipient": "0x...",
  "skillType": "python-backend",
  "qualityScore": 87,
  "issuedAt": 1711036800,
  "issuerSignature": "0x..."
}
```

### Why Offline Works
- ECDSA signature verification is a pure math operation
- No network call needed — just recover the public key from the signature
- Known issuer address is embedded in the app
- Works in airplane mode, rural areas, anywhere

---

## Authentication
- **Primary:** MetaMask wallet connection (ethers.js v6)
- **Network check:** Auto-prompt to switch to Polygon Amoy if wrong network
- **Supabase Auth** (optional): Email OTP for non-crypto users — stretch goal

---

## Environment Variables

```env
# Backend (.env)
ISSUER_PRIVATE_KEY=0x...       # ECDSA key for signing QR payloads
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
CONTRACT_ADDRESS=0x...          # CredentialRegistry deployed address
MODEL_PATH=../ml-pipeline/models/quality_model.joblib

# Frontend (.env.local)
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
NEXT_PUBLIC_POLYGON_RPC=https://rpc-amoy.polygon.technology
NEXT_PUBLIC_CHAIN_ID=80002
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

---

## Build Constraints
- 24-hour hackathon window
- Ship working features over perfect code
- Custom Solidity contracts (not EAS) for technical depth
- ML model must be reproducible (training script included)
- Offline QR verification must work on real device
- README.md is mandatory with full setup instructions
