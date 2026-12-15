import { NextResponse } from "next/server";
import { isAddress, type Address } from "viem";
import {
  isValidSuspectId,
  SUSPECT_PROFILES,
  type SuspectId,
} from "@/components/characters/characterActions";
import {
  CHAIN_CONFIGS,
  getDisplayCurrencySymbol,
  getExplorerTxUrl,
} from "@/lib/chains";
import { getFallbackCaseById } from "@/lib/fallbackCases";
import {
  getDetectiveTitle,
  getRewardForQuestions,
  settleEvmCaseOnChain,
} from "@/lib/kubchain";
import { getOpenAIClient, OPENAI_MODEL } from "@/lib/openai";
import {
  getServerSession,
  settleServerSession,
  type SettlementRecord,
} from "@/lib/sessionStore";
import {
  isValidSolanaAddress,
  settleSolanaCaseOnChain,
} from "@/lib/solana";

interface AccuseRequest {
  sessionId?: string;
  sessionToken?: string;
  accusedSuspectId?: string;
  isTimeout?: boolean;
}

const AI_FINAL_TIMEOUT_MS = 12_000;

async function generateFinalLineWithOpenAI(params: {
  caseTitle: string;
  secretTruth: string;
  culpritId: SuspectId;
  won: boolean;
  isTimeout: boolean;
}): Promise<string | null> {
  const client = getOpenAIClient();
  if (!client) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AI_FINAL_TIMEOUT_MS);

  try {
    const culpritName = SUSPECT_PROFILES[params.culpritId].thaiName;
    // Note: gpt-6-luna supports only the default temperature (1); do not pass custom temperature.
    const completion = await client.chat.completions.create(
      {
        model: OPENAI_MODEL,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `คุณคือตัวละคร "${culpritName}" ในเกมตลกสืบสวนออฟฟิศ KUBprit!
จงพูดประโยคปิดฉากภาษาไทยสุดฮา สั้นกระชับ (ไม่เกิน 25 คำ) ตอบเป็น JSON เท่านั้น: { "finalLine": "..." }`,
          },
          {
            role: "user",
            content: params.won
              ? `ผู้เล่นจับโป๊ะคุณได้แล้ว! คดี: "${params.caseTitle}" ความจริง: "${params.secretTruth}" จงรับสารภาพแบบลนๆ ตลกๆ`
              : params.isTimeout
                ? `ผู้เล่นหมดเวลา 90 วินาทีจับคุณไม่ได้! คดี: "${params.caseTitle}" ความจริง: "${params.secretTruth}" จงเยาะเย้ยขำๆ แบบกวนโอ๊ย`
                : `ผู้เล่นหลงกลท่าทางสับขาหลอกไปชี้ตัวคนอื่นแทนคุณ! คดี: "${params.caseTitle}" ความจริง: "${params.secretTruth}" จงเยาะเย้ยขำๆ แบบแสบซน`,
          },
        ],
      },
      { signal: controller.signal }
    );

    const raw = completion.choices[0]?.message?.content;
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { finalLine?: unknown };
    if (typeof parsed.finalLine === "string" && parsed.finalLine.trim()) {
      return parsed.finalLine.trim();
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as AccuseRequest;
    const sessionId = body.sessionId?.trim();
    const isTimeout = Boolean(body.isTimeout);
    const accusedSuspectId = isValidSuspectId(body.accusedSuspectId)
      ? body.accusedSuspectId
      : null;

    if (!sessionId) {
      return NextResponse.json(
        { error: "ไม่พบ sessionId ของคดี" },
        { status: 400 }
      );
    }

    if (!isTimeout && !accusedSuspectId) {
      return NextResponse.json(
        { error: "กรุณาเลือกผู้ต้องสงสัยก่อนชี้ตัว" },
        { status: 400 }
      );
    }

    const session = await getServerSession(sessionId, body.sessionToken);
    if (!session) {
      return NextResponse.json(
        { error: "ไม่พบสำนวนคดีนี้ หรือเซสชันหมดอายุแล้ว" },
        { status: 404 }
      );
    }

    if (session.settled && session.settlementResult) {
      return NextResponse.json(session.settlementResult);
    }

    const won = !isTimeout && accusedSuspectId === session.culpritId;
    const rewardTkub = won ? getRewardForQuestions(session.questionsUsed) : 0;
    const netProfitTkub = session.isPracticeMode
      ? 0
      : Number((rewardTkub - 0.1).toFixed(2));
    const detectiveTitle = getDetectiveTitle(won, session.questionsUsed);

    const chainCfg = CHAIN_CONFIGS[session.chainKey];
    const currencySymbol = getDisplayCurrencySymbol(
      session.chainKey,
      session.paymentToken
    );

    const settlePromise = (async (): Promise<{
      txHash: string | null;
      error?: string;
    }> => {
      if (session.isPracticeMode || !session.playerAddress) {
        return { txHash: null };
      }

      if (chainCfg.family === "evm") {
        if (!isAddress(session.playerAddress)) {
          return { txHash: null, error: "Invalid EVM player address" };
        }
        return settleEvmCaseOnChain({
          chainKey: session.chainKey,
          playerAddress: session.playerAddress as Address,
          won,
          questionsUsed: session.questionsUsed,
          caseTitle: session.caseData.caseTitle,
        });
      }

      // Solana SPL USDT payout
      if (!isValidSolanaAddress(session.playerAddress)) {
        return { txHash: null, error: "Invalid Solana player address" };
      }
      return settleSolanaCaseOnChain({
        chainKey: session.chainKey,
        playerAddress: session.playerAddress,
        won,
        questionsUsed: session.questionsUsed,
      });
    })();

    const [settlementRes, aiFinalLine] = await Promise.all([
      settlePromise,
      generateFinalLineWithOpenAI({
        caseTitle: session.caseData.caseTitle,
        secretTruth: session.secretTruth,
        culpritId: session.culpritId,
        won,
        isTimeout,
      }),
    ]);

    const fallbackDef = getFallbackCaseById(session.fallbackCaseId);
    const culpritReply =
      aiFinalLine ||
      (won
        ? fallbackDef?.confession ||
          "แงงง ยอมมอบตัวแล้วครับหัวหน้า! จับโป๊ะได้แม่นเกินไปแล้ว!"
        : fallbackDef?.taunt ||
          "ฮิๆ หลงกลท่าทางสับขาหลอกเข้าเต็มเปา! ไว้เจอกันคดีหน้านะหัวหน้า~");

    const explorerUrl = settlementRes.txHash
      ? getExplorerTxUrl(session.chainKey, settlementRes.txHash)
      : null;

    const result: SettlementRecord = {
      won,
      isTimeout,
      culpritId: session.culpritId,
      accusedSuspectId,
      questionsUsed: session.questionsUsed,
      chainKey: session.chainKey,
      paymentToken: session.paymentToken,
      currencySymbol,
      rewardTkub,
      netProfitTkub,
      detectiveTitle,
      culpritReply,
      culpritExplanation: session.secretTruth,
      payoutTxHash: settlementRes.txHash,
      kubScanUrl: explorerUrl,
      explorerUrl,
      explorerName: chainCfg.explorerName,
      ...(settlementRes.error
        ? { settlementWarning: settlementRes.error }
        : {}),
    };

    await settleServerSession(session, result);

    return NextResponse.json(result);
  } catch (error) {
    console.error("[POST /api/case/accuse] error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดระหว่างสรุปคดี กรุณาลองใหม่" },
      { status: 500 }
    );
  }
}
