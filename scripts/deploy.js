import { network } from "hardhat";

const { ethers, networkName } = await network.create();

console.log(`Deploying ProjectRegistry to ${networkName}...`);

const registry = await ethers.deployContract("ProjectRegistry");

console.log("Waiting for the deployment tx to confirm");
await registry.waitForDeployment();

console.log("ProjectRegistry address:", await registry.getAddress());
