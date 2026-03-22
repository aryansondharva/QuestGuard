/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * EAS (Ethereum Attestation Service) Helper
 * 
 * This module provides functions to issue and verify credentials
 * using the EAS SDK on Polygon Amoy testnet.
 * 
 * For the MVP demo, it includes a DEMO MODE that simulates
 * blockchain interactions when no private key is configured.
 */

const DEMO_MODE = true; // Set to false when real wallet is configured

// Demo UID generator
function generateDemoUID(): string {
  const chars = '0123456789abcdef';
  let uid = '0x';
  for (let i = 0; i < 64; i++) {
    uid += chars[Math.floor(Math.random() * chars.length)];
  }
  return uid;
}

// Simulated delay to mimic blockchain transaction
function simulateDelay(ms: number = 2000): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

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

/**
 * Issue a credential attestation on-chain (or demo mode)
 */
export async function issueCredential(data: CredentialData): Promise<string> {
  if (DEMO_MODE) {
    await simulateDelay(2500);
    const uid = generateDemoUID();
    
    // Store in localStorage for demo verification
    if (typeof window !== 'undefined') {
      const stored = JSON.parse(localStorage.getItem('questguard_attestations') || '{}');
      stored[uid] = {
        ...data,
        timestamp: Date.now(),
        revoked: false,
      };
      localStorage.setItem('questguard_attestations', JSON.stringify(stored));
    }
    
    return uid;
  }

  // Real EAS implementation (requires wallet private key)
  try {
    const { EAS, SchemaEncoder } = await import('@ethereum-attestation-service/eas-sdk');
    const { ethers } = await import('ethers');
    
    const provider = new ethers.providers.JsonRpcProvider(
      process.env.NEXT_PUBLIC_RPC_URL
    );
    
    // In production, use a secure key management system
    const signer = new ethers.Wallet(
      process.env.NEXT_PUBLIC_PRIVATE_KEY || '',
      provider
    );

    const eas = new EAS(process.env.NEXT_PUBLIC_EAS_CONTRACT_ADDRESS!);
    eas.connect(signer as any);

    const schemaEncoder = new SchemaEncoder(
      'string name,string course,string institute'
    );
    
    const encodedData = schemaEncoder.encodeData([
      { name: 'name', value: data.name, type: 'string' },
      { name: 'course', value: data.course, type: 'string' },
      { name: 'institute', value: data.institute, type: 'string' },
    ]);

    const tx = await eas.attest({
      schema: process.env.NEXT_PUBLIC_SCHEMA_UID!,
      data: {
        recipient: '0x0000000000000000000000000000000000000000',
        expirationTime: BigInt(0),
        revocable: true,
        data: encodedData,
      },
    });

    const uid = await tx.wait();
    return uid;
  } catch (error) {
    console.error('EAS attestation failed:', error);
    throw new Error('Failed to issue credential on blockchain');
  }
}

/**
 * Fetch and verify a credential by UID
 */
export async function getCredential(uid: string): Promise<AttestationResult | null> {
  if (DEMO_MODE) {
    await simulateDelay(1500);
    
    // Check localStorage for demo attestations
    if (typeof window !== 'undefined') {
      const stored = JSON.parse(localStorage.getItem('credchain_attestations') || '{}');
      if (stored[uid]) {
        return {
          uid,
          ...stored[uid],
          isDemo: true,
        };
      }
    }
    
    // If not found in localStorage, generate a demo response for any valid-looking UID
    if (uid.startsWith('0x') && uid.length === 66) {
      return {
        uid,
        name: 'Demo Credential',
        course: 'Computer Science',
        institute: 'Demo University',
        timestamp: Date.now() - 86400000,
        revoked: false,
        isDemo: true,
      };
    }
    
    return null;
  }

  // Real EAS verification
  try {
    const { EAS, SchemaEncoder } = await import('@ethereum-attestation-service/eas-sdk');
    const { ethers } = await import('ethers');
    
    const provider = new ethers.providers.JsonRpcProvider(
      process.env.NEXT_PUBLIC_RPC_URL
    );

    const eas = new EAS(process.env.NEXT_PUBLIC_EAS_CONTRACT_ADDRESS!);
    eas.connect(provider as any);

    const attestation = await eas.getAttestation(uid);
    
    const schemaEncoder = new SchemaEncoder(
      'string name,string course,string institute'
    );
    const decoded = schemaEncoder.decodeData(attestation.data);

    return {
      uid,
      name: decoded[0].value.value as string,
      course: decoded[1].value.value as string,
      institute: decoded[2].value.value as string,
      timestamp: Number(attestation.time) * 1000,
      revoked: (attestation as any).revocationTime > 0,
      isDemo: false,
    };
  } catch (error) {
    console.error('EAS verification failed:', error);
    return null;
  }
}

