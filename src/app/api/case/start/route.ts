import crypto from "crypto";
import { NextResponse } from "next/server";
import { isAddress, type Address, type Hex } from "viem";
import {
  ALL_CHARACTER_ACTIONS,
  ALL_SUSPECT_IDS,
  isValidCharacterAction,
  type CharacterAction,
  type SuspectId,
} from "@/components/characters/characterActions";
import {
  CHAIN_CONFIGS,
  DEFAULT_CHAIN_KEY,
  getDisplayCurrencySymbol,
  isTokenAllowedOnChain,
  isValidChainKey,
  isValidPaymentToken,
  type ChainKey,
  type PaymentToken,
} from "@/lib/chains";
import { pickFallbackCase } from "@/lib/fallbackCases";
import {
  getRewardForQuestions,
  verifyEvmEntryTx,
} from "@/lib/kubchain";
import { getOpenAIClient, OPENAI_MODEL } from "@/lib/openai";
import {
  createServerSession,
  isEntryTxUsed,
  markEntryTxUsed,
  type CasePublicData,
} from "@/lib/sessionStore";
import {
  isValidSolanaAddress,
  verifySolanaEntryTx,
} from "@/lib/solana";

interface StartCaseRequest {
  chainKey?: string;
  paymentToken?: string;
  playerAddress?: string;
  entryTxHash?: string;
  isPracticeMode?: boolean;
}

const AI_START_TIMEOUT_MS = 4500;

function sanitizeAction(
  val: unknown,
  fallback: CharacterAction
): CharacterAction {
  return isValidCharacterAction(val) ? val : fallback;
}

