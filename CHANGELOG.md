# Changelog — KUBprit! (คับ-ปริต! จับโป๊ะก๊วนออฟฟิศ)

All notable changes to **KUBprit!** are documented in this file.

---

## [1.8.1] - 2026-12-15 — 6-Condition Telemetry Breakdown (Chain × Token + Practice/On-Chain)
### Added
- **6-Condition Play Matrix (`byCondition`)** in `src/lib/sessionStore.ts` tracking `kub-testnet:KUB`, `kub-testnet:USDT`, `kub-mainnet:KUB`, `kub-mainnet:USDT`, `solana-devnet:USDT`, and `solana-mainnet:USDT` individually with separate `practiceGames` vs `onChainGames`, `totalGames`, `wins/settledGames`, and On-Chain vs Practice entry/reward amounts (with automatic migration for existing Blob stats).
- **Upgraded Homepage Live Telemetry Table** (`src/app/page.tsx`) showing all 6 Chain × Token rows, live per-condition On-Chain Pool balances, and a **Grand Total** footer row (`รวมทั้งหมด (6 เงื่อนไข)`).

---

## [1.8.0] - 2026-12-15 — Live `gpt-6-luna` Compatibility Fix & Vercel Blob Persistence
### Fixed
- **OpenAI `gpt-6-luna` API Compatibility** (`src/app/api/case/start/route.ts`, `src/app/api/case/ask/route.ts`, `src/app/api/case/accuse/route.ts`): removed unsupported custom `temperature` values (`gpt-6-luna` requires default temperature `1`) which previously caused HTTP 400 fallback to static cases; increased API timeouts to `18s` (start/ask) and `12s` (accuse).
- **Endless Unique AI Cases**: added 16 randomized Thai Tech Office case themes, cryptographic nonce seeds, and browser `sessionStorage` `avoidTitles` tracking in `/play` + `pickFallbackCase` so consecutive rounds never repeat.

### Added
- **Vercel Blob Private Store Persistence** (`src/lib/blobStore.ts`, `src/lib/sessionStore.ts`, `src/app/api/health/route.ts`): added `@vercel/blob` private JSON storage (`kubprit/v1/stats.json` & `kubprit/v1/used-tx.json` with `useCache: false`) as a zero-config persistent backend on Vercel Serverless (`sin1`) so Homepage telemetry, play counts, currency ledgers, and recent settled cases persist across all serverless instances and regions.

---

## [1.7.0] - 2026-12-15 — Interactive HTML Pitch Deck (`/slides`)
### Added
- **Interactive 9-Slide HTML Pitch Deck (`/slides`)** (`src/app/slides/page.tsx`) tailored for *AI ARCADE ON KUB CHAIN POWERED BY TENCENT CLOUD (15 Dec 2026)* with keyboard navigation (`←`/`→`/`Space`/`1-9`), Fullscreen (`F`), Speaker Notes (`N`), Slide Overview Grid (`G`), live 12-action SVG sandbox on Slide 4, and live KUB Mainnet/Testnet pool stats on Slide 6 & 7.
- Added **`Pitch Slides`** navigation buttons in the Homepage (`/`) Navbar and Hero section (`src/app/page.tsx`).

---

## [1.6.0] - 2026-12-15 — Vercel Serverless Readiness
### Added
- **Upstash Redis / Vercel KV REST Adapter** (`src/lib/redis.ts`): zero-dependency REST persistence supporting both `UPSTASH_REDIS_REST_*` and `KV_REST_API_*` environment variables for global session state, anti-replay `usedTxHashes`, and persistent Homepage telemetry across Vercel Serverless instances.
- **AES-256-GCM Encrypted Stateless Session Token Fallback** (`src/lib/sessionStore.ts`): seals active server sessions into an opaque encrypted `sessionToken` (keeping `culpritId` unreadable on the client) so active interrogations survive Vercel cold starts even before Redis is provisioned.
- **`vercel.json`**: sets `maxDuration: 60` seconds for `/api/case/start`, `/api/case/ask`, `/api/case/accuse`, and `/api/faucet/solana-usdt` to reliably cover on-chain KUB & Solana transaction confirmations.
- Updated `GET /api/health` to report live storage mode (`upstash-redis` vs `memory+stateless-fallback`), updated `.env.example`, and added Vercel deployment instructions to `README.md`.

---

## [1.5.0] - 2026-12-15 — Live KUB Mainnet & KUB Testnet Deployments + Testnet Faucets
### Added
- **KUB Mainnet (`Chain ID 96`) Live Deployment** via `scripts/deploy-kub-mainnet.mjs`:
  - Deployed `KUBpritBountyArcade` at `0x2e4f943640288ce9ad3e886f91bbb247bd721a95` (compiled with `evmVersion: "paris"`, zero `PUSH0` opcodes, legacy gas), seeded with `0.60 KUB` native pool and wired to official **Bitkub-Peg USDT (`KUSDT`, 18 decimals)** `0x7d984C24d2499D840eB3b7016077164e15E5faA6` (`0.10 KUSDT` entry).
- **KUB Testnet (`Chain ID 25925`) Live Deployment** via `scripts/setup-kub-testnet.mjs`:
  - Deployed `KUBpritBountyArcade` (`0x2d224ad808ea809dc25f5980c7c3339595977401`) and `MockUSDT` (`0x2e4f943640288ce9ad3e886f91bbb247bd721a95`, 6 decimals with public `faucet()`), seeded with `0.90 tKUB` + `50.00 USDT`.
