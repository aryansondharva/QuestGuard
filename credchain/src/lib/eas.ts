/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * EAS (Ethereum Attestation Service) — Trust Score Attestations
 *
 * Real on-chain attestation on Sepolia testnet using the Trust Score schema.
 * Uses MetaMask (browser wallet) for signing — no private keys in env vars.
 *
 * Schema:
 *   string name, uint8 trustScore, uint8 githubScore, uint8 resumeScore,
 *   uint8 certScore, string tier, uint256 analyzedAt
 */

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

const SEPOLIA_CHAIN_ID = 11155111;
const SEPOLIA_CHAIN_ID_HEX = "0xaa36a7";

const EAS_CONTRACT_ADDRESS =
  process.env.NEXT_PUBLIC_EAS_CONTRACT_ADDRESS ||
  "0xC2679fBD37d54388Ce493F1DB75320D236e1815e";

const SCHEMA_UID =
  process.env.NEXT_PUBLIC_SCHEMA_UID ||
  "0x0000000000000000000000000000000000000000000000000000000000000000";

const RPC_URL =
  process.env.NEXT_PUBLIC_RPC_URL ||
  "https://ethereum-sepolia-rpc.publicnode.com";

const TRUST_SCORE_SCHEMA =
  "string name, uint8 trustScore, uint8 githubScore, uint8 resumeScore, uint8 certScore, string tier, uint256 analyzedAt";

// Set to true to fall back to localStorage simulation (no wallet required)
const DEMO_MODE = false;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface TrustScoreData {
  name: string;
  trustScore: number;
  githubScore: number;
  resumeScore: number;
  certScore: number;
  tier: string;
}

export interface TrustScoreAttestation {
  uid: string;
  name: string;
  trustScore: number;
  githubScore: number;
  resumeScore: number;
  certScore: number;
  tier: string;
  analyzedAt: number;
  revoked: boolean;
  isDemo: boolean;
}

// Legacy types kept for backward compatibility with existing pages
export interface CredentialData {
  name: string;
  course: string;
  institute: string;
}

export interface AttestationResult {
  uid: string;
  name: string;
  course: string;
  institute: string;
  timestamp: number;
  revoked: boolean;
  isDemo: boolean;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function generateDemoUID(): string {
  const chars = "0123456789abcdef";
  let uid = "0x";
  for (let i = 0; i < 64; i++) {
    uid += chars[Math.floor(Math.random() * chars.length)];
  }
  return uid;
}

function simulateDelay(ms: number = 2000): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Prompt MetaMask to switch to Sepolia. If the chain is not yet added it
 * will be added automatically.
 */
export async function switchToSepolia(): Promise<void> {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("MetaMask is not installed");
  }

  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: SEPOLIA_CHAIN_ID_HEX }],
    });
  } catch (switchError: any) {
    // 4902 = chain not added yet
    if (switchError.code === 4902) {
      await window.ethereum.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: SEPOLIA_CHAIN_ID_HEX,
            chainName: "Sepolia Testnet",
            nativeCurrency: { name: "Sepolia ETH", symbol: "ETH", decimals: 18 },
            rpcUrls: [RPC_URL],
            blockExplorerUrls: ["https://sepolia.etherscan.io"],
          },
        ],
      });
    } else {
      throw switchError;
    }
  }
}

/**
 * Get an ethers signer backed by MetaMask, ensuring we are on Sepolia.
 */
async function getMetaMaskSigner() {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("MetaMask is not installed. Please install it to continue.");
  }

  const { ethers } = await import("ethers");

  const provider = new ethers.providers.Web3Provider(window.ethereum);
  await provider.send("eth_requestAccounts", []);

  // Verify we're on Sepolia
  const network = await provider.getNetwork();
  if (network.chainId !== SEPOLIA_CHAIN_ID) {
    await switchToSepolia();
    // Re-create provider after chain switch
    const newProvider = new ethers.providers.Web3Provider(window.ethereum);
    return newProvider.getSigner();
  }

  return provider.getSigner();
}

// ---------------------------------------------------------------------------
// Core: Mint Trust Score Attestation
// ---------------------------------------------------------------------------

/**
 * Issue a Trust Score attestation on Sepolia via EAS.
 * Returns the attestation UID.
 */
