const { SchemaRegistry } = require("@ethereum-attestation-service/eas-sdk");
const { ethers } = require("ethers");

const schemaRegistryContractAddress = "0x0a7E2Ff54e76B8E6659aedc9103FB21c038050D0"; 
const schemaRegistry = new SchemaRegistry(schemaRegistryContractAddress);

const rpcUrl = "https://ethereum-sepolia-rpc.publicnode.com";
const privateKey = process.env.PRIVATE_KEY;

const provider = new ethers.providers.JsonRpcProvider(rpcUrl);
const signer = new ethers.Wallet(privateKey, provider);

schemaRegistry.connect(signer);

async function main() {
  const schemaStr = "string name,uint256 trustScore,uint256 githubScore,uint256 resumeScore,uint256 certScore,string tier";
  const resolverAddress = "0x0000000000000000000000000000000000000000";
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
    
    const uid = await transaction.wait();
    console.log("\nSCHEMA UID:", uid);
  } catch (error) {
    console.error("❌ Failed to register schema:", error);
  }
}

main().catch(console.error);
