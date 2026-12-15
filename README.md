# KUBprit! (คับ-ปริต! จับโป๊ะก๊วนออฟฟิศ)

**Cute Comedic Speed-Interrogation Multi-Chain AI Arcade** — built for **AI ARCADE ON KUB CHAIN POWERED BY TENCENT CLOUD**.

Interrogate **3 custom inline animated SVG office suspects** (**น้องพีท**, **พี่เจต**, **ป้าบอท V.2**) who can't keep a straight face and deploy **12 distinct bluffing animations** across a **90-second** interrogation (max 4 questions). Powered by **OpenAI (`gpt-6-luna`)** structured JSON output, with on-chain bounty payouts across **KUB Chain (Testnet & Mainnet: KUB/tKUB + USDT)** and **Solana (Devnet & Mainnet: SPL USDT)**.

---

## Key Features

- **Dedicated Homepage (`/`) & Live Telemetry Dashboard (`GET /api/stats`):**
  - Explains game concept, Dual-Layer AI Bluffing Engine, how-to-play guide, supported networks, and KUB Chain Smart Contract architecture.
  - Tracks live total games played, win rate, entry fees collected, rewards paid out, per-currency ledger (`tKUB`, `KUB`, `USDT`), live on-chain bounty pool balances, and recent settled cases.
- **Locked `100dvh` Two-Frame Game Cabinet (`/play`):**
  - **Desktop (`>= 1024px`):** Left Frame holds an independently scrollable **Case Dossier + 2 Clues + Testimony Log**; Right Frame is a fixed, non-scrolling **Interrogation Arena** (speech bubble, 3 auto-scaling SVG suspects, 3-column Quick Ask chips, text/mic input, red 2-tap Accuse button).
  - **Mobile (`< 1024px`, tested at `375×812`):** `100dvh` thumb-zone layout with collapsible Clue & Log banner and all 3 suspects visible side-by-side simultaneously.
- **3 Inline Animated SVG Suspects × 12 Distinct Bluffing Actions:**
  - `SWEAT_WATERFALL`, `SHIFTY_EYES`, `FAKE_WHISTLE`, `HIDE_BEHIND_BACK`, `CHUG_DRINK_SHAKE`, `POINT_BLAME`, `FAKE_SLEEP_PEEK`, `OVERACT_SHOCK`, `SMUG_TEASE`, `SYSTEM_GLITCH`, `PUPPY_PLEAD`, `PANIC_TABLE_SLAM`.
  - **Layer 1 (Ambient Fidget Loop):** Idle suspects randomly bluff every `3.5–5.0s` with manga mini thought bubbles.
  - **Layer 2 (AI Bystander Cross-Reaction):** Asking one suspect triggers both their `action` and a `bystanderReaction` on a neighbor suspect.
  - Includes **`ActionShowcaseDrawer`** on both `/` and `/play` so judges can demo all 12 actions + lip-sync + Web Audio SFX on demand.
- **Fair 90-Second Timer & Anti-Cheat Session:**
  - Countdown automatically pauses while awaiting OpenAI (`gpt-6-luna`) responses or wallet transactions.
  - `culpritId` and case secrets stay strictly in server memory (`src/lib/sessionStore.ts`) until accusation or timeout.
  - Automatic 8-case Thai fallback library (`src/lib/fallbackCases.ts`) when no API key is set or latency exceeds 4.5s.
- **Text-First Testing & Optional TTS:**
  - Currently defaults to fast **text-first display + manual typing** (ElevenLabs skipped, `ENABLE_OPENAI_TTS=false`), with SVG lip-sync animation and Web Audio SFX. Set `ENABLE_OPENAI_TTS=true` anytime to enable OpenAI TTS (`echo`, `onyx`, `nova`).

---

## Supported Chains, Tokens & Wallets

| Network (`chainKey`) | Environment | Allowed Tokens | Wallet | Smart Contract / Pool | Block Explorer |
| --- | --- | --- | --- | --- | --- |
| **KUB Testnet** (`kub-testnet`, ID `25925`) | Testnet | **`tKUB`** or **`USDT`** | MetaMask / EVM (EIP-6963) | `KUBpritBountyArcade.sol` | https://testnet.kubscan.com |
| **KUB Mainnet** (`kub-mainnet`, ID `96`) | Mainnet | **`KUB`** or **`USDT`** | MetaMask / EVM (EIP-6963) | `KUBpritBountyArcade.sol` | https://kubscan.com |
| **Solana Devnet** (`solana-devnet`) | Testnet | **`USDT` (SPL) only** | Phantom / Solflare / Backpack | SPL Token + Treasury | https://solscan.io/?cluster=devnet |
| **Solana Mainnet** (`solana-mainnet`) | Mainnet | **`USDT` (SPL) only** | Phantom / Solflare / Backpack | SPL Token + Treasury | https://solscan.io |

