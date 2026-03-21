/**
 * QR Code Payload Signer — ECDSA Signing for Offline Verification
 *
 * Signs Trust Score data so employers can verify offline by
 * recovering the signer address from the signature.
 */

import { ethers } from "ethers";

export interface QRPayload {
  name: string;
  trustScore: number;
  tier: string;
  githubScore: number | null;
  resumeScore: number | null;
  certScore: number | null;
  issuedAt: number;
}

export interface SignedQRData {
  payload: string; // canonical JSON
  signature: string; // 0x... ECDSA signature
  issuerAddress: string; // derived from private key
}

/**
 * Sign a Trust Score payload for QR code encoding.
 * The signature can be verified offline by recovering the signer address.
 */
export async function signTrustScore(
  data: QRPayload,
  privateKey: string
): Promise<SignedQRData> {
  const wallet = new ethers.Wallet(privateKey);

  // Canonical JSON (sorted keys, no extra whitespace)
  const payload = JSON.stringify(data, Object.keys(data).sort());

  // Sign the payload (ethers v5 uses async signMessage)
  const signature = await wallet.signMessage(payload);

  return {
    payload,
    signature,
    issuerAddress: wallet.address,
  };
}

/**
 * Verify a signed QR payload offline.
 * Recovers the signer address and checks against the expected issuer.
 */
export function verifyTrustScore(
  payloadJson: string,
  signature: string,
  expectedIssuer: string
): { valid: boolean; data?: QRPayload; recoveredAddress?: string } {
  try {
    const recoveredAddress = ethers.utils.verifyMessage(payloadJson, signature);
    const valid = recoveredAddress.toLowerCase() === expectedIssuer.toLowerCase();

    if (valid) {
      return {
        valid: true,
        data: JSON.parse(payloadJson) as QRPayload,
        recoveredAddress,
      };
    }

    return { valid: false, recoveredAddress };
  } catch {
    return { valid: false };
  }
}
