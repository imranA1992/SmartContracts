// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract PatientRegistry {

    // =========================
    // PATIENT DATA STRUCTURE
    // =========================
    struct Patient {
        string patientId;
        address wallet;
        uint256 timestamp;
        bool exists;
    }

    mapping(string => Patient) private patients;

    // =========================
    // 🧠 AI REQUEST STRUCTURE
    // =========================
    struct AIRequestData {
        address requester;
        string prompt;
        bool fulfilled;
    }

    mapping(uint256 => AIRequestData) public aiRequests;
    uint256 public aiRequestCounter;

    // =========================
    // 🔐 AI ORACLE AUTHORITY
    // =========================
    address public aiOracle;

    constructor() {
        aiOracle = msg.sender; // deployer becomes AI backend controller initially
    }

    modifier onlyOracle() {
        require(msg.sender == aiOracle, "Not authorized AI oracle");
        _;
    }

    // =========================
    // EVENTS
    // =========================
    event PatientRegistered(
        string patientId,
        address wallet,
        uint256 timestamp
    );

    event AIRequest(
        uint256 requestId,
        address requester,
        string prompt
    );

    event AIResponse(
        uint256 requestId,
        string response
    );

    // =========================
    // PATIENT FUNCTIONS
    // =========================
    function registerPatient(string memory _patientId) public {

        require(!patients[_patientId].exists, "Patient already exists");

        patients[_patientId] = Patient({
            patientId: _patientId,
            wallet: msg.sender,
            timestamp: block.timestamp,
            exists: true
        });

        emit PatientRegistered(_patientId, msg.sender, block.timestamp);
    }

    function getPatient(string memory _patientId)
        public
        view
        returns (string memory, address, uint256)
    {
        require(patients[_patientId].exists, "Not found");

        Patient memory p = patients[_patientId];

        return (p.patientId, p.wallet, p.timestamp);
    }

    // =========================
    // 🧠 AI FUNCTIONS
    // =========================

    function requestAI(string memory _prompt) public returns (uint256) {
        aiRequestCounter++;

        aiRequests[aiRequestCounter] = AIRequestData({
            requester: msg.sender,
            prompt: _prompt,
            fulfilled: false
        });

        emit AIRequest(aiRequestCounter, msg.sender, _prompt);

        return aiRequestCounter;
    }

    function submitAIResponse(uint256 _requestId, string memory _response)
        public
        onlyOracle
    {
        require(aiRequests[_requestId].requester != address(0), "Invalid request");

        aiRequests[_requestId].fulfilled = true;

        emit AIResponse(_requestId, _response);
    }

    // =========================
    // OPTIONAL ADMIN CONTROL
    // =========================

    function setAIOracle(address _oracle) public {
        require(msg.sender == aiOracle, "Only current oracle can update");
        aiOracle = _oracle;
    }
}