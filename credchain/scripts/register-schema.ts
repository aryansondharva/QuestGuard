const { SchemaRegistry } = require('@ethereum-attestation-service/eas-sdk');
const { ethers } = require('ethers');
require('dotenv').config({ path: '.env.local' });

async function main() {
  const rpcUrl = process.env.SEPOLIA_RPC_URL || process.env.NEXT_PUBLIC_RPC_URL || 'https://ethereum-sepolia-rpc.publicnode.com';
  const privateKey = process.env.YOUR_METAMASK_PRIVATE_KEY || process.env.PRIVATE_KEY;

  if (!privateKey) {
    console.error('❌ Missing PRIVATE_KEY in environment or .env.local');
    process.exit(1);
  }

  try {
    const provider = new ethers.providers.JsonRpcProvider(rpcUrl);
    const signer = new ethers.Wallet(privateKey, provider);

    // Schema Registry contract address for Sepolia
    const schemaRegistryAddress = '0x0a7E2Ff54e76B8E6659aedc9103FB21c038050D0';
    const schemaRegistry = new SchemaRegistry(schemaRegistryAddress);
    schemaRegistry.connect(signer);

    console.log('🔗 Connected to network, preparing to register schema...');

    const schema = 'string name,uint256 trustScore,uint256 githubScore,uint256 resumeScore,uint256 certScore,string tier,uint32 registeredAt';
    const resolverAddress = '0x0000000000000000000000000000000000000000'; // No resolver
    const revocable = true;

    console.log(`📜 Schema: ${schema}`);
    console.log('⏳ Submitting transaction...');

    const tx = await schemaRegistry.register({
      schema,
      resolverAddress,
      revocable,
    });

    console.log('⏳ Waiting for confirmation...');
    const uid = await tx.wait();
    
    console.log('✅ Schema successfully registered on Sepolia!');
    console.log(`\n🎉 YOUR SCHEMA UID IS:\n${uid}\n`);
    console.log(`Update your .env.local file with:\nNEXT_PUBLIC_SCHEMA_UID=${uid}`);
    
  } catch (err: any) {
    console.error('❌ Error registering schema:', err.message || err);
    process.exit(1);
  }
}

main();
