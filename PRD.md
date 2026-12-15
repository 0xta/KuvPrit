# Product Requirements Document (PRD v2.0): KUBprit! (คับ-ปริต! จับโป๊ะก๊วนออฟฟิศ)

> **เวอร์ชันเอกสาร:** v2.0 (อัปเดตล่าสุด 15 ธันวาคม 2026 — สอดคล้องกับโค้ดที่พัฒนาและ Deploy จริงครบทุกส่วน)

---

## 1. ภาพรวมโปรเจกต์ (Project Overview)
- **ชื่อโปรเจกต์:** KUBprit! (คับ-ปริต! จับโป๊ะก๊วนออฟฟิศ)
- **แนวเกม (Genre):** Cute Comedic Speed-Interrogation Multi-Chain AI Arcade (เกมตู้สืบสวนคดีป่วนออฟฟิศความเร็วสูงแนวตลกน่ารัก)
- **บริบทการแข่งขัน:** งาน Hackathon *AI ARCADE ON KUB CHAIN POWERED BY TENCENT CLOUD*
- **แพลตฟอร์มเป้าหมาย:** Responsive Web Application รองรับทั้ง Desktop (หน้าจอ `100dvh` 2-Frame ไม่ล้นจอ) และ Mobile (`375px` แนวตั้ง Touch-friendly)
- **คอนเซปต์หลัก (Core Pitch):** ผู้เล่นรับบทหัวหน้าแผนกสาย Tech ที่จ่ายค่าเปิดสำนวนคดี **`0.10`** (`tKUB`, `KUB`, หรือ `USDT`) เพื่อซักฟอกผู้ต้องสงสัยตัวการ์ตูน SVG สุดน่ารัก 3 คาแรกเตอร์ที่เก็บทรงไม่อยู่ ขี้ลน แกล้งเนียน และสับขาหลอกด้วย **12 ท่าทาง** ภายในเวลา **90 วินาที** และโควตาสูงสุด **4 คำถาม** ยิ่งไม่หลงกลและชี้ตัวคนร้ายถูกโดยใช้คำถามน้อยที่สุด ยิ่งได้รับเงินรางวัลนำจับคืนสูงสุด **3 เท่า (`0.30`)** อัตโนมัติ

### สรุปการอัปเดตสำคัญจาก PRD v1.0 → v2.0
1. **เวลาไต่สวน:** ขยายจาก `60 วินาที` → **`90 วินาที`** (พร้อม Fair Timer หยุดเวลาอัตโนมัติระหว่างรอ AI / ธุรกรรม)
2. **โครงสร้างหน้าเว็บ 2 เส้นทาง:**
   - **`/` (Homepage & Live Telemetry):** หน้าแนะนำแนวคิดเกม, แสดงสถิติจำนวนครั้งการเล่นจริง, เงินสะสมในกองกลาง (On-Chain Pool & System Reserve), ยอดรับเข้า/จ่ายรางวัล (`GET /api/stats`), วิธีเล่น, เชนที่รองรับ และแผนภาพการทำงานของ KUB Smart Contract
   - **`/play` (Interactive Game Cabinet):** หน้าตู้เกมที่ล็อกความสูง **`100dvh` ไม่ล้นจอ** แบ่งเป็น **2 Frame บน Desktop** (ซ้าย: แฟ้มคดี + บันทึกคำให้การเลื่อน Scroll ได้อิสระ | ขวา: หน้าจอไต่สวน + ตัวละคร 3 ตัว + ปุ่มควบคุมคงที่ไม่ต้อง Scroll)
3. **Multi-Chain & Multi-Token:**
   - **KUB Testnet (`25925`) & KUB Mainnet (`96`):** เล่นได้ทั้ง **KUB/tKUB** และ **USDT (ERC-20/KAP-20)** ผ่าน Smart Contract เดียว (`KUBpritBountyArcade.sol` อัปเกรด + `MockUSDT.sol`), คอมไพล์ `evm_version = "paris"` (ไร้ `PUSH0`), ใช้ **Legacy Gas** พร้อม Auto-RPC Fallback (`rpc-testnet.bitkubchain.io`)
   - **Solana Devnet & Solana Mainnet:** เล่นด้วย **USDT (SPL Token) เท่านั้น** ผ่าน Phantom / Solflare / Backpack พร้อมตรวจธุรกรรมและโอนรางวัลอัตโนมัติผ่าน Treasury + ลิงก์ **Solscan**
