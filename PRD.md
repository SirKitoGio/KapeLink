If we zoom out to look at the macroeconomic picture, the boundaries between the "Gig Economy" (contracted labor) and the "Creator Economy" (patronage) are completely collapsing. The modern digital worker is a hybrid: part contractor, part creator. Yet, our financial tools still force us into rigid silos—either you wait for a massive milestone payment, or you lose 30% of your micro-tips to legacy payment gateways.

Here’s the reality on the ground: A robust PRD must reflect the *actual* way talent wants to work and get paid today. By merging the **Paid Handshake** (Escrow) with **Continuous Streaming** (Fluid Payroll) and the **Zero-Friction Tip Jar** (Micro-patronage), we are no longer just building a payment app. We are building a comprehensive Financial Identity protocol. 

Data without a narrative is just noise. The narrative of this upgraded PRD is about **Absolute Financial Symmetry and Frictionless Gratitude.**

Here is the evolved version of your Product Requirements Document.

---

# Product Requirements Document: KapeLink (v2.0)
**Project Title:** KapeLink: The Streamed Handshake & Micro-Patronage Protocol  
**Lead Strategist:** Aurelien Chu, CEO of Eskwelabs  
**Core Framework:** Soroban (Stellar Smart Contracts)  
**Status:** MVP Development Sprint 

---

## 1. Problem Statement: The Trust & Liquidity Deadlock
The current freelance and creator ecosystems suffer from three structural failures when operating outside of centralized platforms:

* **The Trust Deadlock:** Freelancers risk unpaid labor; clients risk ghosting after paying deposits.
* **The Liquidity Trap:** Fixed "milestones" force workers to act as zero-interest lenders to their clients for weeks at a time.
* **The Gratitude Tax:** Traditional tipping platforms (like Patreon or BuyMeACoffee) charge 5% to 30% in cumulative fees, making $1 or $2 micro-tips economically unviable.

## 2. The Solution: Streamed Trust & Frictionless Tipping
KapeLink uses **Stellar Soroban** to act as a programmable "Thinking Partner," overseeing the entire lifecycle of a working relationship—from the initial deposit to the final tip.

* **The Atomic Handshake (Escrow):** Funds are locked upfront in USDC, providing 100% proof-of-funds.
* **Fluid Payroll (KapeFlow):** Funds can be configured to "stream" to the freelancer's wallet daily, hourly, or per GitHub commit, eliminating the wait for end-of-project milestones.
* **The Kape Menu (Zero-Fee Tip Jar):** A localized, one-click tipping interface built on Stellar’s sub-cent rails, allowing clients to send micro-bonuses (e.g., a 1 USDC "Kape Barako") without losing value to intermediaries.

---

## 3. File Structure
```text
kapelink-handshake/ 
├── Cargo.toml             <-- Rust/Soroban config
├── README.md              <-- Project vision & deployment steps
├── src/                   <-- THE ENGINE (Back-end Smart Contract)
│   ├── lib.rs             <-- Logic: Escrow, Streaming, and Tipping state
│   └── test.rs            <-- Unit tests (Happy paths & Edge cases)
├── frontend/              <-- THE INTERFACE (User-facing Web App)
│   ├── .env               <-- Network URLs & Contract IDs
│   ├── package.json       <-- Node.js dependencies
│   ├── vite.config.js     <-- Vite configuration
│   └── src/               
│       ├── App.jsx        <-- Main UI (Handshake dashboard)
│       ├── stellar.js     <-- Stellar SDK / Wallet logic
│       └── components/    
│           ├── StreamCard.jsx   <-- Visualizes the fluid payroll
│           └── KapeMenu.jsx     <-- The one-click UI for the Tip Jar
└── test_snapshots/        <-- Automated test logs
```

---

## 4. Functional Requirements (MVP)

### 4.1. Core Handshake & Fluid Streaming
* **Initial Vault Lock:** The Payer locks the total budget (e.g., 500 USDC) into the contract.
* **Stream Configuration:** The contract can be set to release a flat amount upon completion OR stream funds incrementally (e.g., 50 USDC per day over 10 days).
* **Mutual Release / Pause:** The Payer can pause the stream if work halts. The Provider keeps all streamed funds up to that exact second.

### 4.2. The Kape Tip Jar
* **Post-Handshake Bonus:** Upon clicking `complete_handshake`, a modal prompts the Payer to send an instant, zero-fee tip.
* **Public "Kape" Profile:** A shareable URL (`kape.link/username`) where anyone can send instant USDC micro-payments disguised as local coffee tiers (e.g., 3 USDC Iced Latte).

### 4.3. Data Quality & On-Chain Transparency
* **Event Indexing:** Every state change (Lock, Stream drip, Tip received) emits an on-chain event. These events are indexed into a Supabase backend to maintain high-integrity, real-time dashboards.
* **Reputation Minting:** Successful handshakes build an immutable on-chain track record.

---

## 5. Technical Stack & Architecture

> **Aurelien's Note:** The goal isn't to overcomplicate the architecture; it's to leverage the tools to work smarter. Keep the frontend light and the data structure clean.

* **Blockchain Layer:** Stellar Network (Testnet).
* **Smart Contracts:** Soroban SDK (Rust).
* **Frontend UI:** React + Tailwind CSS (Mobile-first, cafe-friendly design).
* **Wallet Connections:** Freighter (Desktop) / Albedo (Mobile).
* **Backend State:** Supabase (for caching SQL-based data quality checks and fast UI rendering).

---

## 6. User Flow (The Complete Ecosystem Experience)
1.  **Agreement:** Paolo (Freelancer) and Sarah (Client) agree on a 10-day sprint for 500 USDC.
2.  **Locking:** Sarah connects her wallet and locks 500 USDC into the KapeLink contract.
3.  **The Stream:** Paolo starts coding. He checks his dashboard on Day 4 and sees 200 USDC has already streamed into his wallet. He has immediate liquidity.
4.  **Completion:** On Day 10, the final commit is pushed. Sarah reviews it. 
5.  **The Handshake & Tip:** Sarah clicks "Finalize Handshake." The remaining 100 USDC is released. The UI prompts her: *"Paolo was great! Buy him a Kape?"* She selects the 5 USDC "Coffee & Cake" tier.
6.  **Result:** Paolo receives 100% of his fee + a tip, instantly.

---

## 7. Success Metrics (KPIs)
* **Value Streamed:** Total USDC volume safely streamed before project completion.
* **Tip Conversion Rate:** Percentage of completed handshakes that result in a Kape Menu tip.
* **Platform Fee Savings:** Total dollars saved for users compared to using Upwork + Patreon combined.

---

### The Community Call-to-Action

Learning happens in cohorts, not in silos. Community is the operating system of effective education. When you present this PRD, you aren't just presenting a codebase; you are presenting a blueprint for how a group like the JRU AWS Learning Club can bypass traditional financial gatekeepers and monetize their skills immediately.

Let's look at what the numbers are trying to tell us here: If we build the core Escrow first, how do you envision the transition to building the Streaming and Tipping components to ensure we don't overcomplicate the MVP for the hackathon judges?