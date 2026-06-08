const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; 

// 2. The Application Binary Interface (ABI)
const contractABI = [
    "function registerPatient(string memory _patientId) public",
    "function getPatient(string memory _patientId) public view returns (string memory, address, uint256)",

    // 🧠 AI FEATURE ADDED
    "function requestAI(string prompt)",
    "event AIResponse(uint256 requestId, string response)"
];

let provider;
let signer;
let contract;

// DOM Elements
const connectBtn = document.getElementById("connectBtn");
const walletAddressDiv = document.getElementById("walletAddress");
const registerBtn = document.getElementById("registerBtn");
const patientIdInput = document.getElementById("patientIdInput");
const statusBox = document.getElementById("statusBox");
const searchBtn = document.getElementById("searchBtn");
const searchIdInput = document.getElementById("searchIdInput");
const searchResultBox = document.getElementById("searchResultBox");

// 🧠 NEW: AI ELEMENTS
const aiBtn = document.getElementById("aiBtn");
const aiPromptInput = document.getElementById("aiPromptInput");
const aiResultBox = document.getElementById("aiResultBox");


// ==========================
// CONNECT WALLET
// ==========================
async function connectWallet() {
    if (typeof window.ethereum !== "undefined") {
        try {
            const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });

            walletAddressDiv.innerText = `Connected Account: ${accounts[0]}`;

            provider = new ethers.BrowserProvider(window.ethereum);
            signer = await provider.getSigner();
            contract = new ethers.Contract(contractAddress, contractABI, signer);

            connectBtn.innerText = "Connected ✔";
            connectBtn.style.backgroundColor = "#27ae60";

            // 🧠 Start listening for AI responses AFTER connection
            listenForAIResponses();

        } catch (error) {
            console.error(error);
            showStatus(statusBox, "Connection rejected by user.", "error");
        }
    } else {
        alert("MetaMask is missing! Please install the extension.");
    }
}


// ==========================
// REGISTER PATIENT
// ==========================
async function registerPatient() {
    const id = patientIdInput.value.trim();
    if (!id) return alert("Please fill in a Patient ID");
    if (!contract) return alert("Please connect wallet first!");

    try {
        showStatus(statusBox, "Please confirm transaction in MetaMask...", "info");

        const tx = await contract.registerPatient(id);

        showStatus(statusBox, "Transaction submitted... waiting for confirmation.", "info");

        await tx.wait();

        showStatus(statusBox, `🎉 Patient "${id}" registered successfully!`, "success");
        patientIdInput.value = "";

    } catch (error) {
        console.error(error);
        showStatus(statusBox, "Transaction failed: " + (error.reason || error.message), "error");
    }
}


// ==========================
// GET PATIENT
// ==========================
async function getPatient() {
    const id = searchIdInput.value.trim();
    if (!id) return alert("Please enter a Patient ID");
    if (!contract) return alert("Please connect wallet first!");

    try {
        showStatus(searchResultBox, "Querying blockchain...", "info");

        const result = await contract.getPatient(id);

        const pId = result[0];
        const wallet = result[1];
        const dateTimestamp = new Date(Number(result[2]) * 1000).toLocaleString();

        searchResultBox.className = "box success";
        searchResultBox.innerHTML = `
            <strong>✅ Record Found On-Chain:</strong><br><br>
            🆔 Patient ID: ${pId}<br>
            🔑 Wallet: ${wallet}<br>
            📅 Timestamp: ${dateTimestamp}
        `;

    } catch (error) {
        console.error(error);
        showStatus(searchResultBox, "No record found.", "error");
    }
}


// ==========================
// 🧠 AI REQUEST FUNCTION (NEW)
// ==========================
async function askAI() {
    const prompt = aiPromptInput.value.trim();

    if (!prompt) return alert("Please enter a question");
    if (!contract) return alert("Please connect wallet first!");

    try {
        aiResultBox.className = "box info";
        aiResultBox.innerText = "Sending request to AI agent...";

        const tx = await contract.requestAI(prompt);

        aiResultBox.innerText = "AI request sent... waiting for blockchain response...";

        await tx.wait();

    } catch (error) {
        console.error(error);
        aiResultBox.className = "box error";
        aiResultBox.innerText = "AI request failed: " + error.message;
    }
}


// ==========================
// 🧠 AI RESPONSE LISTENER
// ==========================
function listenForAIResponses() {
    if (!contract) return;

    contract.on("AIResponse", (requestId, response) => {
        console.log("AI Response received:", response);

        aiResultBox.className = "box success";
        aiResultBox.innerHTML = `
            <strong>🧠 AI Response:</strong><br><br>
            ${response}
        `;
    });
}


// ==========================
// STATUS HELPER
// ==========================
function showStatus(element, message, type) {
    element.className = `box ${type}`;
    element.innerText = message;
}


// ==========================
// EVENT LISTENERS
// ==========================
connectBtn.addEventListener("click", connectWallet);
registerBtn.addEventListener("click", registerPatient);
searchBtn.addEventListener("click", getPatient);

// 🧠 AI BUTTON
if (aiBtn) {
    aiBtn.addEventListener("click", askAI);
}