4. **โหมดเสียง & การทดสอบ:** เริ่มต้นเป็น **Text-First & Manual Typing Mode** (ข้าม ElevenLabs ไว้ก่อน, `ENABLE_OPENAI_TTS=false`) เพื่อให้ทดสอบเชื่อมต่อ OpenAI `gpt-6-luna` และอ่านคำให้การได้ไวที่สุด (สามารถเปิด OpenAI TTS ได้ทันทีด้วย `ENABLE_OPENAI_TTS=true`)
5. **สคริปต์เตรียม Testnet อัตโนมัติ & Testnet Faucet ในตัว:** เพิ่ม `scripts/setup-kub-testnet.mjs`, `scripts/setup-solana-devnet.mjs`, `/api/faucet/solana-usdt`, และปุ่มเสก Test USDT 1 คลิกในหน้า `/play`

---

## 2. สถาปัตยกรรมและเทคโนโลยีที่ใช้ (Tech Stack & AI Integration)

| ส่วนประกอบ | เทคโนโลยีที่ใช้จริง | บทบาทในโปรเจกต์ |
| --- | --- | --- |
| **Frontend & UI** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, `@fontsource/kanit` + `@fontsource/mali` | หน้า Homepage (`/`), หน้าตู้เกม `/play` ล็อก `100dvh` 2-Frame, ฟอนต์ไทย Self-hosted |
| **Character SVG & Bluff Engine** | Custom Inline React SVG (`viewBox="0 0 220 240"`) + CSS Keyframes (12 Distinct Actions) + Web Audio API | วาดตัวละคร Chibi 3 ตัวพร้อม 7 เลเยอร์ `<g>` แยกส่วน, ท่าทางสับขาหลอก 12 แบบ + lip-sync + เสียงเอฟเฟกต์ |
| **Voice Input (STT) & Text UI** | Browser Web Speech API (`th-TH`) + ช่องพิมพ์ + ปุ่มถามด่วน 3 ช่อง | พิมพ์ถามเอง กดปุ่ม Quick Ask หรือพูดใส่ไมค์ภาษาไทย |
| **AI Brain (LLM)** | OpenAI SDK (`model: "gpt-6-luna"`, `json_object`) + 8 Fallback Cases | สุ่มสร้างคดี, สวมบทผู้ต้องสงสัย, สั่ง `action` + `bystanderReaction`, และสร้างประโยคปิดฉาก |
| **Voice Output (TTS)** | Text-First Default (`ENABLE_OPENAI_TTS=false`) + OpenAI TTS (`gpt-4o-mini-tts` / `tts-1`) เสริม | แสดงข้อความพร้อมขยับปาก SVG ทันที (ข้าม ElevenLabs ในโหมดทดสอบปัจจุบัน) |
| **KUB Chain (EVM)** | Solidity `^0.8.20` (`evm_version = "paris"`) + `viem` (`type: "legacy"`) + EIP-6963 Wallet Discovery | Smart Contract `KUBpritBountyArcade.sol` รองรับ KUB/tKUB + USDT ทั้ง Testnet (`25925`) และ Mainnet (`96`) |
| **Solana** | `@solana/web3.js` + `@solana/spl-token` + Phantom / Solflare / Backpack | โอนและจ่ายรางวัล SPL USDT บน Solana Devnet & Mainnet + ตรวจ Signature ฝั่ง Server |

---

## 3. ตัวละคร SVG และระบบ "12 ท่าทางเก็บทรงไม่อยู่" (Dual-Layer Bluffing Engine)

