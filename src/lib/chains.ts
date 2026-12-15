export type ChainKey =
  | "kub-testnet"
  | "kub-mainnet"
  | "solana-devnet"
  | "solana-mainnet";

export type ChainFamily = "evm" | "solana";

export type PaymentToken = "KUB" | "USDT";

export const ALL_CHAIN_KEYS: readonly ChainKey[] = [
  "kub-testnet",
  "kub-mainnet",
  "solana-devnet",
  "solana-mainnet",
] as const;

export const DEFAULT_CHAIN_KEY: ChainKey = "kub-testnet";

export interface ChainConfig {
  key: ChainKey;
  family: ChainFamily;
  label: string;
  shortLabel: string;
  isTestnet: boolean;
  chainId?: number; // EVM only
  chainIdHex?: string; // EVM only
  nativeSymbol: string;
  allowedTokens: readonly PaymentToken[];
  defaultToken: PaymentToken;
  rpcUrls: readonly string[];
  explorerBaseUrl: string;
  explorerName: string;
  explorerClusterParam?: string; // Solana devnet query param
  faucetUrl?: string;
}

const SOLANA_MAINNET_USDT_MINT_DEFAULT =
  "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB";

export const CHAIN_CONFIGS: Record<ChainKey, ChainConfig> = {
  "kub-testnet": {
    key: "kub-testnet",
    family: "evm",
    label: "KUB Testnet",
    shortLabel: "KUB Testnet",
    isTestnet: true,
    chainId: Number(process.env.NEXT_PUBLIC_KUB_CHAIN_ID || 25925),
    chainIdHex: `0x${Number(process.env.NEXT_PUBLIC_KUB_CHAIN_ID || 25925).toString(16)}`,
    nativeSymbol: "tKUB",
    allowedTokens: ["KUB", "USDT"],
    defaultToken: "KUB",
    rpcUrls: Array.from(
      new Set([
        "https://rpc-testnet.bitkubchain.io",
        process.env.NEXT_PUBLIC_KUB_RPC_URL || "https://rpc-testnet.kubchain.io",
      ])
    ),
    explorerBaseUrl: "https://testnet.kubscan.com",
    explorerName: "KUB Scan Testnet",
    faucetUrl: "https://faucet.kubchain.com/",
  },
  "kub-mainnet": {
    key: "kub-mainnet",
    family: "evm",
    label: "KUB Mainnet",
    shortLabel: "KUB Mainnet",
    isTestnet: false,
    chainId: 96,
    chainIdHex: "0x60",
    nativeSymbol: "KUB",
    allowedTokens: ["KUB", "USDT"],
    defaultToken: "KUB",
    rpcUrls: Array.from(
      new Set([
        process.env.NEXT_PUBLIC_KUB_MAINNET_RPC_URL || "https://rpc.kubchain.io",
        "https://rpc.bitkubchain.io",
      ])
    ),
    explorerBaseUrl: "https://kubscan.com",
    explorerName: "KUB Scan",
  },
  "solana-devnet": {
    key: "solana-devnet",
    family: "solana",
    label: "Solana Devnet",
    shortLabel: "Solana Devnet",
    isTestnet: true,
    nativeSymbol: "SOL",
    allowedTokens: ["USDT"],
    defaultToken: "USDT",
    rpcUrls: [
      process.env.NEXT_PUBLIC_SOLANA_DEVNET_RPC_URL ||
        "https://api.devnet.solana.com",
    ],
    explorerBaseUrl: "https://solscan.io",
    explorerName: "Solscan Devnet",
    explorerClusterParam: "?cluster=devnet",
    faucetUrl: "https://faucet.solana.com/",
  },
  "solana-mainnet": {
    key: "solana-mainnet",
    family: "solana",
    label: "Solana Mainnet",
    shortLabel: "Solana Mainnet",
    isTestnet: false,
    nativeSymbol: "SOL",
    allowedTokens: ["USDT"],
    defaultToken: "USDT",
    rpcUrls: [
      process.env.NEXT_PUBLIC_SOLANA_MAINNET_RPC_URL ||
        "https://api.mainnet-beta.solana.com",
    ],
    explorerBaseUrl: "https://solscan.io",
    explorerName: "Solscan",
  },
};

export function isValidChainKey(value: unknown): value is ChainKey {
  return (
    typeof value === "string" &&
    (ALL_CHAIN_KEYS as readonly string[]).includes(value)
  );
}

export function isValidPaymentToken(value: unknown): value is PaymentToken {
  return value === "KUB" || value === "USDT";
}

export function isTokenAllowedOnChain(
  chainKey: ChainKey,
  token: PaymentToken
): boolean {
  return CHAIN_CONFIGS[chainKey].allowedTokens.includes(token);
}

export function getDisplayCurrencySymbol(
  chainKey: ChainKey,
  token: PaymentToken
): string {
  if (token === "USDT") return "USDT";
  return CHAIN_CONFIGS[chainKey].nativeSymbol; // "tKUB" on testnet, "KUB" on mainnet
}

export function getExplorerTxUrl(chainKey: ChainKey, txHash: string): string {
  const cfg = CHAIN_CONFIGS[chainKey];
  const suffix = cfg.explorerClusterParam ?? "";
  return `${cfg.explorerBaseUrl}/tx/${txHash}${suffix}`;
}

export function getEvmContractAddress(chainKey: ChainKey): string {
  if (chainKey === "kub-mainnet") {
    return (process.env.NEXT_PUBLIC_KUB_MAINNET_CONTRACT_ADDRESS || "").trim();
  }
  return (
    process.env.NEXT_PUBLIC_KUB_TESTNET_CONTRACT_ADDRESS ||
    process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ||
    ""
  ).trim();
}

export function getEvmUsdtAddress(chainKey: ChainKey): string {
  if (chainKey === "kub-mainnet") {
    return (process.env.NEXT_PUBLIC_KUB_MAINNET_USDT_ADDRESS || "").trim();
  }
  return (process.env.NEXT_PUBLIC_KUB_TESTNET_USDT_ADDRESS || "").trim();
}

export function getSolanaUsdtMint(chainKey: ChainKey): string {
  if (chainKey === "solana-mainnet") {
    return (
      process.env.NEXT_PUBLIC_SOLANA_MAINNET_USDT_MINT ||
      SOLANA_MAINNET_USDT_MINT_DEFAULT
    ).trim();
  }
  return (process.env.NEXT_PUBLIC_SOLANA_DEVNET_USDT_MINT || "").trim();
}

export function getSolanaTreasuryAddress(chainKey: ChainKey): string {
  if (chainKey === "solana-mainnet") {
    return (
      process.env.NEXT_PUBLIC_SOLANA_MAINNET_TREASURY_ADDRESS ||
      process.env.NEXT_PUBLIC_SOLANA_TREASURY_ADDRESS ||
      ""
    ).trim();
  }
  return (
    process.env.NEXT_PUBLIC_SOLANA_DEVNET_TREASURY_ADDRESS ||
    process.env.NEXT_PUBLIC_SOLANA_TREASURY_ADDRESS ||
    ""
  ).trim();
}