export interface TrustScoreData {
  name: string;
  trustScore: number;
  githubScore: number;
  resumeScore: number;
  certScore: number;
  tier: string;
}

/**
 * Mint Trust Score on Sepolia via MetaMask
 */
export async function mintTrustScore(data: TrustScoreData): Promise<string> {
  if (typeof window === 'undefined' || !(window as any).ethereum) {
    throw new Error('MetaMask is not installed');
  }

  try {
    const { EAS, SchemaEncoder } = await import('@ethereum-attestation-service/eas-sdk');
    const { ethers } = await import('ethers');
    
    // Connect to MetaMask
    const provider = new ethers.providers.Web3Provider((window as any).ethereum);
    const signer = provider.getSigner();
    const network = await provider.getNetwork();

    // Ensure Sepolia (Chain ID 11155111)
    if (network.chainId !== 11155111) {
      throw new Error('Please switch MetaMask to Sepolia network');
    }

    // Connect to EAS contract (Sepolia Address)
    const EASContractAddress = '0xC2679fBD37d54388Ce493F1DB75320D236e1815e';
    const eas = new EAS(EASContractAddress);
    eas.connect(signer as any);

    // Encode data
    const schemaEncoder = new SchemaEncoder(
      'string name,uint256 trustScore,uint256 githubScore,uint256 resumeScore,uint256 certScore,string tier'
    );
    
    const encodedData = schemaEncoder.encodeData([
      { name: 'name', value: data.name, type: 'string' },
      { name: 'trustScore', value: data.trustScore, type: 'uint256' },
      { name: 'githubScore', value: data.githubScore, type: 'uint256' },
      { name: 'resumeScore', value: data.resumeScore, type: 'uint256' },
      { name: 'certScore', value: data.certScore, type: 'uint256' },
      { name: 'tier', value: data.tier, type: 'string' },
    ]);

    const schemaUID = process.env.NEXT_PUBLIC_SCHEMA_UID || '0x0000000000000000000000000000000000000000000000000000000000000000';

    const tx = await eas.attest({
      schema: schemaUID,
      data: {
        recipient: '0x0000000000000000000000000000000000000000',
        expirationTime: BigInt(0),
        revocable: true,
        data: encodedData,
      },
    });

    const uid = await tx.wait();
    return uid;
  } catch (error: any) {
    console.error('EAS minting failed:', error);
    throw new Error(error.message || 'Failed to mint trust score on blockchain');
  }
}

/**
 * Fetch and decode a Trust Score attestation from Sepolia EAS
 */
export async function getTrustScoreAttestation(uid: string): Promise<any | null> {
  // If no wallet/RPC configured, we might be in demo mode
  // But for verification, we usually want live data
  try {
    const { EAS, SchemaEncoder } = await import('@ethereum-attestation-service/eas-sdk');
    const { ethers } = await import('ethers');
    
    // Use public Sepolia RPC for read-only verification
    const provider = new ethers.providers.JsonRpcProvider('https://ethereum-sepolia.publicnode.com');

    // EAS Sepolia Address
    const EASContractAddress = '0xC2679fBD37d54388Ce493F1DB75320D236e1815e';
    const eas = new EAS(EASContractAddress);
    eas.connect(provider as any);

    const attestation = await eas.getAttestation(uid);
    if (!attestation || attestation.uid === '0x0000000000000000000000000000000000000000000000000000000000000000') {
      return null;
    }
    
    const schemaEncoder = new SchemaEncoder(
      'string name,uint256 trustScore,uint256 githubScore,uint256 resumeScore,uint256 certScore,string tier'
    );
    const decoded = schemaEncoder.decodeData(attestation.data);

    return {
      uid: attestation.uid,
      attester: attestation.attester,
      recipient: attestation.recipient,
      time: Number(attestation.time) * 1000, // to ms
      name: String(decoded[0].value.value),
      trust_score: Number(decoded[1].value.value),
      github_score: Number(decoded[2].value.value),
      resume_score: Number(decoded[3].value.value),
      cert_score: Number(decoded[4].value.value),
      tier: String(decoded[5].value.value),
      revoked: !!attestation.revocationTime && Number(attestation.revocationTime) > 0,
    };
  } catch (error) {
    console.error('Error fetching EAS attestation:', error);
    return null;
  }
}
