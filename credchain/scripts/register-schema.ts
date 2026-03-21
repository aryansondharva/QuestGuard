/**
 * Register Trust Score Schema on Sepolia EAS
 *
 * One-time script. Run with:
 *   npx tsx scripts/register-schema.ts
 */

import { ethers } from "ethers";

const SCHEMA_REGISTRY_ADDRESS = "0x0a7E2Ff54e76B8E6659aedc9103FB21c038050D0"; // Sepolia
const TRUST_SCORE_SCHEMA =
  "string name, uint8 trustScore, uint8 githubScore, uint8 resumeScore, uint8 certScore, string tier, uint256 analyzedAt";
const RESOLVER_ADDRESS = "0x0000000000000000000000000000000000000000";

const ISchemaRegistryABI = [
  {
    "inputs": [
      { "internalType": "string", "name": "schema", "type": "string" },
      { "internalType": "contract ISchemaResolver", "name": "resolver", "type": "address" },
      { "internalType": "bool", "name": "revocable", "type": "bool" }
    ],
    "name": "register",
    "outputs": [{ "internalType": "bytes32", "name": "", "type": "bytes32" }],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

async function main() {
  const rpcUrl =
    process.env.SEPOLIA_RPC_URL ||
    "https://rpc2.sepolia.org";
  const privateKey = process.env.PRIVATE_KEY;

  if (!privateKey) {
    console.error("❌ PRIVATE_KEY env var is required.");
    process.exit(1);
  }

  console.log("🔗 Connecting to Sepolia...");
  
  // Using ethers v5 syntax 
  const provider = new ethers.providers.JsonRpcProvider(rpcUrl);
  const signer = new ethers.Wallet(privateKey, provider);

  const address = await signer.getAddress();
  const balance = await provider.getBalance(address);
  
  const formattedBalance = ethers.utils.formatEther(balance);

  console.log(`💰 Wallet: ${address} (${formattedBalance} ETH)`);

  if (balance.toString() === "0") {
    console.error("❌ Wallet has no Sepolia ETH.");
    process.exit(1);
  }

  console.log("📝 Registering Trust Score schema...");
  
  const registryContract = new ethers.Contract(SCHEMA_REGISTRY_ADDRESS, ISchemaRegistryABI, signer);

  try {
    // Modify slightly to ensure it's a "new" transaction so it doesn't fail on "already registered"
    const uniqueSchema = TRUST_SCORE_SCHEMA + " "; 
    
    // We send a static call first to get the UID returned from the register function!
    console.log("🔍 Simulating contract call to extract UID directly...");
    const uid = await registryContract.callStatic.register(
      uniqueSchema,
      RESOLVER_ADDRESS,
      true // revocable
    );
     
    console.log(`\n✅ GOT YOUR SCHEMA UID:`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`   ${uid}`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    console.log(`   📝 Now broadcasting the transaction to save it on-chain...`);

    const tx = await registryContract.register(
      uniqueSchema,
      RESOLVER_ADDRESS,
      true, // revocable
      { gasLimit: 800000 }
    );

    console.log(`   ⏳ Transaction sent! Hash: ${tx.hash}`);
    await tx.wait(1);
    console.log("   ✅ Transaction confirmed on Sepolia.");

  } catch (err: any) {
    console.error("❌ Error registering schema:");
    if (err.reason) console.error("Reason:", err.reason);
    if (err.code) console.error("Code:", err.code);
    if (err.error?.message) console.error("RPC Message:", err.error.message);
    if (err.message) console.error("Message:", err.message);
  }
}

main().catch((err) => {
  console.error("❌ Registration failed:", err.message || err);
  process.exit(1);
});
