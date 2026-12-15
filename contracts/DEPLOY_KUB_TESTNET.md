# Deploying `KUBpritBountyArcade.sol` on KUB Testnet

## KUB Testnet Parameters

| Parameter | Value |
| --- | --- |
| Network Name | `KUB Testnet` |
| Chain ID | `25925` (`0x6545`) |
| RPC URL | `https://rpc-testnet.kubchain.io` |
| Currency Symbol | `tKUB` (18 decimals) |
| Block Explorer | `https://testnet.kubscan.com` |
| Faucet | `https://faucet.kubchain.com/` (5 tKUB / 24h per address) |

> **Critical KUB Chain Requirements (per KUB Docs):**
> 1. **EVM Version = `paris`**: KUB EVM predates Shanghai and rejects the `PUSH0` (`0x5f`) opcode emitted by `solc >= 0.8.20` by default. Always compile with **`paris`** EVM version!
> 2. **Legacy Transactions Only (`--legacy`)**: KUB does not support EIP-1559 fee estimation. Always pass `--legacy` (Foundry) or send legacy `gasPrice` transactions.
> 3. **Seed the Bounty Pool**: `startCase()` requires `address(this).balance >= 0.30 ether`. Send at least `1.0 tKUB` during deployment (constructor is `payable`) or call `fundPool()` afterwards.

---

## Option A: Deploy with Remix IDE (Fastest)

1. Claim free tKUB from https://faucet.kubchain.com/ for both your deployer wallet and `gameMaster` wallet.
2. Open https://remix.ethereum.org/ and paste `contracts/KUBpritBountyArcade.sol`.
3. Go to **Solidity Compiler**:
   - Compiler: `0.8.20` (or newer `0.8.x`)
   - Open **Advanced Configurations** → set **EVM Version** to **`paris`** (REQUIRED!).
   - Click **Compile KUBpritBountyArcade.sol**.
4. Go to **Deploy & Run Transactions**:
   - Environment: **Injected Provider - MetaMask** (ensure MetaMask is on **KUB Testnet**, Chain ID `25925`).
   - Value: `1` **Ether** (seeds `1.0 tKUB` into the bounty pool).
   - Constructor argument `_gameMaster`: paste your backend `gameMaster` wallet address.
   - Click **Deploy** and confirm in MetaMask.
5. Copy the deployed contract address into `.env.local` as `NEXT_PUBLIC_CONTRACT_ADDRESS`, and set `GAME_MASTER_PRIVATE_KEY` to your `gameMaster` private key.

---

## Option B: Deploy & Verify with Foundry

1. In `foundry.toml`, add:
   ```toml
   [profile.default]
   evm_version = "paris"
   ```
2. Deploy with `--legacy` and seed `1 ether` (`1.0 tKUB`) into the bounty pool:
   ```bash
   forge create ./contracts/KUBpritBountyArcade.sol:KUBpritBountyArcade \
     --rpc-url https://rpc-testnet.kubchain.io \
     --account deployer \
     --value 1ether \
     --constructor-args <GAME_MASTER_ADDRESS> \
     --broadcast \
     --legacy
   ```
3. Verify on KUB Scan Testnet (Blockscout verifier — rate limit 12 req/min per IP):
   ```bash
   forge verify-contract <DEPLOYED_CONTRACT_ADDRESS> \
     ./contracts/KUBpritBountyArcade.sol:KUBpritBountyArcade \
     --verifier blockscout \
     --verifier-url https://testnet.kubscan.com/api \
     --rpc-url https://rpc-testnet.kubchain.io \
     --constructor-args $(cast abi-encode "constructor(address)" <GAME_MASTER_ADDRESS>)
   ```
