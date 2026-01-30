# CertChain: Decentralized Certificate Issuance and Verification

## 1. About The Project

CertChain is a modern, secure, and transparent platform for issuing, verifying, and managing digital certificates. It addresses the significant flaws of traditional paper and digital certificates, which are easily forged, difficult to verify, and cumbersome to manage.

This application provides a robust user interface and workflow simulation for a blockchain-based system. By leveraging cryptographic principles (simulated in this version), CertChain creates a single source of truth for academic and professional credentials, making them tamper-proof and instantly verifiable by anyone, anywhere.

---

## 2. The Core Problem: Beyond Simple Integrity

Most digital certificate systems link to a file, often stored on a decentralized network like IPFS. The IPFS hash (CID) guarantees **file integrity**—it proves the downloaded file is identical to the one originally uploaded.

**However, it doesn't prove the uploaded file was the correct one.** What if an attacker replaces the original certificate PDF with a forged one on the server *before* it's sent to IPFS? The IPFS hash would be valid for the *forged* file, and the system would be compromised.

## 3. The Solution: SHA-256 for Authenticity

CertChain solves this by adding a second layer of security: a **SHA-256 hash**.

| Hash Type | Purpose | What it Guarantees |
| :--- | :--- | :--- |
| **IPFS Hash (CID)** | **Location & Integrity** | The file you download from IPFS is bit-for-bit identical to the one that was uploaded. |
| **SHA-256 Hash** | **Authenticity Fingerprint**| The file content itself is exactly what the issuer originally approved, regardless of where it's stored. |

This two-hash system creates a powerful security model where a certificate's existence and its content are both cryptographically secured on an immutable ledger.

---

## 4. How It Works: The User Workflow

The application supports three distinct user roles, each with a specific function.

*   **🎓 Admin / Issuer:**
    *   The administrative body with the authority to issue and revoke certificates.
    *   **Issuance:** Fills out student details (Name, Course, a Unique Certificate ID). The system then generates a unique SHA-256 hash (simulated) and a transaction hash, creating an immutable record on the "blockchain" (`localStorage`).
    *   **Revocation:** Can revoke an existing certificate by providing its ID and a clear reason. This action is permanent.
    *   **Wallet View:** Has access to a "wallet" that lists all certificates ever issued, showing their status (Valid or Revoked).

*   **👨‍🎓 Student:**
    *   The recipient of a certificate.
    *   Can check the status of their certificate by entering its Unique ID.
    *   Sees a detailed view confirming their credentials, issue date, and validity status.

*   **🔍 Public Verifier:**
    *   A third party (e.g., an employer, university) who needs to verify the authenticity of a certificate.
    *   Enters the Certificate ID to instantly look up the record on the blockchain.
    *   Receives confirmation of the certificate's details and its current status (Valid or Revoked), including the reason for revocation if applicable.

---

## 5. How It's Different From Traditional Certificates

| Feature | Normal Certificate (Paper/PDF) | CertChain (Simulated Blockchain) |
| :--- | :--- | :--- |
| **Verification** | Slow & Manual. Requires contacting the issuer. | **Instant & Automated.** Anyone can verify it against the public ledger. |
| **Authenticity** | **Easily Forged.** Can be edited with Photoshop or faked entirely. | **Cryptographically Tamper-Proof.** Secured by an on-chain SHA-256 hash. Any change invalidates the certificate. |
| **Durability** | Can be lost, damaged, or destroyed. | **Permanent.** Exists forever on the decentralized network. |
| **Centralization**| Relies on a central authority that can be a single point of failure. | **Decentralized.** No single entity controls the records, enhancing trust and resilience. |
| **Transparency** | Opaque. Verification is a private process. | **Transparent.** The validity of any certificate can be publicly audited without compromising privacy. |

---

## 6. Internal Functionality: A Frontend Simulation

> **IMPORTANT:** This project is a **high-fidelity frontend simulation** designed to demonstrate the complete user experience and application logic of a blockchain DApp without the cost and complexity of a live smart contract deployment.

*   **The "Blockchain" is `localStorage`:** Instead of a real Ethereum smart contract, the entire state of the blockchain (all issued certificates) is stored in the browser's `localStorage`. This includes:
    1.  A map of `certificateId` to its corresponding `transactionHash`.
    2.  A map of `transactionHash` to the full `Certificate` data object.
    This mimics a key-value store on a blockchain, allowing for persistent data during a browser session.

*   **Hashing is Simulated:** The SHA-256 and transaction hashes are not generated from real cryptographic functions. They are created using `Math.random()` to produce strings that look like real hashes. This is sufficient to test the UI and the data flow.

*   **No Wallet Connection:** The application does not connect to MetaMask or any other crypto wallet. The role-switching dropdown menu simulates changing between different user accounts (Admin, Student, Verifier).

This simulation approach allows for rapid development and testing of the frontend, ensuring the user interface is intuitive and the application logic is sound before connecting it to a live, expensive-to-alter smart contract.

---

## 7. Technology Stack

This project is built with a modern, robust, and scalable tech stack, focusing on developer experience and performance.

*   **Framework:** **Next.js 15** (using the App Router)
    *   Provides server-side rendering, routing, and a powerful foundation for building React applications.
*   **Language:** **TypeScript**
    *   Ensures type safety, which reduces bugs and improves code quality and maintainability.
*   **UI Library:** **React.js 19**
    *   The core library for building the interactive user interface with components.
*   **UI Components:** **shadcn/ui**
    *   A collection of beautifully designed, accessible, and composable components that are copied into the project for full control.
*   **Styling:** **Tailwind CSS**
    *   A utility-first CSS framework for rapidly building custom designs without leaving the HTML.
*   **Icons:** **Lucide React**
    *   A clean, consistent, and highly readable icon set.
*   **Form Management:** **React Hook Form**
    *   Manages complex form state, validation, and submissions with high performance.
*   **Schema Validation:** **Zod**
    *   Used with React Hook Form to define validation schemas for all forms, ensuring data integrity before processing.
*   **State Management & "Blockchain" API:**
    *   **React Hooks (`useState`, `useEffect`):** Used for managing component-level state.
    *   **Browser `localStorage` API:** Acts as the simulated database/blockchain for this prototype, persisting certificate data across page reloads.

---

## 8. Getting Started

To run this project locally, follow these steps:

1.  **Install Dependencies:**
    *   Open your terminal in the project's root directory.
    *   Run the command:
        ```bash
        npm install
        ```

2.  **Run the Development Server:**
    *   After the installation is complete, run:
        ```bash
        npm run dev
        ```

3.  **View the Application:**
    *   Open your web browser and navigate to `http://localhost:9002`.
    *   The CertChain application should now be running.
