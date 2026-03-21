import { SchemaRegistry } from "@ethereum-attestation-service/eas-sdk";
import { ethers } from "ethers";

// Schema Registry contract address on Sepolia
const schemaRegistryContractAddress = "0x0a7E2Ff54e76B8E6659aedc9103FB21c038050D0"; 
const schemaRegistry = new SchemaRegistry(schemaRegistryContractAddress);

const rpcUrl = process.env.SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com";
const privateKey = process.env.PRIVATE_KEY;

if (!privateKey || privateKey === "0xYOUR_KEY") {
  console.error("❌ Please provide a valid PRIVATE_KEY environment variable. Example:");
  console.error("PRIVATE_KEY=0x123... npx ts-node scripts/register-schema.ts");
  process.exit(1);
}

const provider = new ethers.providers.JsonRpcProvider(rpcUrl);
const signer = new ethers.Wallet(privateKey, provider);

schemaRegistry.connect(signer as any);

async function main() {
  const schemaStr = "string name,string course,string institute";
  const resolverAddress = "0x0000000000000000000000000000000000000000"; // No resolver
  const revocable = true;

  console.log("Wallet address:", signer.address);
  console.log(`Registering schema: "${schemaStr}"...`);
  
  try {
    const transaction = await schemaRegistry.register({
      schema: schemaStr,
      resolverAddress,
      revocable,
    });

    console.log("⏳ Transaction submitted! Hash:", transaction.tx.hash);
    console.log("Waiting for confirmation on Sepolia network...");
    
    // Wait for the UID
    const uid = await transaction.wait();
    
    console.log("\n✅ SUCCESS! Schema registered.");
    console.log("----------------------------------------");
    console.log("SCHEMA UID:", uid);
    console.log("----------------------------------------");
    console.log("Update your .env.local with this UID:");
    console.log(`NEXT_PUBLIC_SCHEMA_UID=${uid}\n`);

  } catch (error) {
    console.error("❌ Failed to register schema:", error);
  }
}

main().catch(console.error);
