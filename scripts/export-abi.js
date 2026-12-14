// Ekspor ABI + alamat deploy dari artifact Hardhat ke abi.js (dipakai index.html)
import { readFile, writeFile } from "node:fs/promises";

// Alamat kontrak bisa dioverride lewat env var, contoh:
//   DEPLOY_ADDRESS=0x8464... node scripts/export-abi.js
const ADDRESS_OVERRIDE = process.env.DEPLOY_ADDRESS || null;

const artifact = JSON.parse(
  await readFile(new URL("../artifacts/contracts/ProjectRegistry.sol/ProjectRegistry.json", import.meta.url), "utf8")
);

const evts = artifact.abi.filter((e) => e.type === "event");

// Human-readable ABI (pendek & mudah dibaca) untuk fungsi yang dipakai dApp
const readable = [
  "function owner() view returns (address)",
  "function projectCount() view returns (uint256)",
  "function isReviewer(address) view returns (bool)",
  "function addProject(string _title, string _metadataHash)",
  "function updateStatus(uint256 _id, uint8 _newStatus)",
  "function addReviewer(address _reviewer)",
  "function removeReviewer(address _reviewer)",
  "function getProject(uint256 _id) view returns (uint256 id, address proposer, string title, string metadataHash, uint8 status, uint256 createdAt)",
];

const eventStrings = evts.map(
  (e) =>
    "event " +
    e.name +
    "(" +
    e.inputs.map((i) => i.type + (i.indexed ? " indexed" : "") + " " + i.name).join(", ") +
    ")"
);

const address = ADDRESS_OVERRIDE || artifact.deployments?.localhost || "0x5FbDB2315678afecb367f032d93F642f64180aa3";

const out = `// AUTO-GENERATED oleh scripts/export-abi.js — jangan edit manual.
export const CONTRACT_ADDRESS = "${address}";

export const PROJECT_REGISTRY_ABI = ${JSON.stringify([...readable, ...eventStrings], null, 2)};

export const STATUS_NAMES = ["Draft", "Submitted", "Approved", "Rejected"];
`;

await writeFile(new URL("../client/abi.js", import.meta.url), out);
console.log("abi.js written. Address:", address, "| Events:", evts.length);
