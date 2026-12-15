import { NextResponse } from "next/server";
import {
  ACTION_META,
  ALL_CHARACTER_ACTIONS,
  isValidCharacterAction,
  isValidSuspectId,
  pickOtherSuspect,
  type CharacterAction,
  type SuspectId,
} from "@/components/characters/characterActions";
import { generateFallbackInterrogationReply } from "@/lib/fallbackCases";
import { getRewardForQuestions } from "@/lib/kubchain";
import { getOpenAIClient, OPENAI_MODEL } from "@/lib/openai";
import {
  appendSessionChat,
  getServerSession,
  incrementSessionQuestions,
} from "@/lib/sessionStore";

interface AskCaseRequest {
  sessionId?: string;
  sessionToken?: string;
  suspectId?: string;
  question?: string;
}

const MAX_QUESTIONS = 4;
const AI_ASK_TIMEOUT_MS = 18_000;

const BLUFFING_SYSTEM_PROMPT = `คุณคือ AI Game Master ของเกมตลกสืบสวนออฟฟิศ "KUBprit!"
หน้าที่ของคุณคือสวมบทบาทผู้ต้องสงสัยที่เก็บทรงไม่อยู่ ขี้ลน ชอบปั่นหัวหลอกล่อผู้เล่น และตอบกลับเป็น JSON เท่านั้น

ข้อมูลตัวละคร:
- "pete" (น้องพีท อินเทิร์นขี้ลน): เก็บทรงไม่อยู่ที่สุด ตื่นตูม พูดครับพี่รัวๆ ต่อให้บริสุทธิ์ก็เหงื่อแตก ซ่อนมือข้างหลังเพราะแอบเล่นมือถือหรือกินขนมตัวเอง
- "jate" (พี่เจต ซีเนียร์ขอบตาดำ): เสียงเนือย ง่วงนอน กวนประสาท ชอบแกล้งหลับกรนแต่แอบหรี่ตามอง หรือยิ้มมุมปากปั่นประสาทผู้เล่น
- "bot" (ป้าบอท V.2 แม่บ้านหุ่นยนต์): ปากร้าย ขี้ฟ้อง ชอบชี้นิ้วโบ้ยคนข้างๆ ผิวปากทำทองไม่รู้ร้อน หรือแกล้งระบบช็อตควันขึ้นหัว

รายการท่าทาง (action) ทั้ง 12 แบบที่ต้องเลือกใช้ให้หลากหลายและกวนสุดๆ:
"SWEAT_WATERFALL" | "SHIFTY_EYES" | "FAKE_WHISTLE" | "HIDE_BEHIND_BACK" | "CHUG_DRINK_SHAKE" | "POINT_BLAME" | "FAKE_SLEEP_PEEK" | "OVERACT_SHOCK" | "SMUG_TEASE" | "SYSTEM_GLITCH" | "PUPPY_PLEAD" | "PANIC_TABLE_SLAM"

กฎเหล็กการสับขาหลอกผู้เล่น:
1. ห้ามให้ท่าทางบอกเฉลยคนร้ายง่ายๆ เด็ดขาด! ผู้บริสุทธิ์ (isCulprit = false) ก็ต้องเก็บทรงไม่อยู่และออกท่าทางมีพิรุธหลอกล่อผู้เล่นด้วย (เช่น แอบซ่อนมาม่าไว้ข้างหลัง ยกน้ำซดมือสั่น หรือผิวปากหลบตา เพราะกลัวโดนจับเรื่องอู้งานเรื่องอื่น!) แต่คำให้การด้านข้อเท็จจริงของผู้บริสุทธิ์จะต้องไม่ขัดกับหลักฐานคดี และช่วยใบ้เบาะแสอ้อมๆ ได้
2. คนร้ายตัวจริง (isCulprit = true): ห้ามรับสารภาพตรงๆ! บางครั้งแกล้งทำเนียน (FAKE_WHISTLE, SMUG_TEASE, PUPPY_PLEAD) บางครั้งลนลานสุดขีดเมื่อโดนจี้ถูกจุด (SYSTEM_GLITCH, PANIC_TABLE_SLAM, SWEAT_WATERFALL) โดยคำแก้ตัวจะมีจุดโป๊ะเล็กๆ ที่ขัดแย้งกับหลักฐาน (clues)
3. สร้าง bystanderReaction ให้ผู้ต้องสงสัยอีกคนหนึ่งที่ไม่ได้ถูกถาม ออกอาการสะดุ้งหรือมีพิรุธรับลูกควบคู่กันไป เพื่อหลอกล่อสายตาผู้เล่น!
4. replyText ต้องเป็นภาษาพูดภาษาไทยที่ตลก คมคาย ความยาวห้ามเกิน 22 คำ เพื่อให้พากย์เสียงได้ไวทันใจ

ตอบกลับเป็น JSON รูปแบบนี้เท่านั้น:
{
  "replyText": "ปะ..เปล่าครับพี่! มือข้างหลังนี่ซองกาแฟ ไม่ใช่ถ้วยพุดดิ้งบอสจริงๆ นะครับ!",
  "panicLevel": 78,
  "action": "HIDE_BEHIND_BACK",
  "bystanderReaction": {
    "suspectId": "bot",
    "action": "SMUG_TEASE",
    "miniBubble": "แหม ลนเชียว~"
  }
}`;

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as AskCaseRequest;
    const sessionId = body.sessionId?.trim();
    const suspectId = body.suspectId;
    const question = body.question?.trim();

    if (!sessionId) {
      return NextResponse.json(
        { error: "ไม่พบ sessionId ของคดี" },
        { status: 400 }
      );
    }

    if (!isValidSuspectId(suspectId)) {
      return NextResponse.json(
        { error: "ผู้ต้องสงสัยไม่ถูกต้อง (ต้องเป็น pete, jate หรือ bot)" },
        { status: 400 }
      );
    }

    if (!question || question.length === 0) {
      return NextResponse.json(
        { error: "กรุณาพิมพ์หรือพูดคำถามก่อนส่ง" },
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

    if (session.settled) {
      return NextResponse.json(
        { error: "คดีนี้ถูกสรุปผลไปแล้ว" },
        { status: 409 }
      );
    }

    if (session.questionsUsed >= MAX_QUESTIONS) {
      return NextResponse.json(
        { error: "ใช้โควตาคำถามครบ 4 คำถามแล้ว! กรุณากดชี้ตัวคนร้ายเลย!" },
        { status: 400 }
      );
    }

    const questionsUsed = await incrementSessionQuestions(session);
    const isCulprit = suspectId === session.culpritId;

    let replyText = "";
    let panicLevel = isCulprit ? 80 : 60;
    let action: CharacterAction = "SWEAT_WATERFALL";
    let usedOpenAI = false;
    let bystanderReaction: {
      suspectId: SuspectId;
      action: CharacterAction;
      miniBubble: string;
    } | null = null;

    const client = getOpenAIClient();
    if (client) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), AI_ASK_TIMEOUT_MS);

      try {
        const recentHistory = session.chatHistory
          .map(
            (t, i) =>
              `Q${i + 1} [ถาม ${t.suspectId}]: "${t.question}" -> ตอบ (${t.action}): "${t.replyText}"`
          )
          .join("\n");

        // Note: gpt-6-luna supports only the default temperature (1); do not pass custom temperature.
        const completion = await client.chat.completions.create(
          {
            model: OPENAI_MODEL,
            response_format: { type: "json_object" },
            messages: [
              { role: "system", content: BLUFFING_SYSTEM_PROMPT },
              {
                role: "user",
                content: JSON.stringify({
                  caseTitle: session.caseData.caseTitle,
                  caseSummary: session.caseData.caseSummary,
                  clues: session.caseData.clues,
                  secretTruth: session.secretTruth,
                  askedSuspectId: suspectId,
                  isCulprit,
                  askedSuspectSecret: session.suspectSecrets[suspectId],
                  otherSuspects: (["pete", "jate", "bot"] as SuspectId[]).filter(
                    (id) => id !== suspectId
                  ),
                  questionsUsed,
                  previousHistory: recentHistory || "ยังไม่มีคำถามก่อนหน้า",
                  playerQuestion: question.slice(0, 240),
                }),
              },
            ],
          },
          { signal: controller.signal }
        );

        const raw = completion.choices[0]?.message?.content;
        if (raw) {
          const parsed = JSON.parse(raw) as Record<string, unknown>;
          if (typeof parsed.replyText === "string" && parsed.replyText.trim()) {
            replyText = parsed.replyText.trim();
          }
          if (typeof parsed.panicLevel === "number" && !Number.isNaN(parsed.panicLevel)) {
            panicLevel = Math.max(5, Math.min(100, Math.round(parsed.panicLevel)));
          }
          if (isValidCharacterAction(parsed.action)) {
            action = parsed.action;
          } else {
            action =
              ALL_CHARACTER_ACTIONS[
                Math.floor(Math.random() * ALL_CHARACTER_ACTIONS.length)
              ];
          }

          const rawBystander = parsed.bystanderReaction as
            | Record<string, unknown>
            | undefined;
          const bSuspect =
            rawBystander &&
            isValidSuspectId(rawBystander.suspectId) &&
            rawBystander.suspectId !== suspectId
              ? rawBystander.suspectId
              : pickOtherSuspect(suspectId);
          const bAction =
            rawBystander && isValidCharacterAction(rawBystander.action)
              ? rawBystander.action
              : "SHIFTY_EYES";
          const defaultBubbles = ACTION_META[bAction].miniBubbles;
          const bBubble =
            rawBystander &&
            typeof rawBystander.miniBubble === "string" &&
            rawBystander.miniBubble.trim()
              ? rawBystander.miniBubble.trim().slice(0, 42)
              : defaultBubbles[0];

          bystanderReaction = {
            suspectId: bSuspect,
            action: bAction,
            miniBubble: bBubble,
          };
          if (replyText) {
            usedOpenAI = true;
          }
        }
      } catch (err) {
        console.warn(
          `[POST /api/case/ask] OpenAI (${OPENAI_MODEL}) fallback:`,
          err instanceof Error ? err.message : err
        );
        // Fall through to deterministic fallback below
      } finally {
        clearTimeout(timer);
      }
    }

    if (!replyText || !bystanderReaction) {
      const fb = generateFallbackInterrogationReply({
        fallbackCaseId: session.fallbackCaseId,
        suspectId,
        culpritId: session.culpritId,
        questionsUsed,
        question,
      });
      replyText = fb.replyText;
      panicLevel = fb.panicLevel;
      action = fb.action;
      bystanderReaction = fb.bystanderReaction;
    }

    const nextSessionToken = await appendSessionChat(session, {
      suspectId,
      question,
      replyText,
      action,
      panicLevel,
    });

    return NextResponse.json({
      suspectId,
      replyText,
      panicLevel,
      action,
      bystanderReaction,
      questionsUsed,
      questionsRemaining: Math.max(0, MAX_QUESTIONS - questionsUsed),
      currentRewardTier: getRewardForQuestions(questionsUsed),
      aiPowered: usedOpenAI,
      model: OPENAI_MODEL,
      sessionToken: nextSessionToken,
    });
  } catch (error) {
    console.error("[POST /api/case/ask] error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดระหว่างสอบปากคำ กรุณาลองใหม่" },
      { status: 500 }
    );
  }
}
