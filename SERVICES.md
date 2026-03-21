# CredChain MVP — Services & Tools Reference

## 🔗 Blockchain

### Polygon Mumbai Testnet
- Network for deploying and testing EAS attestations
- Free testnet MATIC from faucet: https://faucet.polygon.technology
- RPC URL: `https://rpc-mumbai.maticvigil.com`
- Chain ID: `80001`

### Ethereum Attestation Service (EAS)
- Purpose: Issue and verify on-chain credentials
- Polygon Mumbai EAS contract: `0xaEF4103A04090071165F78D45D83A0C0782c2B2A`
- SDK: `@ethereum-attestation-service/eas-sdk`
- Docs: https://docs.attest.sh

```bash
npm install @ethereum-attestation-service/eas-sdk
```

---

## 🗄️ Backend

### Supabase
- Purpose: PostgreSQL database + Auth + Edge Functions
- Free tier sufficient for MVP
- Setup: https://supabase.com
- Used for: user records, credential UIDs, employer ratings

```bash
npm install @supabase/supabase-js
```

---

## 🌐 Hosting

### Vercel
- Purpose: Frontend deployment (Next.js)
- Free tier sufficient
- Connect GitHub repo → auto-deploy
- Setup: https://vercel.com

---

## 📦 Key Libraries

| Library | Purpose | Install |
|---|---|---|
| `ethers` | Blockchain interaction | `npm i ethers` |
| `wagmi` | React wallet hooks | `npm i wagmi` |
| `@ethereum-attestation-service/eas-sdk` | EAS credential operations | `npm i @ethereum-attestation-service/eas-sdk` |
| `qrcode.react` | QR code generation | `npm i qrcode.react` |
| `html5-qrcode` | QR code scanning via camera | `npm i html5-qrcode` |
| `@supabase/supabase-js` | Supabase client | `npm i @supabase/supabase-js` |

---

## 📁 Storage (Optional)

### IPFS via Pinata
- Purpose: Store credential metadata off-chain
- Free tier: 1GB
- SDK: `@pinata/sdk`
- Setup: https://pinata.cloud

### Web3.Storage (Alternative)
- Free decentralized storage
- Setup: https://web3.storage

---

## 🎨 UI

### Stitch by Antigravity
- Purpose: Rapid UI generation from prompt
- Use the master prompt in `STITCH_PROMPT.md`
- Output: Tailwind-based Next.js components

### Tailwind CSS
- Utility-first CSS framework
- Already included in Next.js setup

---

## 🔑 Environment Variables

Create a `.env.local` file in your Next.js project:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_EAS_CONTRACT_ADDRESS=0xaEF4103A04090071165F78D45D83A0C0782c2B2A
NEXT_PUBLIC_SCHEMA_UID=your_registered_schema_uid
NEXT_PUBLIC_RPC_URL=https://rpc-mumbai.maticvigil.com
```

---

## 🚰 Testnet Faucets

| Network | Faucet URL |
|---|---|
| Polygon Mumbai MATIC | https://faucet.polygon.technology |
| Alternative Mumbai faucet | https://mumbaifaucet.com |
