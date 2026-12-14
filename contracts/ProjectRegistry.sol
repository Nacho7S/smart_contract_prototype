// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/**
 * @title ProjectRegistry
 * @dev Registry proyek on-chain dengan sistem role reviewer.
 * @custom:dev-run-script ./deploy_script.js
 */
contract ProjectRegistry {
    address public owner;
    uint256 public projectCount;

    enum Status { Draft, Submitted, Approved, Rejected }

    struct Project {
        uint256 id;
        address proposer;
        string title;
        string metadataHash;   // CID IPFS — data besar OFF-chain
        Status status;
        uint256 createdAt;
    }

    mapping(uint256 => Project) public projects;
    mapping(address => bool) public isReviewer;   // 👈 lanjutan Tugas 6

    event ProjectCreated(
        uint256 indexed id,
        address indexed proposer,
        string title,
        string metadataHash
    );

    event StatusUpdated(
        uint256 indexed id,
        Status oldStatus,
        Status newStatus,
        address updatedBy
    );

    event ReviewerChanged(address indexed reviewer, bool added); // 👈 audit trail role

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    modifier onlyReviewer() {
        require(
            msg.sender == owner || isReviewer[msg.sender],
            "Only reviewer can call this function"
        );
        _;
    }

    modifier projectExists(uint256 _id) {
        require(_id > 0 && _id <= projectCount, "Project does not exist");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    // ===== Manajemen role (access control lebih desentralisasi) =====
    function addReviewer(address _reviewer) external onlyOwner {
        require(_reviewer != address(0), "Invalid address");
        isReviewer[_reviewer] = true;
        emit ReviewerChanged(_reviewer, true);
    }

    function removeReviewer(address _reviewer) external onlyOwner {
        isReviewer[_reviewer] = false;
        emit ReviewerChanged(_reviewer, false);
    }

    // ===== Fungsi write utama =====
    function addProject(
        string memory _title,
        string memory _metadataHash
    ) external onlyOwner {
        require(bytes(_title).length > 0, "Title cannot be empty");
        require(bytes(_metadataHash).length > 0, "Metadata hash cannot be empty");

        projectCount++;
        projects[projectCount] = Project({
            id: projectCount,
            proposer: msg.sender,
            title: _title,
            metadataHash: _metadataHash,
            status: Status.Submitted,
            createdAt: block.timestamp
        });

        emit ProjectCreated(projectCount, msg.sender, _title, _metadataHash);
    }

    function updateStatus(
        uint256 _id,
        Status _newStatus
    ) external onlyReviewer projectExists(_id) {
        // 👈 aturan invalid state transition (lanjutan Tugas 6):
        require(
            projects[_id].status != Status.Approved,
            "Cannot change approved project"
        );
        require(
            _newStatus != projects[_id].status,
            "Status unchanged"
        );

        // Simpan status lama dulu, ubah state, baru emit (pola effects-interactions
        // yang aman & mudah diaudit)
        Status oldStatus = projects[_id].status;
        projects[_id].status = _newStatus;
        emit StatusUpdated(_id, oldStatus, _newStatus, msg.sender);
    }

    // ===== Fungsi read/view (publik) =====
    function getProject(
        uint256 _id
    ) external view projectExists(_id) returns (
        uint256 id,
        address proposer,
        string memory title,
        string memory metadataHash,
        Status status,
        uint256 createdAt
    ) {
        Project storage p = projects[_id];
        return (p.id, p.proposer, p.title, p.metadataHash, p.status, p.createdAt);
    }
}