> **KUB Chain EVM Notes:** Both KUB Testnet and KUB Mainnet compile with **`evm_version = "paris"`** (avoiding `PUSH0` opcode `0x5f`), send **legacy gas transactions** (`type: "legacy"`, no EIP-1559), and use automatic RPC fallback (`https://rpc-testnet.bitkubchain.io` + `https://rpc-testnet.kubchain.io` on Testnet; `https://rpc.kubchain.io` + `https://rpc.bitkubchain.io` on Mainnet).

---

## Live Deployed Smart Contracts (KUB Mainnet & KUB Testnet)

| Network | Contract | Address | Explorer |
| --- | --- | --- | --- |
| **KUB Mainnet (`96`)** | **`KUBpritBountyArcade`** | `0x2e4f943640288ce9ad3e886f91bbb247bd721a95` | [View on KUB Scan](https://kubscan.com/address/0x2e4f943640288ce9ad3e886f91bbb247bd721a95) |
| **KUB Mainnet (`96`)** | **Official `KUSDT` (18 dec)** | `0x7d984C24d2499D840eB3b7016077164e15E5faA6` | [View on KUB Scan](https://kubscan.com/address/0x7d984C24d2499D840eB3b7016077164e15E5faA6) |
| **KUB Testnet (`25925`)** | **`KUBpritBountyArcade`** | `0x2d224ad808ea809dc25f5980c7c3339595977401` | [View on KUB Scan Testnet](https://testnet.kubscan.com/address/0x2d224ad808ea809dc25f5980c7c3339595977401) |
| **KUB Testnet (`25925`)** | **`MockUSDT` (6 dec)** | `0x2e4f943640288ce9ad3e886f91bbb247bd721a95` | [View on KUB Scan Testnet](https://testnet.kubscan.com/address/0x2e4f943640288ce9ad3e886f91bbb247bd721a95) |

---

## Bounty Economy (Entry Fee: `0.10` in `tKUB` / `KUB` / `USDT`)

| Questions Used | Payout | Net Profit | Thai Detective Title |
| --- | --- | --- | --- |
| 0–1 Q | `0.30` (3.0x) | `+0.20` | โคนันกลับชาติมาเกิด |
| 2 Q | `0.25` (2.5x) | `+0.15` | หัวหน้าแผนกตาทิพย์ |
| 3 Q | `0.20` (2.0x) | `+0.10` | นักสืบสายชัวร์ |
| 4 Q | `0.15` (1.5x) | `+0.05` | มือปราบเพลย์เซฟ |
| Wrong / Timeout (90s) | `0.00` | `-0.10` (to pool) | เหยื่อการละครแก๊งออฟฟิศ |

---

## Quickstart

```bash
cd kubprit-arcade
npm install
cp .env.example .env
```

Edit `.env` (or `.env.local`) and configure at least `OPENAI_API_KEY` (keep `OPENAI_MODEL=gpt-6-luna`):

```env
OPENAI_API_KEY=sk-proj-...
OPENAI_MODEL=gpt-6-luna
# OPENAI_BASE_URL=https://api.openai.com/v1
ENABLE_OPENAI_TTS=false
```

Run locally:

```bash
npm run dev
```

- **Homepage & Live Telemetry:** http://localhost:3000
- **Game Cabinet:** http://localhost:3000/play
- **Health & Config Check:** http://localhost:3000/api/health
- **Live Stats & On-Chain Pools:** http://localhost:3000/api/stats

---

## One-Command Testnet Setup Scripts

### 1. Deploy & Fund KUB Testnet (`MockUSDT` + `KUBpritBountyArcade`)
Ensure `GAME_MASTER_PRIVATE_KEY` in `.env` holds at least `1.2 tKUB` (free from https://faucet.kubchain.com/), then run:

```bash
node scripts/setup-kub-testnet.mjs
```

In `/play`, select **KUB Testnet → USDT** and click **`🚰 เสก 100 Test USDT`** to mint free test USDT directly into MetaMask via `MockUSDT.faucet()`.

### 2. Setup Solana Devnet (`SPL Test USDT` + Treasury)
```bash
node scripts/setup-solana-devnet.mjs
```
If Solana Devnet RPC airdrop is closed, claim `1 SOL` at https://faucet.solana.com/ for the printed Treasury Public Key and re-run the command. In `/play`, select **Solana Devnet → USDT**, connect Phantom (in Devnet mode), and click **`🚰 เสก 20 Test USDT`** (or run `node scripts/setup-solana-devnet.mjs --mint-to <PHANTOM_PUBKEY>`).

For Mainnet or Remix/Foundry manual deployment instructions, see [contracts/DEPLOY_MULTICHAIN.md](./contracts/DEPLOY_MULTICHAIN.md).

---

## API Reference

| Method & Route | Purpose |
| --- | --- |
| `POST /api/case/start` | Validates chain+token (`Solana = USDT only`), verifies on-chain entry tx (if not Practice Mode), selects `culpritId` server-side, generates case via `gpt-6-luna` (4.5s timeout → fallback), returns sanitized case payload |
| `POST /api/case/ask` | Enforces max 4 questions, queries `gpt-6-luna` (`json_object`), returns `{ replyText, panicLevel, action, bystanderReaction, questionsUsed, currentRewardTier }` |
| `POST /api/case/accuse` | Evaluates culprit/timeout, computes exact bounty tier, triggers on-chain payout (`settleCase` on KUB / SPL USDT transfer on Solana), returns confession/taunt + explorer link |
| `POST /api/tts` | Returns `{ fallback: true, textOnly: true }` by default (text-first mode) or `audio/mpeg` via OpenAI TTS when `ENABLE_OPENAI_TTS=true` |
| `GET /api/stats` | Returns live play counts, win rate, entry fees collected, rewards paid, per-currency ledger, recent cases, and cached on-chain pool balances |
| `GET /api/health` | Returns OpenAI `gpt-6-luna` connection status and configuration status for all 4 networks |
| `POST /api/faucet/solana-usdt` | Devnet-only test faucet minting `20 Test SPL USDT` to a connected Phantom/Solflare wallet |

---

## Project Structure

```text
kubprit-arcade/
├── contracts/
│   ├── KUBpritBountyArcade.sol        # Native KUB/tKUB + ERC-20/KAP-20 USDT contract (Paris EVM)
│   ├── MockUSDT.sol                   # 6-decimal test USDT with public faucet()
│   └── DEPLOY_MULTICHAIN.md           # KUB Testnet/Mainnet & Solana deployment guide
├── scripts/
│   ├── setup-kub-testnet.mjs          # One-command KUB Testnet compile, deploy & pool seed
│   └── setup-solana-devnet.mjs        # One-command Solana Devnet SPL Test USDT mint & fund
├── src/
│   ├── app/
│   │   ├── page.tsx                   # Homepage (/) + Live Telemetry & Smart Contract explainer
│   │   ├── play/page.tsx              # Interactive Game Cabinet (/play) — 100dvh 2-frame, 90s
│   │   ├── layout.tsx                 # Self-hosted Thai fonts (Kanit + Mali)
│   │   ├── globals.css                # Neo-Brutalism styles + 12-action CSS keyframes
│   │   └── api/
│   │       ├── case/start/route.ts
│   │       ├── case/ask/route.ts
│   │       ├── case/accuse/route.ts
│   │       ├── stats/route.ts
│   │       ├── health/route.ts
│   │       ├── tts/route.ts
│   │       └── faucet/solana-usdt/route.ts
│   ├── components/
│   │   ├── characters/
│   │   │   ├── characterActions.ts    # 12 CharacterActions, profiles & ambient bluff picker
│   │   │   ├── ActionFXOverlaySVG.tsx # Manga FX layer for all 12 actions
│   │   │   ├── SuspectPeteSVG.tsx     # Inline SVG: Pete (12 actions + lip-sync)
│   │   │   ├── SuspectJateSVG.tsx     # Inline SVG: Jate (12 actions + lip-sync)
│   │   │   └── SuspectBotSVG.tsx      # Inline SVG: Auntie Bot V.2 (12 actions + lip-sync)
│   │   ├── ActionShowcaseDrawer.tsx   # Interactive 12-action showcase modal
│   │   ├── HeaderBountyBar.tsx        # Fair 90s timer + chain/token badge + bounty ladder
│   │   ├── CaseFileCard.tsx           # Scrollable Left Frame dossier & testimony log / mobile drawer
│   │   ├── InterrogationControl.tsx   # Thai STT mic + text input + 3-col Quick Chips + Accuse
│   │   └── ResultModal.tsx            # Reveal modal + payout stats + KUB Scan / Solscan link
│   └── lib/
│       ├── chains.ts                  # Unified 4-chain & token rules registry
│       ├── kubchain.ts                # Multi-network EVM (KUB Testnet/Mainnet + KUB/USDT, legacy tx)
│       ├── solana.ts                  # Solana Devnet/Mainnet SPL USDT wallet, verify & payout
│       ├── openai.ts                  # OpenAI SDK client (strict default: "gpt-6-luna")
│       ├── sessionStore.ts            # Server-only anti-cheat sessions & live telemetry stats
│       ├── fallbackCases.ts           # 8 comedic Thai office fallback cases (all 12 actions)
│       └── soundEffects.ts            # Web Audio API arcade SFX synthesizer
└── .env.example
```

---

## Deploy to Vercel

1. Import `https://github.com/0xta/KuvPrit` into [Vercel](https://vercel.com/).
2. Add environment variables from `.env.example` under **Project Settings → Environment Variables** (`OPENAI_API_KEY`, `OPENAI_MODEL=gpt-6-luna`, `NEXT_PUBLIC_KUB_*`, `GAME_MASTER_PRIVATE_KEY`, `SOLANA_*`).
3. **(Recommended for Global Stats & Anti-Replay across Serverless Instances):** Add **Upstash Redis** from the Vercel Marketplace (sets `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` or `KV_REST_API_URL` & `KV_REST_API_TOKEN`). Even without Redis, active game sessions automatically survive cold starts via **AES-256-GCM encrypted stateless session tokens**, and `vercel.json` sets `maxDuration: 60` for on-chain KUB/Solana settlements.

---

## Verification Commands

```bash
npm run lint
npx tsc --noEmit
npm run build
```
