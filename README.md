# KapeLink: The Paid Handshake

A decentralized escrow platform built on **Stellar Soroban** to eliminate the "Trust Tax" for global freelancers.

## 🚀 Quick Start

### 1. Frontend (Interface)
```bash
cd kapelink-handshake/frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173)

### 2. Smart Contract (Engine)
```bash
cd kapelink-handshake
# Run tests
cargo test
# Build Wasm
cargo build --target wasm32-unknown-unknown --release
```

## 🛠 Tech Stack
- **Contract:** Soroban SDK (Rust)
- **Frontend:** React + Vite + Lucide Icons
- **Styling:** Apple-inspired Glassmorphism (Vanilla CSS)
- **Wallet:** Freighter API

## 🔒 Core Logic
1. **Lock:** Payer locks USDC in the contract.
2. **Handshake:** Payer triggers release once work is received.
3. **Refund:** Time-locked refund (default 14 days) if work isn't delivered.
