# CredChain MVP — Product Requirement Document (PRD)

## 🧠 Product Overview

CredChain is a decentralized credential verification platform that allows institutions to issue tamper-proof certificates and employers to verify them instantly via QR codes.

The MVP focuses on solving:
- Fake certificates
- Lack of trust in hiring
- No offline verification system

---

## 🎯 Goals (MVP)

1. Enable institutions to issue verifiable credentials on-chain
2. Allow workers to share credentials via QR
3. Enable employers to verify credentials instantly
4. Introduce basic employer reputation system
5. Demonstrate privacy-preserving verification (simulated ZK)

---

## 👥 Target Users

### 1. Workers
- Students
- Job seekers

### 2. Issuers
- Colleges
- Training institutes

### 3. Employers
- Recruiters
- HR teams

---

## 🔑 Core Features (MVP Scope)

### 1. Credential Issuance
- Issuer fills form
- Credential stored on blockchain (EAS)

### 2. Credential Verification
- Employer scans QR
- System verifies from blockchain

### 3. QR Code Sharing
- Worker generates QR
- Contains verification link

### 4. Employer Rating
- Workers rate employers
- Display trust score

### 5. Privacy Verification (Simulated ZK)
- Button to verify without revealing identity

---

## 🚫 Out of Scope (MVP)

- Full DAO governance
- Real ZK circuit implementation
- Multi-chain support
- Tokenomics

---

## 🧪 Success Metrics

- Successful credential issuance
- QR scan → verification working
- Smooth demo flow
- UI clarity

---

## 📱 User Flows

### Worker
1. Receives credential
2. Opens dashboard
3. Generates QR
4. Shares with employer

### Issuer
1. Login
2. Fill credential form
3. Issue credential

### Employer
1. Scan QR
2. View verification result
3. Rate employer

---

## 🎯 Demo Flow

1. Issue credential (Issuer dashboard)
2. Show worker QR code
3. Scan QR (Employer side)
4. Show on-chain verification result
5. Show employer trust score
6. Click "ZK Verify" (simulated privacy proof)
