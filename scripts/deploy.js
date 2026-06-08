import { ethers } from "ethers";
import fs from "fs";
import path from "path";

async function main() {
  // Change 8545 to 8546 here:
const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  
  // 2. Get the very first test account signer to pay for deployment gas
  const signer = await provider.getSigner(0);
  console.log("Deploying contract with account:", signer.address);

  // 3. Read the compiled contract artifacts manually
  const artifactPath = path.resolve("./artifacts/contracts/PatientRegistry.sol/PatientRegistry.json");
  
  if (!fs.existsSync(artifactPath)) {
    throw new Error("Contract not compiled yet! Please run 'npx hardhat compile' first.");
  }

  const contractArtifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
  const abi = contractArtifact.abi;
  const bytecode = contractArtifact.bytecode;

  // 4. Create the contract factory and deploy it
  const factory = new ethers.ContractFactory(abi, bytecode, signer);
  
  console.log("Deploying PatientRegistry contract...");
  const contract = await factory.deploy();

  // 5. Wait for the transaction to complete
  await contract.waitForDeployment();
  const address = await contract.getAddress();

  console.log("\n================================================");
  console.log(`🎉 SUCCESS! PatientRegistry deployed to: ${address}`);
  console.log("================================================\n");
}

main().catch((error) => {
  console.error("Deployment failed:", error);
  process.exitCode = 1;
});