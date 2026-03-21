# CredChain MVP — Technical Requirement Document (TRD)

## 🧱 Architecture Overview

```
Frontend (Next.js)
       ↓
Supabase (DB + Auth)
       ↓
Polygon (EAS Attestations)
```

---

## ⚙️ Tech Stack

### Frontend
- **Next.js** (React framework)
- **Tailwind CSS** (styling)
- **Wagmi / Ethers.js** (wallet + blockchain interaction)
- **qrcode.react** (QR code generation)
- **html5-qrcode** (QR code scanning)

### Backend
- **Supabase**
  - PostgreSQL (database)
  - Auth (email OTP)
  - Edge Functions (serverless logic)

### Blockchain
- **Polygon Mumbai Testnet**
- **Ethereum Attestation Service (EAS)**

### Storage
- **IPFS** (optional — for credential metadata)

---

## 🗄️ Database Schema (Supabase)

### `users`
| Column | Type |
|---|---|
| id | uuid (PK) |
| email | text |
| wallet_address | text |

### `credentials`
| Column | Type |
|---|---|
| id | uuid (PK) |
| user_id | uuid (FK → users) |
| uid | text (EAS UID) |
| institute | text |
| course | text |

### `employers`
| Column | Type |
|---|---|
| id | uuid (PK) |
| name | text |
| wallet | text |

### `ratings`
| Column | Type |
|---|---|
| id | uuid (PK) |
| employer_id | uuid (FK → employers) |
| rating | integer (1–5) |
| review | text |

---

## 🔗 Smart Contract / EAS

- Use **EAS SDK** for attestation
- Define credential schema:
  - `name` (string)
  - `course` (string)
  - `institute` (string)
  - `year` (uint256)

### Issuing a Credential
```js
const tx = await eas.attest({
  schema: SCHEMA_UID,
  data: {
    recipient: workerWalletAddress,
    expirationTime: 0,
    revocable: true,
    data: encodedData,
  },
});
const uid = await tx.wait();
```

### Fetching a Credential
```js
const attestation = await eas.getAttestation(uid);
```

---

## 🔐 Authentication

- **Primary:** Email OTP via Supabase Auth
- **Optional:** WalletConnect for Web3 login

---

## 📡 Key API Flows

### Issue Credential
1. Issuer submits form
2. Frontend calls EAS `attest()`
3. UID stored in Supabase `credentials` table

### Verify Credential
1. Employer scans QR → gets UID
2. Frontend calls `eas.getAttestation(uid)`
3. Display result + badge

---

## 📱 QR Code Flow

QR encodes the following URL:
```
https://app.credchain.io/verify/{uid}
```

On scan → redirect to verification page → auto-fetch attestation.

---

## 🧪 ZK Privacy Verification (MVP Simulation)

- No real ZK circuit in MVP
- Precomputed mock proof response
- UI shows "Proof verified ✅" after button click
- Designed to demonstrate the concept to judges

> Real implementation post-MVP: Circom circuits + snarkjs

---

## 🚀 Deployment

| Layer | Platform |
|---|---|
| Frontend | Vercel |
| Backend / DB | Supabase |
| Blockchain | Polygon Mumbai Testnet |

---

## ⚠️ Build Constraints

- 24-hour hackathon window
- Keep smart contract logic simple (EAS only — no custom contracts for MVP)
- Avoid heavy cryptography in MVP
- Prioritize demo flow stability over feature completeness
