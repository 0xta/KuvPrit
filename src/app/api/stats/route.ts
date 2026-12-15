import { connection, NextResponse } from "next/server";
import { fetchEvmPoolBalance, isEvmContractConfigured } from "@/lib/kubchain";
import { hasOpenAIKey, OPENAI_MODEL } from "@/lib/openai";
import { getSystemStatsSnapshot } from "@/lib/sessionStore";
import { fetchSolanaPoolBalance, isSolanaConfigured } from "@/lib/solana";

interface OnChainPoolSnapshot {
  kubTestnetTkub: string | null;
  kubTestnetUsdt: string | null;
  kubMainnetKub: string | null;
  kubMainnetUsdt: string | null;
  solanaDevnetUsdt: string | null;
  solanaMainnetUsdt: string | null;
  fetchedAt: number;
}

const POOL_CACHE_TTL_MS = 15_000;
let cachedPools: OnChainPoolSnapshot | null = null;

async function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([
    promise.catch(() => fallback),
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms)),
  ]);
}

async function getOnChainPools(): Promise<OnChainPoolSnapshot> {
  const now = Date.now();
  if (cachedPools && now - cachedPools.fetchedAt < POOL_CACHE_TTL_MS) {
    return cachedPools;
  }

  const [
    kubTestnetTkub,
    kubTestnetUsdt,
    kubMainnetKub,
    kubMainnetUsdt,
    solanaDevnetUsdt,
    solanaMainnetUsdt,
  ] = await Promise.all([
    isEvmContractConfigured("kub-testnet")
      ? withTimeout(fetchEvmPoolBalance("kub-testnet", "KUB"), 2500, null)
      : Promise.resolve(null),
    isEvmContractConfigured("kub-testnet")
      ? withTimeout(fetchEvmPoolBalance("kub-testnet", "USDT"), 2500, null)
      : Promise.resolve(null),
    isEvmContractConfigured("kub-mainnet")
      ? withTimeout(fetchEvmPoolBalance("kub-mainnet", "KUB"), 2500, null)
      : Promise.resolve(null),
    isEvmContractConfigured("kub-mainnet")
      ? withTimeout(fetchEvmPoolBalance("kub-mainnet", "USDT"), 2500, null)
      : Promise.resolve(null),
    isSolanaConfigured("solana-devnet")
      ? withTimeout(fetchSolanaPoolBalance("solana-devnet"), 2500, null)
      : Promise.resolve(null),
    isSolanaConfigured("solana-mainnet")
      ? withTimeout(fetchSolanaPoolBalance("solana-mainnet"), 2500, null)
      : Promise.resolve(null),
  ]);

  cachedPools = {
    kubTestnetTkub,
    kubTestnetUsdt,
    kubMainnetKub,
    kubMainnetUsdt,
    solanaDevnetUsdt,
    solanaMainnetUsdt,
    fetchedAt: now,
  };

  return cachedPools;
}

export async function GET() {
  await connection();
  const [stats, onChainPools] = await Promise.all([
    Promise.resolve(getSystemStatsSnapshot()),
    getOnChainPools(),
  ]);

  return NextResponse.json(
    {
      stats,
      onChainPools,
      openai: {
        configured: hasOpenAIKey(),
        model: OPENAI_MODEL,
      },
      updatedAt: Date.now(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
