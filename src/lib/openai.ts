import OpenAI from "openai";

// บังคับตั้งค่าเริ่มต้นเป็น "gpt-6-luna" ห้ามเปลี่ยนเป็นรุ่นอื่น
export const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-6-luna";
export const OPENAI_TTS_MODEL = process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts";

let cachedClient: OpenAI | null = null;

export function hasOpenAIKey(): boolean {
  const key = process.env.OPENAI_API_KEY?.trim();
  return Boolean(key && key !== "sk-proj-your_openai_api_key_here");
}

export function getOpenAIClient(): OpenAI | null {
  if (!hasOpenAIKey()) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      ...(process.env.OPENAI_BASE_URL
        ? { baseURL: process.env.OPENAI_BASE_URL }
        : {}),
    });
  }
  return cachedClient;
}
