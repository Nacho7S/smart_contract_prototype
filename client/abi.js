// AUTO-GENERATED oleh scripts/export-abi.js — jangan edit manual.
export const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

export const PROJECT_REGISTRY_ABI = [
  "function owner() view returns (address)",
  "function projectCount() view returns (uint256)",
  "function isReviewer(address) view returns (bool)",
  "function addProject(string _title, string _metadataHash)",
  "function updateStatus(uint256 _id, uint8 _newStatus)",
  "function addReviewer(address _reviewer)",
  "function removeReviewer(address _reviewer)",
  "function getProject(uint256 _id) view returns (uint256 id, address proposer, string title, string metadataHash, uint8 status, uint256 createdAt)",
  "event ProjectCreated(uint256 indexed id, address indexed proposer, string title, string metadataHash)",
  "event ReviewerChanged(address indexed reviewer, bool added)",
  "event StatusUpdated(uint256 indexed id, uint8 oldStatus, uint8 newStatus, address updatedBy)"
];

export const STATUS_NAMES = ["Draft", "Submitted", "Approved", "Rejected"];
