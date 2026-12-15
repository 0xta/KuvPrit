import { NextResponse } from "next/server";
import {
  isValidSuspectId,
  type SuspectId,
} from "@/components/characters/characterActions";
import { getOpenAIClient, OPENAI_TTS_MODEL } from "@/lib/openai";

interface TTSRequest {
  text?: string;
  suspectId?: string;
}

const OPENAI_VOICE_MAP: Record<
  SuspectId,
  { voice: "echo" | "onyx" | "nova"; speed: number }
> = {
  pete: { voice: "echo", speed: 1.15 },
  jate: { voice: "onyx", speed: 0.95 },
  bot: { voice: "nova", speed: 1.1 },
};

/**
 * POST /api/tts
 * Note: ElevenLabs is intentionally skipped for now (text-first + manual typing testing mode).
 * Set ENABLE_OPENAI_TTS=true in .env.local to activate live OpenAI TTS with OPENAI_API_KEY.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as TTSRequest;
    const text = body.text?.trim();
    const suspectId: SuspectId = isValidSuspectId(body.suspectId)
      ? body.suspectId
      : "pete";

    if (!text) {
      return NextResponse.json(
        { fallback: true, textOnly: true, reason: "Empty text" },
        { status: 200 }
      );
    }

    // ElevenLabs skipped per current testing configuration.
    // OpenAI TTS activates when ENABLE_OPENAI_TTS=true and OPENAI_API_KEY is configured.
    const openaiTtsEnabled = process.env.ENABLE_OPENAI_TTS === "true";
    const client = openaiTtsEnabled ? getOpenAIClient() : null;

    if (client) {
      const clippedText = text.slice(0, 300);
      const voiceCfg = OPENAI_VOICE_MAP[suspectId];
      const modelsToTry = Array.from(new Set([OPENAI_TTS_MODEL, "tts-1"]));

      for (const ttsModel of modelsToTry) {
        try {
          const speech = await client.audio.speech.create({
            model: ttsModel,
            voice: voiceCfg.voice,
            input: clippedText,
            speed: voiceCfg.speed,
            response_format: "mp3",
          });
          const buffer = Buffer.from(await speech.arrayBuffer());
          return new NextResponse(buffer, {
            status: 200,
            headers: {
              "Content-Type": "audio/mpeg",
              "X-TTS-Provider": `openai:${ttsModel}`,
              "Cache-Control": "no-store",
            },
          });
        } catch {
          // Fall through to text-only / browser fallback
        }
      }
    }

    return NextResponse.json(
      {
        fallback: true,
        textOnly: true,
        provider: "text-display",
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        fallback: true,
        textOnly: true,
        provider: "text-display",
      },
      { status: 200 }
    );
  }
}
