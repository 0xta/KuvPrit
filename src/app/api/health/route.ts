import { connection, NextResponse } from "next/server";
import {
  CHAIN_CONFIGS,
  getEvmUsdtAddress,
  getSolanaUsdtMint,
} from "@/lib/chains";
import { isEvmContractConfigured } from "@/lib/kubchain";
import { hasOpenAIKey, OPENAI_MODEL, OPENAI_TTS_MODEL } from "@/lib/openai";
import { isBlobConfigured } from "@/lib/blobStore";
import { isRedisConfigured } from "@/lib/redis";
import { isSolanaConfigured } from "@/lib/solana";

export async function GET() {
  await connection();
  return NextResponse.json({
    status: "ok",
    openai: {
      configured: hasOpenAIKey(),
      model: OPENAI_MODEL,
      ttsModel: OPENAI_TTS_MODEL,
      customBaseUrl: Boolean(process.env.OPENAI_BASE_URL?.trim()),
      ttsEnabled: process.env.ENABLE_OPENAI_TTS === "true",
    },
    elevenlabs: {
      enabled: false,
      note: "Skipped for text-first testing phase",
    },
    storage: {
      mode: isRedisConfigured()
        ? "upstash-redis"
        : isBlobConfigured()
          ? "vercel-blob"
          : "memory+stateless-fallback",
      redisConfigured: isRedisConfigured(),
      blobConfigured: isBlobConfigured(),
    },
    kubChain: {
      chainId: CHAIN_CONFIGS["kub-testnet"].chainId,
      rpcUrl: CHAIN_CONFIGS["kub-testnet"].rpcUrls[0],
      contractConfigured: isEvmContractConfigured("kub-testnet"),
    },
    networks: {
      "kub-testnet": {
        chainId: CHAIN_CONFIGS["kub-testnet"].chainId,
        allowedTokens: CHAIN_CONFIGS["kub-testnet"].allowedTokens,
        contractConfigured: isEvmContractConfigured("kub-testnet"),
        usdtConfigured: Boolean(getEvmUsdtAddress("kub-testnet")),
      },
      "kub-mainnet": {
        chainId: CHAIN_CONFIGS["kub-mainnet"].chainId,
        allowedTokens: CHAIN_CONFIGS["kub-mainnet"].allowedTokens,
        contractConfigured: isEvmContractConfigured("kub-mainnet"),
        usdtConfigured: Boolean(getEvmUsdtAddress("kub-mainnet")),
      },
      "solana-devnet": {
        allowedTokens: CHAIN_CONFIGS["solana-devnet"].allowedTokens,
        usdtMintConfigured: Boolean(getSolanaUsdtMint("solana-devnet")),
        configured: isSolanaConfigured("solana-devnet"),
      },
      "solana-mainnet": {
        allowedTokens: CHAIN_CONFIGS["solana-mainnet"].allowedTokens,
        usdtMint: getSolanaUsdtMint("solana-mainnet"),
        configured: isSolanaConfigured("solana-mainnet"),
      },
    },
  });
}