### 3.1 คาแรกเตอร์ทั้ง 3 ตัว (Inline SVG แยกเลเยอร์ `body`, `eyes`, `eyebrows`, `mouth`, `arms`, `props`, `fx-overlay`)
1. **น้องพีท (`pete` — อินเทิร์นขี้ลน):** ผมตั้ง ป้ายชื่อห้อยคอเอียง แก้วกาแฟเย็น แก้มชมพู — ขี้ลนเบอร์หนึ่ง ต่อให้บริสุทธิ์ก็เหงื่อแตก
2. **พี่เจต (`jate` — ซีเนียร์ขอบตาดำ):** เสื้อฮู้ดสีมิ้นต์ เฮดโฟนคล้องคอ ขอบตาดำ แก้วกาแฟลาย `</>` — จอมปั่นหน้าตาย แกล้งหลับแอบหรี่ตามอง
3. **ป้าบอท V.2 (`bot` — หุ่นแม่บ้านปากร้าย):** ตัวกลมชมพู-ฟ้า เสาอากาศหัวใจ โบว์แม่บ้าน หน้าจอดิจิทัล กระป๋อง OIL — จอมโบ้ย ชี้นิ้วฟ้องและแกล้งระบบช็อต

### 3.2 ท่าทางทั้ง 12 แบบ (`CharacterAction`)
1. `SWEAT_WATERFALL` (เหงื่อแตกเป็นน้ำตก)
2. `SHIFTY_EYES` (ตาเลิ่กลั่กกลอกซ้ายขวา)
3. `FAKE_WHISTLE` (ผิวปากทำทองไม่รู้ร้อน)
4. `HIDE_BEHIND_BACK` (แอบซ่อนของไว้ข้างหลัง)
5. `CHUG_DRINK_SHAKE` (ยกซดน้ำกลบเกลื่อนมือสั่น)
6. `POINT_BLAME` (ชี้นิ้วโบ้ยความผิดให้เพื่อน)
7. `FAKE_SLEEP_PEEK` (แกล้งหลับกรนแต่แอบหรี่ตามอง)
8. `OVERACT_SHOCK` (อ้าปากค้างช็อกเว่อร์วัง)
9. `SMUG_TEASE` (ยิ้มร้ายยักคิ้วท้าทาย)
10. `SYSTEM_GLITCH` (ช็อตเครื่องรวนควันขึ้นหัว)
11. `PUPPY_PLEAD` (ตาวาวบีบน้ำตาอ้อนวอน)
12. `PANIC_TABLE_SLAM` (ตบโต๊ะเถียงคอเป็นเอ็น)

*(มี `ActionShowcaseDrawer` ให้กดทดสอบครบทั้ง 12 ท่า พร้อมสลับปากพูดและ Auto-Cycle ได้ทั้งจากหน้า `/` และ `/play`)*

### 3.3 กลไกสับขาหลอก 2 ชั้น
- **ชั้นที่ 1 (Ambient Fidget Loop):** ทุก `3.5–5.0` วินาที ตัวละครที่ไม่ได้กำลังพูดจะสุ่มเปลี่ยนท่าทางหลุดพิรุธพร้อมป้ายความคิดจิ๋ว `1.65s`
- **ชั้นที่ 2 (AI-Directed Action & Bystander Cross-Reaction):** เมื่อถามตัวละครใดตัวหนึ่ง `gpt-6-luna` จะสั่งทั้ง `action` ของคนตอบ และ `bystanderReaction` ของเพื่อนข้างๆ พร้อมกัน

---

## 4. กติกาเกม เศรษฐศาสตร์รางวัล และโครงสร้างหน้าจอ

### 4.1 โครงสร้างค่าเข้าเล่น (`0.10`) และเงินรางวัล (`tKUB` / `KUB` / `USDT`)

| จำนวนคำถามที่ใช้ก่อนชี้ตัว | เงินรางวัลที่จ่ายคืน | กำไรสุทธิ | ฉายานักสืบ |
| --- | --- | --- | --- |
| 0–1 คำถาม | `0.30` (3.0x) | `+0.20` | โคนันกลับชาติมาเกิด |
| 2 คำถาม | `0.25` (2.5x) | `+0.15` | หัวหน้าแผนกตาทิพย์ |
| 3 คำถาม | `0.20` (2.0x) | `+0.10` | นักสืบสายชัวร์ |
| 4 คำถาม | `0.15` (1.5x) | `+0.05` | มือปราบเพลย์เซฟ |
| ชี้ตัวผิด / หมดเวลา 90 วินาที | `0.00` | `-0.10` (เข้ากองกลาง) | เหยื่อการละครแก๊งออฟฟิศ |