export async function mintTrustScore(data: TrustScoreData): Promise<string> {
  // ---- Demo path ----
  if (DEMO_MODE) {
    await simulateDelay(2500);
    const uid = generateDemoUID();

    if (typeof window !== "undefined") {
      const stored = JSON.parse(
        localStorage.getItem("questguard_attestations") || "{}"
      );
      stored[uid] = {
        ...data,
        analyzedAt: Math.floor(Date.now() / 1000),
        revoked: false,
      };
      localStorage.setItem("questguard_attestations", JSON.stringify(stored));
    }

    return uid;
  }

  // ---- Real EAS path ----
  try {
    const { EAS, SchemaEncoder } = await import(
      "@ethereum-attestation-service/eas-sdk"
    );

    const signer = await getMetaMaskSigner();

    const eas = new EAS(EAS_CONTRACT_ADDRESS);
    eas.connect(signer as any);

    const encoder = new SchemaEncoder(TRUST_SCORE_SCHEMA);
    const encodedData = encoder.encodeData([
      { name: "name", value: data.name, type: "string" },
      { name: "trustScore", value: data.trustScore, type: "uint8" },
      { name: "githubScore", value: data.githubScore, type: "uint8" },
      { name: "resumeScore", value: data.resumeScore, type: "uint8" },
      { name: "certScore", value: data.certScore, type: "uint8" },
      { name: "tier", value: data.tier, type: "string" },
      {
        name: "analyzedAt",
        value: Math.floor(Date.now() / 1000),
        type: "uint256",
      },
    ]);

    const tx = await eas.attest({
      schema: SCHEMA_UID,
      data: {
        recipient: await signer.getAddress(),
        expirationTime: BigInt(0),
        revocable: true,
        data: encodedData,
      },
    });

    const uid = await tx.wait();
    return uid;
  } catch (error) {
    console.error("EAS Trust Score attestation failed:", error);
    throw new Error("Failed to mint Trust Score on blockchain");
  }
}

// ---------------------------------------------------------------------------
// Core: Read Trust Score Attestation
// ---------------------------------------------------------------------------

/**
 * Fetch and decode a Trust Score attestation from Sepolia EAS.
 */
export async function getTrustScoreAttestation(
  uid: string
): Promise<TrustScoreAttestation | null> {
  // ---- Demo path ----
  if (DEMO_MODE) {
    await simulateDelay(1500);

    if (typeof window !== "undefined") {
      const stored = JSON.parse(
        localStorage.getItem("questguard_attestations") || "{}"
      );
      if (stored[uid]) {
        return { uid, ...stored[uid], isDemo: true };
      }
    }

    if (uid.startsWith("0x") && uid.length === 66) {
      return {
        uid,
        name: "Demo User",
        trustScore: 78,
        githubScore: 82,
        resumeScore: 65,
        certScore: 92,
        tier: "Strong",
        analyzedAt: Math.floor(Date.now() / 1000) - 86400,
        revoked: false,
        isDemo: true,
      };
    }

    return null;
  }

  // ---- Real EAS path ----
  try {
    const { EAS, SchemaEncoder } = await import(
      "@ethereum-attestation-service/eas-sdk"
    );
    const { ethers } = await import("ethers");

    const provider = new ethers.providers.JsonRpcProvider(RPC_URL);

    const eas = new EAS(EAS_CONTRACT_ADDRESS);
    eas.connect(provider as any);

    const attestation = await eas.getAttestation(uid);

    const encoder = new SchemaEncoder(TRUST_SCORE_SCHEMA);
    const decoded = encoder.decodeData(attestation.data);

    return {
      uid,
      name: decoded[0].value.value as string,
      trustScore: Number(decoded[1].value.value),
      githubScore: Number(decoded[2].value.value),
      resumeScore: Number(decoded[3].value.value),
      certScore: Number(decoded[4].value.value),
      tier: decoded[5].value.value as string,
      analyzedAt: Number(decoded[6].value.value),
      revoked: (attestation as any).revocationTime > 0,
      isDemo: false,
    };
  } catch (error) {
    console.error("EAS Trust Score verification failed:", error);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Legacy Compatibility — used by existing issuer & verify pages
// ---------------------------------------------------------------------------

/**
 * Issue a credential attestation (legacy wrapper).
 * Maps old credential data to Trust Score format under the hood.
 */
export async function issueCredential(data: CredentialData): Promise<string> {
  return mintTrustScore({
    name: data.name,
    trustScore: 0,
    githubScore: 0,
    resumeScore: 0,
    certScore: 0,
    tier: "Weak",
  });
}

/**
 * Fetch and verify a credential by UID (legacy wrapper).
 * Reads real Trust Score attestation and maps to old format.
 */
export async function getCredential(
  uid: string
): Promise<AttestationResult | null> {
  const result = await getTrustScoreAttestation(uid);
  if (!result) return null;

  return {
    uid: result.uid,
    name: result.name,
    course: `Trust Score: ${result.trustScore} — ${result.tier}`,
    institute: `GitHub: ${result.githubScore} | Resume: ${result.resumeScore} | Cert: ${result.certScore}`,
    timestamp: result.analyzedAt * 1000,
    revoked: result.revoked,
    isDemo: result.isDemo,
  };
}
