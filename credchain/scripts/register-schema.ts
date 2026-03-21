/**
 * Register Trust Score Schema on Sepolia EAS
 *
 * One-time script. Run with:
 *   npx ts-node scripts/register-schema.ts
 *
 * Required env vars (or pass as CLI args):
 *   SEPOLIA_RPC_URL   — Sepolia JSON-RPC endpoint
 *   PRIVATE_KEY       — Wallet private key (with Sepolia ETH for gas)
 *
 * Example:
 *   SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com \
 *   PRIVATE_KEY=0xabc123... \
 *   npx ts-node scripts/register-schema.ts
 */

import { SchemaRegistry } from "@ethereum-attestation-service/eas-sdk";
import { ethers } from "ethers";

const SCHEMA_REGISTRY_ADDRESS = "0x0a7E2Ff54e76B8E6659aedc9103FB21c038050D0"; // Sepolia
const TRUST_SCORE_SCHEMA =
  "string name, uint8 trustScore, uint8 githubScore, uint8 resumeScore, uint8 certScore, string tier, uint256 analyzedAt";

async function main() {
  const rpcUrl =
    process.env.SEPOLIA_RPC_URL ||
    "https://ethereum-sepolia-rpc.publicnode.com";
  const privateKey = process.env.PRIVATE_KEY;

  if (!privateKey) {
    console.error("❌ PRIVATE_KEY env var is required.");
    console.error(
      "   Usage: PRIVATE_KEY=0x... npx ts-node scripts/register-schema.ts"
    );
    process.exit(1);
  }

  console.log("🔗 Connecting to Sepolia...");
  const provider = new ethers.providers.JsonRpcProvider(rpcUrl);
  const signer = new ethers.Wallet(privateKey, provider);

  const balance = await signer.getBalance();
  console.log(
    `💰 Wallet: ${signer.address} (${ethers.utils.formatEther(balance)} ETH)`
  );

  if (balance.isZero()) {
    console.error("❌ Wallet has no Sepolia ETH. Get some from:");
    console.error("   https://sepoliafaucet.com");
    console.error("   https://faucets.chain.link");
    process.exit(1);
  }

  console.log("📝 Registering Trust Score schema...");
  console.log(`   Schema: ${TRUST_SCORE_SCHEMA}`);

  const registry = new SchemaRegistry(SCHEMA_REGISTRY_ADDRESS);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  registry.connect(signer as any);

  const tx = await registry.register({
    schema: TRUST_SCORE_SCHEMA,
    resolverAddress: "0x0000000000000000000000000000000000000000",
    revocable: true,
  });

  const schemaUID = await tx.wait();

  console.log("");
  console.log("✅ Schema registered successfully!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`   Schema UID: ${schemaUID}`);
  console.log(`   Network:    Sepolia (Chain ID 11155111)`);
  console.log(
    `   Explorer:   https://sepolia.easscan.org/schema/view/${schemaUID}`
  );
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("");
  console.log("👉 Next steps:");
  console.log("   1. Copy the Schema UID above");
  console.log("   2. Set NEXT_PUBLIC_SCHEMA_UID in .env.local");
  console.log("   3. Post the UID as a comment on GitHub issue #12");
}

main().catch((err) => {
  console.error("❌ Registration failed:", err.message || err);
  process.exit(1);
});
