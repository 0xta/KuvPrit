# Multi-Chain Deployment Guide (KUB Testnet, KUB Mainnet & Solana)

## 1. KUB Chain (Testnet `25925` & Mainnet `96`) — KUB + USDT

> **Critical KUB EVM Rules (per KUB Docs):**
> 1. Always compile Solidity with **`evm_version = "paris"`** (KUB EVM rejects the Shanghai `PUSH0` opcode `0x5f`).
> 2. Always deploy and interact using **legacy gas transactions** (`--legacy` / `gasPrice`, no EIP-1559).

### Step A (Optional for Testnet): Deploy `contracts/MockUSDT.sol`
1. Open Remix IDE (`https://remix.ethereum.org`), compile `contracts/MockUSDT.sol` with **Solidity `0.8.20`+ and EVM Version = `paris`**.
2. Deploy on **KUB Testnet** (Chain ID `25925`). Call `faucet()` anytime to mint `100 USDT` (6 decimals).
3. Copy the deployed address into `NEXT_PUBLIC_KUB_TESTNET_USDT_ADDRESS`.

### Step B: Deploy `contracts/KUBpritBountyArcade.sol`
Constructor arguments:
- `_gameMaster`: Backend EVM wallet address (matching `GAME_MASTER_PRIVATE_KEY`)
- `_usdtToken`: USDT ERC-20/KAP-20 address (`0x0000000000000000000000000000000000000000` if native KUB only)
- `_usdtEntryFee`: Entry fee in smallest USDT units:
  - For **6-decimal USDT** (`MockUSDT`): `100000` (`0.10 USDT`)
  - For **18-decimal KUSDT**: `100000000000000000` (`0.10 USDT`)

Send at least `1.0 KUB/tKUB` in `msg.value` during deployment to fund the native pool, then approve and call `fundUsdtPool()` with at least `1.0 USDT` to fund the USDT bounty pool.

#### Foundry Example (KUB Testnet)
```bash
forge create ./contracts/KUBpritBountyArcade.sol:KUBpritBountyArcade \
  --rpc-url https://rpc-testnet.bitkubchain.io \
  --account deployer \
  --value 1ether \
  --constructor-args <GAME_MASTER_ADDR> <USDT_ADDR> 100000 \
  --broadcast \
  --legacy
```

---

## 2. Solana (Devnet & Mainnet-Beta) — SPL USDT Only

Solana uses direct SPL Token transfers (`transferChecked`) to a Treasury wallet verified on-chain by the backend, with automatic SPL USDT reward settlement from the Treasury/GameMaster keypair:

1. Create a dedicated Solana GameMaster/Treasury keypair (`solana-keygen new -o treasury.json`).
2. Fund it with a small amount of SOL (for tx fees + ATA rent) and at least `2.0 USDT` (SPL) for bounty payouts.
3. Set in `.env.local`:
   - `NEXT_PUBLIC_SOLANA_DEVNET_TREASURY_ADDRESS` / `NEXT_PUBLIC_SOLANA_MAINNET_TREASURY_ADDRESS` = Treasury Public Key
   - `NEXT_PUBLIC_SOLANA_DEVNET_USDT_MINT` = your Devnet SPL USDT Mint (Mainnet defaults automatically to official Tether SPL USDT `Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB`)
   - `SOLANA_GAME_MASTER_SECRET_KEY` = JSON byte array from `treasury.json` (e.g. `[12,34,...]`, server-only!)
