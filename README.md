# CertChain: Decentralized Certificate Issuance and Verification v2.0

## 1. About The Project

CertChain is a modern, secure, and transparent platform for issuing, verifying, and managing digital certificates. It addresses the significant flaws of traditional paper and digital certificates, which are easily forged, difficult to verify, and cumbersome to manage.

This upgraded version enhances security by integrating **SHA-256 hashing**, ensuring not just the existence of a certificate record, but the cryptographic authenticity of the certificate file itself.

By leveraging blockchain principles and cryptographic hashing, CertChain creates a single source of truth for academic and professional credentials, making them tamper-proof and instantly verifiable by anyone, anywhere.

> **Important Note on "Blockchain":** The current version **simulates** a blockchain. All data (certificates, hashes) is stored in the browser's `localStorage`. This allows for the complete development and testing of the user interface—including the new file hashing logic—without the costs and complexity of deploying a real smart contract. The next step would be to connect this frontend to a live smart contract on a network like Ethereum.

---

## 2. The Core Problem: Beyond Simple Integrity

Most digital certificate systems link to a file, often stored on IPFS. The IPFS hash (CID) guarantees **file integrity**—it proves the downloaded file is identical to the one originally uploaded.

**However, it doesn't prove the uploaded file was the correct one.** What if an attacker replaces the original certificate PDF with a forged one on the server right before it's sent to IPFS? The IPFS hash would be valid for the *forged* file, and the system would be compromised.

## 3. The Solution: SHA-256 for Authenticity

CertChain solves this by adding a second layer of security: a **SHA-256 hash**.

| Hash Type | Purpose | What it Guarantees |
| :--- | :--- | :--- |
| **IPFS Hash (CID)** | **Location & Integrity** | The file you download from IPFS is bit-for-bit identical to the one that was uploaded. |
| **SHA-256 Hash** | **Authenticity Fingerprint**| The file content itself is exactly what the issuer originally approved, regardless of where it's stored. |

### How It Works:

1.  **Issuance:**
    *   An admin selects the original, final certificate PDF in the browser.
    *   **Crucially, a SHA-256 hash of the file's content is generated directly in the browser *before* any upload.**
    *   This SHA-256 hash (the "fingerprint") is stored immutably on the blockchain along with the student's details and the IPFS hash.

2.  **Verification:**
    *   A verifier looks up the certificate by its ID. The blockchain returns the stored SHA-256 hash.
    *   The verifier downloads the certificate file from IPFS.
    *   The CertChain app **re-calculates the SHA-256 hash** of the downloaded file in the browser.
    *   It then **compares** the newly calculated hash with the hash stored on the blockchain.
        *   **If they match:** The certificate is authentic. ✅
        *   **If they differ:** The file has been altered or replaced. ⚠️

---

## 4. What It Does: The User Workflow

*   **🎓 Admin / Issuer:**
    *   Fills out student details and **uploads the certificate PDF**.
    *   The app generates the SHA-256 hash and issues the certificate, storing the fingerprint on-chain.
    *   Views a wallet of all issued certificates.

*   **👨‍🎓 Student / Verifier:**
    *   Enters a Certificate ID to find the on-chain record.
    *   If found, they are prompted to **upload the certificate file** they received.
    *   The app performs the hash comparison and displays the final verification status:
        *   `✅ Certificate Authentic and Untampered`
        *   `⚠️ Warning: Certificate file has been altered or replaced`

---

## 5. How We Stop Tampering and Forgery

This two-hash system creates a powerful security model:

*   **Stopping File Editing (Immutability):** The SHA-256 hash is part of the on-chain record. Since the blockchain is immutable, the authentic "fingerprint" of the certificate can never be changed. If someone edits even a single pixel in the PDF, its SHA-256 hash will change completely, and it will no longer match the on-chain record.

*   **Stopping File Replacement/Duplication:** An attacker cannot simply create a fake certificate, upload it to IPFS, and pass off the new IPFS hash. Even if they use the same student name and course, the SHA-256 hash of their forged file will not match the authentic hash stored on the blockchain during the original issuance. The verification will fail instantly.

### How is CertChain Different from a Normal Certificate?

| Feature | Normal Certificate (Paper/PDF) | CertChain v2.0 (SHA-256 + Blockchain) |
| :--- | :--- | :--- |
| **Verification** | Slow & Manual. Requires contacting the issuer. | **Instant & Automated.** Anyone can verify it against the public ledger. |
| **Authenticity** | **Easily Forged.** Can be edited with Photoshop or faked entirely. | **Cryptographically Tamper-Proof.** Secured by an on-chain SHA-256 hash. Any change invalidates the certificate. |
| **Durability** | Can be lost, damaged, or destroyed. | **Permanent.** Exists forever on the decentralized network. |
| **Ownership**| Physical possession. Not cryptographically proven. | **Cryptographically Proven.** Tied to the recipient's identity and verifiable by its content hash. |

---

## 6. Technology Stack

*   **Framework:** **Next.js** (App Router)
*   **Language:** **TypeScript**
*   **Cryptography:** **Web Crypto API** (`crypto.subtle.digest`) for in-browser SHA-256 hashing.
*   **UI:** **shadcn/ui** & **Tailwind CSS**
*   **Icons:** **Lucide React**
*   **State Management:** **React Hooks**
*   **Target Backend (for next steps):**
    *   **Smart Contract:** Solidity on Ethereum (Sepolia testnet).
    *   **Blockchain Interaction:** Ethers.js
    *   **File Storage:** IPFS (via Pinata)
    *   **Wallet:** MetaMask
