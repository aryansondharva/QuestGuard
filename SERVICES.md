# QuestGuard — Services & Tools Reference

## Blockchain

### Polygon Amoy Testnet (NOT Mumbai — Mumbai is DEPRECATED)
| Property | Value |
|----------|-------|
| Network Name | Polygon Amoy Testnet |
| Chain ID | `80002` |
| RPC URL | `https://rpc-amoy.polygon.technology` |
| Block Explorer | `https://amoy.polygonscan.com` |
| Currency | MATIC (test) |
| Faucet | https://faucet.polygon.technology (select Amoy) |

### MetaMask Setup
1. Open MetaMask → Settings → Networks → Add Network
2. Enter Amoy details from table above
3. Get test MATIC from faucet
4. Switch to Amoy network before interacting with QuestGuard

### Smart Contracts (Custom Solidity — NOT EAS)
- `CredentialRegistry.sol` — credential issuance + verification + revocation
- `ReputationScore.sol` — employer/developer ratings (stretch)
- Framework: Hardhat (TypeScript)
- Base contracts: OpenZeppelin (access control)

```bash
cd contracts
npm install @openzeppelin/contracts @nomicfoundation/hardhat-toolbox
npx hardhat compile
npx hardhat test
npx hardhat run scripts/deploy.ts --network amoy
```

---

## Backend (ML API)

### Python FastAPI
- Purpose: ML model serving + code analysis + QR signing
- Runs on: Render (production) / localhost:8000 (dev)

```bash
cd backend
python -m venv venv
source venv/bin/activate  # or `venv\Scripts\activate` on Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Key Python Libraries
| Library | Purpose |
|---------|---------|
| `fastapi` | Async REST API framework |
| `uvicorn` | ASGI server |
| `scikit-learn` | ML model (RandomForest) |
| `joblib` | Model serialization |
| `numpy` | Numerical operations |
| `eth-account` | ECDSA signing for QR payloads |
| `pydantic` | Request/response validation |

---

## Frontend

### Next.js 14
- Purpose: Web application (App Router, TypeScript, SSR)
- Hosted on: Vercel

```bash
cd frontend
npm install
npm run dev    # localhost:3000
```

### Key Frontend Libraries
| Library | Purpose | Install |
|---------|---------|---------|
| `ethers` v6 | Blockchain interaction + wallet | `npm i ethers` |
| `qrcode` | QR code generation | `npm i qrcode` |
| `html5-qrcode` | QR code scanning via camera | `npm i html5-qrcode` |
| `framer-motion` | Animations | `npm i framer-motion` |
| `tailwindcss` | Styling (included in Next.js setup) | — |

---

## Database

### Supabase (Metadata Only)
- Purpose: User profiles, analysis result caching, off-chain data
- NOT used for credential storage (credentials live on-chain)
- Free tier sufficient for hackathon
- Setup: https://supabase.com

```bash
npm install @supabase/supabase-js
```

### Tables
| Table | Purpose |
|-------|---------|
| `users` | id, wallet_address, created_at |
| `analyses` | id, code_hash, quality_score, metrics, created_at |
| `ratings` | id, employer_address, rating, review, created_at |

---

## Deployment

| Layer | Platform | Setup |
|-------|----------|-------|
| Frontend | Vercel | Connect GitHub repo → auto-deploy on push |
| Backend API | Render | Create Web Service → connect repo → set start command |
| Smart Contracts | Polygon Amoy | Deploy via Hardhat scripts |

### Render Setup (Backend)
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Root directory: `backend`

### Vercel Setup (Frontend)
- Framework: Next.js (auto-detected)
- Root directory: `frontend`
- Environment variables: set in Vercel dashboard

---

## Environment Variables

### Backend (.env)
```env
ISSUER_PRIVATE_KEY=0x...              # ECDSA key for QR signing
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
CONTRACT_ADDRESS=0x...                 # After deployment
MODEL_PATH=../ml-pipeline/models/quality_model.joblib
ALLOWED_ORIGINS=http://localhost:3000,https://your-app.vercel.app
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
NEXT_PUBLIC_POLYGON_RPC=https://rpc-amoy.polygon.technology
NEXT_PUBLIC_CHAIN_ID=80002
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_key
```

---

## ZK Proofs (Stretch Goal)

### circom + snarkjs
- Purpose: Zero-knowledge proof — prove score > threshold without revealing score
- Tutorial: https://docs.circom.io
- snarkjs: https://github.com/iden3/snarkjs

```bash
cd zk-circuits
npm install circom snarkjs
```

---

## Useful Links
| Resource | URL |
|----------|-----|
| Polygon Amoy Faucet | https://faucet.polygon.technology |
| Polygon Amoy Explorer | https://amoy.polygonscan.com |
| Hardhat Docs | https://hardhat.org/docs |
| OpenZeppelin Contracts | https://docs.openzeppelin.com/contracts |
| FastAPI Docs | https://fastapi.tiangolo.com |
| ethers.js v6 Docs | https://docs.ethers.org/v6 |
| scikit-learn Docs | https://scikit-learn.org/stable |
| Next.js Docs | https://nextjs.org/docs |
