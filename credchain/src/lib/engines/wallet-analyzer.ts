import { ethers } from "ethers";

export interface WalletAnalysisResult {
  category: "wallet";
  overall_score: number;
  activity_score: number;
  wealth_score: number;
  metrics: {
    address: string;
    balance_eth: string;
    tx_count: number;
    has_ens: boolean;
    ens_name: string | null;
  };
  flags: string[];
  suggestions: {
    area: string;
    tip: string;
    impact: "high" | "medium" | "low";
    score_boost: string;
  }[];
}

export async function analyzeWallet(addressOrEns: string): Promise<WalletAnalysisResult | { error: string }> {
  try {
    // For wallet analysis, we always want to use a reliable Mainnet node 
    // to properly check history, ENS, and Mainnet ETH wealth metrics.
    const rpcUrl = "https://ethereum-rpc.publicnode.com";
    const provider = new ethers.providers.JsonRpcProvider(rpcUrl, 1);

    // Resolve ENS if it doesn't start with 0x
    let address = addressOrEns;
    let ensName: string | null = null;
    let hasEns = false;

    if (!addressOrEns.startsWith("0x")) {
      if (!addressOrEns.endsWith(".eth")) {
        addressOrEns += ".eth";
      }
      try {
        const resolved = await provider.resolveName(addressOrEns);
        if (resolved) {
          address = resolved;
          ensName = addressOrEns;
          hasEns = true;
        } else {
          return { error: `Could not resolve ENS name: ${addressOrEns}` };
        }
      } catch (e) {
        return { error: `ENS resolution failed for ${addressOrEns}` };
      }
    } else {
      // Try reverse resolving ENS
      try {
        const name = await provider.lookupAddress(address);
        if (name) {
          ensName = name;
          hasEns = true;
        }
      } catch (e) {
        // Ignore reverse resolution failure
      }
    }

    if (!ethers.utils.isAddress(address)) {
      return { error: "Invalid Ethereum address" };
    }

    // Fetch real-time metrics
    const [balanceWei, txCount] = await Promise.all([
      provider.getBalance(address),
      provider.getTransactionCount(address)
    ]);

    const balanceEth = parseFloat(ethers.utils.formatEther(balanceWei));

    // Scoring Logic
    let activityScore = 0;
    if (txCount >= 500) activityScore = 100;
    else if (txCount >= 100) activityScore = 80;
    else if (txCount >= 50) activityScore = 60;
    else if (txCount >= 10) activityScore = 40;
    else if (txCount > 0) activityScore = 20;

    let wealthScore = 0;
    if (balanceEth >= 10) wealthScore = 100;
    else if (balanceEth >= 1) wealthScore = 80;
    else if (balanceEth >= 0.1) wealthScore = 60;
    else if (balanceEth > 0) wealthScore = 30;

    const overall_score = Math.min(100, Math.round((activityScore * 0.6) + (wealthScore * 0.2) + (hasEns ? 20 : 0)));

    const flags: string[] = [];
    if (txCount === 0) flags.push("No transaction history found. Brand new wallet.");
    if (balanceEth === 0) flags.push("Empty wallet balance.");

    const suggestions = [];
    if (!hasEns) {
      suggestions.push({
        area: "Web3 Identity",
        tip: "Register an ENS (.eth) domain to build a recognizable on-chain identity.",
        impact: "high" as const,
        score_boost: "+20 points",
      });
    }
    if (txCount < 50) {
      suggestions.push({
        area: "On-Chain Activity",
        tip: "Interact with more smart contracts (DeFi, NFTs) to build a robust transaction history.",
        impact: "medium" as const,
        score_boost: "+15 points",
      });
    }

    return {
      category: "wallet",
      overall_score,
      activity_score: activityScore,
      wealth_score: wealthScore,
      metrics: {
        address,
        balance_eth: balanceEth.toFixed(4),
        tx_count: txCount,
        has_ens: hasEns,
        ens_name: ensName
      },
      flags,
      suggestions
    };
  } catch (err: any) {
    return { error: err.message || "Failed to analyze wallet" };
  }
}