### 4.2 หน้า Homepage (`/`) & หน้าตู้เกม (`/play`)
- **Homepage (`/`):** Hero + 3 SVG สด, Live Telemetry Dashboard (`จำนวนครั้งการเล่น`, `เงินสะสมในกองกลาง`, `ยอดรับเข้า`, `ยอดจ่ายรางวัล`, `ตารางแยกสกุลเหรียญ`, `ฟีดคดีล่าสุด`), แนวคิดเกม, วิธีเล่น 4 ขั้นตอน, เครือข่าย 4 เชน, แผนภาพ Smart Contract `KUBpritBountyArcade.sol` และ FAQ
- **Game Cabinet (`/play`):** State Machine `LOBBY → PAYING_ENTRY → CASE_INTRO → INTERROGATION (90s) → ACCUSATION → RESULT` ล็อกความสูง `100dvh` แบ่ง 2 Frame บน Desktop (ซ้ายเลื่อนดูแฟ้มคดี/บันทึกคำให้การได้ | ขวาไต่สวนคงที่ไม่ล้นจอ) และ Responsive `375px` บนมือถือ

---

## 5. สเปก Multi-Chain & Smart Contract

### 5.1 เมทริกซ์เครือข่ายที่รองรับ

| เครือข่าย (`chainKey`) | เหรียญที่รองรับ | กระเป๋าเงิน | RPC / Explorer |
| --- | --- | --- | --- |
| **KUB Testnet** (`25925` / `0x6545`) | `tKUB`, `USDT` | MetaMask / EVM (EIP-6963) | `rpc-testnet.bitkubchain.io` (Fallback `rpc-testnet.kubchain.io`) · `testnet.kubscan.com` |
| **KUB Mainnet** (`96` / `0x60`) | `KUB`, `USDT` | MetaMask / EVM (EIP-6963) | `rpc.kubchain.io` (Fallback `rpc.bitkubchain.io`) · `kubscan.com` |
| **Solana Devnet** | `USDT (SPL)` เท่านั้น | Phantom / Solflare / Backpack | `api.devnet.solana.com` · `solscan.io/?cluster=devnet` |
| **Solana Mainnet** | `USDT (SPL)` เท่านั้น | Phantom / Solflare / Backpack | `api.mainnet-beta.solana.com` · `solscan.io` (Official USDT Mint `Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB`) |

### 5.2 Smart Contract บน KUB Chain (`contracts/KUBpritBountyArcade.sol`)
- คอมไพล์ด้วย **`evm_version = "paris"`** (ป้องกัน `PUSH0` opcode `0x5f` ตามเอกสาร KUB Docs) และเรียกธุรกรรมแบบ **Legacy Gas (`type: "legacy"`)**
- ฟังก์ชันหลัก:
  - `startCase()` *(payable `0.10 KUB/tKUB`)* และ `startCaseWithUSDT()` *(ERC-20/KAP-20 `transferFrom`)*
  - `settleCase(player, won, questionsUsed, caseTitle)` *(onlyGameMaster)* — คำนวณเรตจ่าย `3.0x / 2.5x / 2.0x / 1.5x` บนเชนอัตโนมัติตามสกุลเหรียญที่ใช้เปิดคดี (`isUsdt`) และบันทึกสถิติ `casesSolved`, `totalRewardEarned`, `totalUsdtRewardEarned`
  - `fundPool()`, `fundUsdtPool()`, `getPoolBalance()`, `getUsdtPoolBalance()`, `setUsdtConfig()`, `emergencyWithdraw()`, `emergencyWithdrawUsdt()`
- **สัญญาที่ Deploy จริงบน KUB Testnet แล้ว:**
  - `KUBpritBountyArcade`: `0x2d224ad808ea809dc25f5980c7c3339595977401` (กองกลาง `0.90 tKUB` + `50.00 USDT`)
  - `MockUSDT` (6 decimals + `faucet()`): `0x2e4f943640288ce9ad3e886f91bbb247bd721a95`