- **Solana Devnet Setup Script & In-App Testnet Faucets**:
  - Added `scripts/setup-solana-devnet.mjs` and `POST /api/faucet/solana-usdt` (`20 Test SPL USDT`).
  - Added 1-click **`🚰 เสก 100 Test USDT`** (KUB Testnet) and **`🚰 เสก 20 Test USDT`** (Solana Devnet) buttons in `/play`.
- Updated `PRD.md`, `PRD__KUBprit.docx` (v2.0), and `README.md`.

---

## [1.4.0] - 2026-12-15 — Homepage (`/`) & Live Telemetry Dashboard
### Added
- **Dedicated Homepage (`/`)** (`src/app/page.tsx`) showcasing Hero + live 3 SVG suspects, **Live Telemetry & Financial Dashboard** (`จำนวนครั้งการเล่น`, `เงินสะสม/กองกลาง`, `ยอดรับเข้า`, `ยอดจ่ายรางวัล`, currency breakdown, recent settled cases feed), Game Concept & Dual-Layer AI Bluffing, 4-Step How-to-Play + Bounty Table, 4 Supported Chains, KUB Chain Smart Contract Architecture diagram, and FAQ.
- **`GET /api/stats`** (`src/app/api/stats/route.ts`) aggregating live play counts, currency ledgers, recent activity, and cached on-chain pool balances across KUB Testnet/Mainnet & Solana Devnet/Mainnet (using Next.js 16 `await connection()`).
- Moved the interactive Game Cabinet cleanly to **`/play`** (`src/app/play/page.tsx`) with navigation links between `/` and `/play`.

---

## [1.3.0] - 2026-12-15 — Multi-Chain & Multi-Token Support (KUB + USDT & Solana SPL USDT)
### Added
- Upgraded `contracts/KUBpritBountyArcade.sol` to support **both Native KUB/tKUB and ERC-20/KAP-20 USDT** (`startCaseWithUSDT()`, `fundUsdtPool()`, `getUsdtPoolBalance()`, `setUsdtConfig()`, automatic `3.0x/2.5x/2.0x/1.5x` payouts in `settleCase()`).
- Added `contracts/MockUSDT.sol` and unified chain registry `src/lib/chains.ts` covering **KUB Testnet (`25925`)**, **KUB Mainnet (`96`)**, **Solana Devnet**, and **Solana Mainnet**.
- Added **`src/lib/solana.ts`** (`@solana/web3.js` + `@solana/spl-token`) supporting Phantom / Solflare / Backpack wallets, SPL USDT entry transfer verification (`verifySolanaEntryTx`), and automated SPL USDT reward settlement (`settleSolanaCaseOnChain`) with **Solscan** links.
- Enforced **Solana = USDT (SPL) only** in both UI selector and backend `POST /api/case/start` validation.

---

## [1.2.0] - 2026-12-15 — Wallet Connection & KUB RPC Resilience
### Fixed
- Resolved KUB Testnet primary RPC (`rpc-testnet.kubchain.io`) `502 Bad Gateway` failures by adding automatic healthy-RPC probing and `viem` `fallback()` transport with `https://rpc-testnet.bitkubchain.io`.
- Added **EIP-6963** + `window.ethereum.providers` multi-wallet discovery, nested `4902` chain-add handling, direct `eth_getBalance` reads via wallet provider, human-readable MetaMask JSON-RPC error parsing, and `accountsChanged` / `chainChanged` listeners.

---

## [1.1.0] - 2026-12-15 — Locked `100dvh` Two-Frame Layout, 90s Timer & Text-First Mode
### Changed
- Extended interrogation timer from `60s` → **`90s`** across gameplay, intro, timeout handling, and AI prompts.
- Locked `/play` gameplay strictly to **`100dvh` (`overflow-hidden`)** with a **Desktop Two-Frame Split** (independently scrollable Left Frame for Case Dossier + Testimony Log; fixed non-scrolling Right Frame for Interrogation Stage & Controls) and 3-column desktop Quick Ask chips (`0px` overflow at `1280×720`, `1440×900`, and `375×812`).
- Switched TTS default to fast **text-first display + manual typing** (`ENABLE_OPENAI_TTS=false`, ElevenLabs skipped) while preserving OpenAI `gpt-6-luna` live status badges (`GET /api/health`).

---

## [1.0.0] - 2026-12-15 — Initial KUBprit! Full-Stack Arcade Release
### Added
- Next.js 16 App Router + TypeScript + Tailwind CSS v4 full-stack application with self-hosted Thai fonts (`@fontsource/kanit`, `@fontsource/mali`) and Cute Pop Neo-Brutalism design system.
- 3 custom inline animated SVG suspects (`SuspectPeteSVG`, `SuspectJateSVG`, `SuspectBotSVG`) with 7 `<g>` layers, `ActionFXOverlaySVG`, **12 distinct bluffing actions**, `ActionShowcaseDrawer`, and procedural Web Audio API sound effects (`soundEffects.ts`).
- OpenAI `gpt-6-luna` structured JSON backend (`/api/case/start`, `/api/case/ask`, `/api/case/accuse`) with Dual-Layer Bluffing Engine, server-only Anti-Cheat session store, and 8 curated Thai fallback cases (`fallbackCases.ts`).
- Initial `contracts/KUBpritBountyArcade.sol` compiled for KUB EVM (`paris` EVM, zero `PUSH0`, legacy gas transactions).