async function generateCaseWithOpenAI(culpritId: SuspectId): Promise<{
  publicData: CasePublicData;
  secretTruth: string;
  suspectSecrets: Record<SuspectId, string>;
} | null> {
  const client = getOpenAIClient();
  if (!client) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AI_START_TIMEOUT_MS);

  try {
    const completion = await client.chat.completions.create(
      {
        model: OPENAI_MODEL,
        response_format: { type: "json_object" },
        temperature: 0.9,
        messages: [
          {
            role: "system",
            content: `คุณคือ AI Game Master ของเกมตลกสืบสวนคดีป่วนออฟฟิศ "KUBprit!"
จงสร้างคดีป่วนออฟฟิศสุดฮาแบบไทยๆ 1 คดี โดยกำหนดให้ผู้ร้ายคือ "${culpritId}" จากตัวละคร 3 ตัว:
- "pete" (น้องพีท อินเทิร์นขี้ลน ชอบถือแก้วกาแฟเย็น ห้อยป้ายชื่อเอียงๆ พูดครับพี่)
- "jate" (พี่เจต ซีเนียร์ขอบตาดำ ใส่เสื้อฮู้ด สวมเฮดโฟน ง่วงนอน หน้าตาย)
- "bot" (ป้าบอท V.2 หุ่นยนต์แม่บ้านสีชมพู-ฟ้า ปากร้าย มีล้อ ชอบสแกนและโบ้ยคนอื่น)

กติกา:
- เบาะแส 2 ชิ้น (clues) ต้องชี้เบาะแสอ้อมๆ ไปหา "${culpritId}" ได้เมื่อซักถาม แต่ต้องมีรายละเอียดที่ทำให้ผู้บริสุทธิ์อีก 2 คนมีเหตุผลทำตัวมีพิรุธสับขาหลอกผู้เล่นได้ด้วย!
- initialActions เลือกจาก 12 ท่านี้เท่านั้น: ${ALL_CHARACTER_ACTIONS.join(", ")}
- ตอบเป็น JSON เท่านั้นตามสคีมานี้:
{
  "caseTitle": "ชื่อคดีสุดฮาภาษาไทย",
  "caseSummary": "สรุปเหตุการณ์สั้นๆ 1-2 ประโยค",
  "clues": ["เบาะแสชิ้นที่ 1", "เบาะแสชิ้นที่ 2"],
  "quickQuestions": ["คำถามด่วน 1", "คำถามด่วน 2", "คำถามด่วน 3"],
  "initialActions": { "pete": "...", "jate": "...", "bot": "..." },
  "secretTruth": "ความจริงเบื้องหลังคดีสั้นๆ",
  "suspectSecrets": {
    "pete": "ความลับ/เหตุผลที่น้องพีทลนในคดีนี้",
    "jate": "ความลับ/เหตุผลที่พี่เจตมีพิรุธในคดีนี้",
    "bot": "ความลับ/เหตุผลที่ป้าบอทมีพิรุธในคดีนี้"
  }
}`,
          },
          {
            role: "user",
            content: `สุ่มสร้างคดีใหม่ที่มีคนร้ายคือ "${culpritId}" ขอเรื่องสดใหม่ ฮาๆ เกี่ยวกับชีวิตออฟฟิศสาย Tech`,
          },
        ],
      },
      { signal: controller.signal }
    );

    const raw = completion.choices[0]?.message?.content;
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;

    const caseTitle =
      typeof parsed.caseTitle === "string" && parsed.caseTitle.trim()
        ? parsed.caseTitle.trim()
        : null;
    const caseSummary =
      typeof parsed.caseSummary === "string" && parsed.caseSummary.trim()
        ? parsed.caseSummary.trim()
        : null;
    const clues = Array.isArray(parsed.clues)
      ? parsed.clues.filter((c): c is string => typeof c === "string" && c.trim().length > 0)
      : [];
    const quickQuestions = Array.isArray(parsed.quickQuestions)
      ? parsed.quickQuestions.filter(
          (q): q is string => typeof q === "string" && q.trim().length > 0
        )
      : [];

    if (!caseTitle || !caseSummary || clues.length < 2 || quickQuestions.length < 3) {
      return null;
    }

    const rawInitial = (parsed.initialActions ?? {}) as Record<string, unknown>;
    const rawSecrets = (parsed.suspectSecrets ?? {}) as Record<string, unknown>;

    return {
      publicData: {
        caseTitle,
        caseSummary,
        clues: [clues[0], clues[1]],
        quickQuestions: [quickQuestions[0], quickQuestions[1], quickQuestions[2]],
        initialActions: {
          pete: sanitizeAction(rawInitial.pete, "SWEAT_WATERFALL"),
          jate: sanitizeAction(rawInitial.jate, "FAKE_SLEEP_PEEK"),
          bot: sanitizeAction(rawInitial.bot, "FAKE_WHISTLE"),
        },
      },
      secretTruth:
        typeof parsed.secretTruth === "string" && parsed.secretTruth.trim()
          ? parsed.secretTruth.trim()
          : `คนร้ายตัวจริงในคดีนี้คือ ${culpritId}`,
      suspectSecrets: {
        pete:
          typeof rawSecrets.pete === "string"
            ? rawSecrets.pete
            : "แอบซ่อนขนมตัวเองเลยลนลาน",
        jate:
          typeof rawSecrets.jate === "string"
            ? rawSecrets.jate
            : "ง่วงนอนแต่แกล้งทำหน้ามีพิรุธปั่นหัว",
        bot:
          typeof rawSecrets.bot === "string"
            ? rawSecrets.bot
            : "ชอบชี้นิ้วฟ้องคนข้างๆ ปั่นประสาท",
      },
    };
  } catch (err) {
    console.warn(
      `[POST /api/case/start] OpenAI (${OPENAI_MODEL}) fallback:`,
      err instanceof Error ? err.message : err
    );
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as StartCaseRequest;
    const isPracticeMode = body.isPracticeMode !== false;

    const chainKey: ChainKey =
      body.chainKey === undefined
        ? DEFAULT_CHAIN_KEY
        : isValidChainKey(body.chainKey)
          ? body.chainKey
          : (null as unknown as ChainKey);

    if (!chainKey) {
      return NextResponse.json(
        {
          error:
            "chainKey ไม่ถูกต้อง (รองรับ kub-testnet, kub-mainnet, solana-devnet, solana-mainnet)",
        },
        { status: 400 }
      );
    }

    const chainCfg = CHAIN_CONFIGS[chainKey];
    const paymentToken: PaymentToken =
      body.paymentToken === undefined
        ? chainCfg.defaultToken
        : isValidPaymentToken(body.paymentToken)
          ? body.paymentToken
          : (null as unknown as PaymentToken);

    if (!paymentToken || !isTokenAllowedOnChain(chainKey, paymentToken)) {
      return NextResponse.json(
        {
          error:
            chainCfg.family === "solana"
              ? `เชน ${chainCfg.label} รองรับการเล่นด้วย USDT (SPL) เท่านั้น`
              : `เหรียญ ${String(body.paymentToken)} ไม่รองรับบน ${chainCfg.label}`,
        },
        { status: 400 }
      );
    }

    const playerAddress = body.playerAddress?.trim() || null;
    const entryTxHash = body.entryTxHash?.trim() || null;

    if (!isPracticeMode) {
      if (chainCfg.family === "evm") {
        if (!playerAddress || !isAddress(playerAddress)) {
          return NextResponse.json(
            { error: `กรุณาเชื่อมต่อกระเป๋า EVM บน ${chainCfg.label} ก่อนเปิดคดี` },
            { status: 400 }
          );
        }
        if (!entryTxHash || !/^0x[0-9a-fA-F]{64}$/.test(entryTxHash)) {
          return NextResponse.json(
            { error: "ไม่พบหลักฐานธุรกรรม entryTxHash (EVM) ที่ถูกต้อง" },
            { status: 400 }
          );
        }
        if (await isEntryTxUsed(entryTxHash)) {
          return NextResponse.json(
            { error: "ธุรกรรมนี้ถูกใช้เปิดสำนวนคดีไปแล้ว (ป้องกันการใช้ซ้ำ)" },
            { status: 409 }
          );
        }
        const verification = await verifyEvmEntryTx({
          chainKey,
          token: paymentToken,
          txHash: entryTxHash as Hex,
          expectedPlayer: playerAddress as Address,
        });
        if (!verification.valid) {
          return NextResponse.json(
            {
              error: `ไม่สามารถยืนยันธุรกรรมบน ${chainCfg.label} ได้: ${verification.reason || "Unknown error"}`,
            },
            { status: 400 }
          );
        }
        await markEntryTxUsed(entryTxHash);
      } else {
        // Solana SPL USDT verification
        if (!playerAddress || !isValidSolanaAddress(playerAddress)) {
          return NextResponse.json(
            { error: `กรุณาเชื่อมต่อกระเป๋า Solana บน ${chainCfg.label} ก่อนเปิดคดี` },
            { status: 400 }
          );
        }
        if (!entryTxHash || entryTxHash.length < 32) {
          return NextResponse.json(
            { error: "ไม่พบ Transaction Signature ของ Solana ที่ถูกต้อง" },
            { status: 400 }
          );
        }
        if (await isEntryTxUsed(entryTxHash)) {
          return NextResponse.json(
            { error: "ธุรกรรม Solana นี้ถูกใช้เปิดสำนวนคดีไปแล้ว" },
            { status: 409 }
          );
        }
        const verification = await verifySolanaEntryTx({
          chainKey,
          signature: entryTxHash,
          expectedPlayer: playerAddress,
        });
        if (!verification.valid) {
          return NextResponse.json(
            {
              error: `ไม่สามารถยืนยันธุรกรรม USDT บน ${chainCfg.label} ได้: ${verification.reason || "Unknown error"}`,
            },
            { status: 400 }
          );
        }
        await markEntryTxUsed(entryTxHash);
      }
    }

    // Server-side random culprit selection (NEVER leaked to frontend)
    const culpritId =
      ALL_SUSPECT_IDS[Math.floor(Math.random() * ALL_SUSPECT_IDS.length)];

    const aiCase = await generateCaseWithOpenAI(culpritId);
    const fallbackCase = aiCase ? null : pickFallbackCase(culpritId);

    const publicData = aiCase ? aiCase.publicData : fallbackCase!.publicData;
    const secretTruth = aiCase ? aiCase.secretTruth : fallbackCase!.secretTruth;
    const suspectSecrets = aiCase
      ? aiCase.suspectSecrets
      : fallbackCase!.suspectSecrets;

    const sessionId = crypto.randomUUID();
    const currencySymbol = getDisplayCurrencySymbol(chainKey, paymentToken);

    const sessionToken = await createServerSession({
      sessionId,
      chainKey,
      paymentToken,
      playerAddress,
      entryTxHash,
      isPracticeMode,
      culpritId,
      caseData: publicData,
      secretTruth,
      suspectSecrets,
      fallbackCaseId: fallbackCase ? fallbackCase.id : null,
      questionsUsed: 0,
      chatHistory: [],
      createdAt: Date.now(),
      settled: false,
    });

    // Strict Anti-Cheat: culpritId, secretTruth, suspectSecrets are NOT returned!
    // sessionToken is AES-256-GCM encrypted (unreadable by client) for Vercel cold-start recovery.
    return NextResponse.json({
      sessionId,
      sessionToken,
      chainKey,
      paymentToken,
      currencySymbol,
      caseTitle: publicData.caseTitle,
      caseSummary: publicData.caseSummary,
      clues: publicData.clues,
      quickQuestions: publicData.quickQuestions,
      initialActions: publicData.initialActions,
      questionsUsed: 0,
      currentRewardTier: getRewardForQuestions(0),
      isPracticeMode,
      aiPowered: Boolean(aiCase),
    });
  } catch (error) {
    console.error("[POST /api/case/start] error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดระหว่างเปิดสำนวนคดี กรุณาลองใหม่" },
      { status: 500 }
    );
  }
}
