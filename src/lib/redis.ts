/**
 * Lightweight zero-dependency Upstash Redis / Vercel KV REST client.
 * Automatically activates when UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
 * (or Vercel KV aliases KV_REST_API_URL + KV_REST_API_TOKEN) are configured.
 */

function getRedisCredentials(): { url: string; token: string } | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ""
  ).trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ""
  ).trim();

  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

export function isRedisConfigured(): boolean {
  return getRedisCredentials() !== null;
}

async function runRedisCommand<T = unknown>(
  command: (string | number)[]
): Promise<T | null> {
  const creds = getRedisCredentials();
  if (!creds) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(creds.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${creds.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
      cache: "no-store",
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: T; error?: string };
    if (data.error) return null;
    return data.result ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function redisGetJson<T>(key: string): Promise<T | null> {
  const raw = await runRedisCommand<string | null>(["GET", key]);
  if (!raw || typeof raw !== "string") return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function redisSetJson(
  key: string,
  value: unknown,
  ttlSeconds?: number
): Promise<boolean> {
  const serialized = JSON.stringify(value);
  const cmd: (string | number)[] = ttlSeconds
    ? ["SET", key, serialized, "EX", ttlSeconds]
    : ["SET", key, serialized];
  const res = await runRedisCommand<string>(cmd);
  return res === "OK";
}

export async function redisSIsMember(
  setKey: string,
  member: string
): Promise<boolean> {
  const res = await runRedisCommand<number>(["SISMEMBER", setKey, member]);
  return res === 1;
}

export async function redisSAdd(
  setKey: string,
  member: string
): Promise<boolean> {
  const res = await runRedisCommand<number>(["SADD", setKey, member]);
  return res !== null;
}
