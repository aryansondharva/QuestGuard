const { ethers } = require('ethers');

async function test() {
  const provider = new ethers.providers.JsonRpcProvider("https://ethereum-rpc.publicnode.com", 1);
  try {
    const address = await provider.resolveName("vitalik.eth");
    console.log("Resolved address:", address);
    
    const balance = await provider.getBalance(address);
    console.log("Balance:", ethers.utils.formatEther(balance));
    
  } catch(e) {
    console.error(e);
  }
}
test();