### 5.3 โมเดลฝั่ง Solana (`src/lib/solana.ts`)
- ใช้ **SPL Token Program** มาตรฐาน: ผู้เล่นเซ็น `transferChecked` โอน `0.10 USDT` เข้า Treasury ATA → Backend ตรวจยืนยัน Signature บน Solana RPC (`verifySolanaEntryTx`) → เมื่อชนะ Backend (`SOLANA_GAME_MASTER_SECRET_KEY`) โอนรางวัล `0.15–0.30 USDT` คืนเข้า ATA ผู้เล่นอัตโนมัติพร้อมลิงก์ Solscan

---

## 6. สเปก Backend API, OpenAI (`gpt-6-luna`) และ Anti-Cheat

- **กฎเหล็ก Anti-Cheat:** เก็บ `culpritId`, `secretTruth`, `suspectSecrets`, `usedTxHashes` ไว้ฝั่ง Server (`src/lib/sessionStore.ts`) เท่านั้น และเรียก `OPENAI_API_KEY` เฉพาะใน Route Handlers
- **โมเดลบังคับ:** `export const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-6-luna";` (รองรับ `OPENAI_BASE_URL` และบังคับ `response_format: { type: "json_object" }`)
- **รายการ Endpoints:**
  1. `POST /api/case/start` — ตรวจ chain/token, ตรวจธุรกรรมขาเข้า (EVM/Solana), สร้างคดีด้วย `gpt-6-luna` (4.5s → Fallback 8 คดี)
  2. `POST /api/case/ask` — จำกัด 4 คำถาม, สวมบทสับขาหลอกด้วย `gpt-6-luna`, ส่ง `replyText`, `panicLevel`, `action`, `bystanderReaction`
  3. `POST /api/case/accuse` — ตรวจคนร้าย/หมดเวลา 90s, คำนวณรางวัล, โอนรางวัล On-Chain (KUB/Solana), สร้างคำสารภาพ/เยาะเย้ย
  4. `POST /api/tts` — ค่าเริ่มต้นคืน `{ fallback: true, textOnly: true }` (เปิด OpenAI TTS ได้เมื่อตั้ง `ENABLE_OPENAI_TTS=true`)
  5. `GET /api/stats` — คืนสถิติการเล่นสด + กระแสเงินรับเข้า/จ่ายออก + ยอดกองกลาง On-Chain ทุกเครือข่าย
  6. `GET /api/health` — คืนสถานะการเชื่อมต่อ OpenAI `gpt-6-luna` และเครือข่ายทั้ง 4 เชน
  7. `POST /api/faucet/solana-usdt` — Faucet สำหรับ Solana Devnet เสก `20 Test SPL USDT` เข้ากระเป๋าผู้ทดสอบ

---

## 7. เกณฑ์การตรวจรับงาน (Acceptance Criteria — ผ่านครบ 100%)
1. **ใช้โมเดล `gpt-6-luna` 100%** ใน `src/lib/openai.ts`, `.env.example` และยืนยันผ่าน `/api/health`
2. **ตัวละคร SVG ครบ 3 ตัว × 12 ท่าทางแตกต่างชัดเจน** พร้อม `ActionShowcaseDrawer`
3. **ระบบสับขาหลอก 2 ชั้นทำงานตลอดเกม** (Ambient Fidget `3.5–5s` + AI `bystanderReaction`)
4. **หน้าจอพอดี `100dvh` ไม่ล้นจอทั้ง Desktop (`1280×720`, `1440×900`) และ Mobile (`375×812`)** พร้อม 2-Frame Split (ซ้ายเลื่อนได้ / ขวาคงที่)
5. **จับเวลาแฟร์ 90 วินาที + Multi-Chain Bounty & Live Telemetry ถูกต้องครบถ้วน** ทั้ง KUB Testnet/Mainnet (`KUB`/`USDT`) และ Solana Devnet/Mainnet (`USDT`) พร้อมหน้า Homepage (`/`) แสดงสถิติสดและสถาปัตยกรรม Smart Contract
