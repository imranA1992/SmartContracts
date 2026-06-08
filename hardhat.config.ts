import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-ethers";

const config: HardhatUserConfig = {
  // Tell Hardhat to support multiple compiler versions
  solidity: {
    compilers: [
      { version: "0.8.20" }, // For PatientRegistry.sol
      { version: "0.8.28" }  // For the default Hardhat 3 Counter.sol
    ]
  },
  networks: {
    localhost: {
      url: "http://127.0.0.1:8545"
    }
  }
};

export default config;