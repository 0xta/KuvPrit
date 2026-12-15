import {
  createPublicClient,
  createWalletClient,
  custom,
  defineChain,
  fallback,
  formatEther,
  formatUnits,
  http,
  isAddress,
  parseEther,
  decodeEventLog,
  type Address,
  type Chain,
  type Hex,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import {
  CHAIN_CONFIGS,
  getEvmContractAddress,
  getEvmUsdtAddress,
  getExplorerTxUrl,
  type ChainKey,
  type PaymentToken,
} from "./chains";

export const KUB_TESTNET_CHAIN_ID = CHAIN_CONFIGS["kub-testnet"].chainId!;
export const KUB_TESTNET_CHAIN_ID_HEX = CHAIN_CONFIGS["kub-testnet"].chainIdHex!;
export const KUB_TESTNET_RPC_URL = CHAIN_CONFIGS["kub-testnet"].rpcUrls[0];
export const KUB_TESTNET_EXPLORER_URL =
  CHAIN_CONFIGS["kub-testnet"].explorerBaseUrl;
export const KUB_FAUCET_URL = CHAIN_CONFIGS["kub-testnet"].faucetUrl!;

export const ENTRY_FEE_TKUB = "0.10";
export const ENTRY_FEE_WEI = parseEther(ENTRY_FEE_TKUB);

export const kubTestnet = defineChain({
  id: CHAIN_CONFIGS["kub-testnet"].chainId!,
  name: "KUB Testnet",
  nativeCurrency: { name: "tKUB", symbol: "tKUB", decimals: 18 },
  rpcUrls: {
    default: { http: [...CHAIN_CONFIGS["kub-testnet"].rpcUrls] },
  },
  blockExplorers: {
    default: {
      name: "KUB Scan Testnet",
      url: CHAIN_CONFIGS["kub-testnet"].explorerBaseUrl,
    },
  },
  testnet: true,
});

export const kubMainnet = defineChain({
  id: CHAIN_CONFIGS["kub-mainnet"].chainId!,
  name: "KUB Mainnet",
  nativeCurrency: { name: "KUB", symbol: "KUB", decimals: 18 },
  rpcUrls: {
    default: { http: [...CHAIN_CONFIGS["kub-mainnet"].rpcUrls] },
  },
  blockExplorers: {
    default: {
      name: "KUB Scan",
      url: CHAIN_CONFIGS["kub-mainnet"].explorerBaseUrl,
    },
  },
});

export function getViemChain(chainKey: ChainKey): Chain {
  return chainKey === "kub-mainnet" ? kubMainnet : kubTestnet;
}

export function isEvmContractConfigured(
  chainKey: ChainKey = "kub-testnet"
): boolean {
  return isAddress(getEvmContractAddress(chainKey));
}

export function isContractConfigured(): boolean {
  return isEvmContractConfigured("kub-testnet");
}

export const ERC20_ABI = [
  {
    type: "function",
    name: "balanceOf",
    inputs: [{ name: "account", type: "address", internalType: "address" }],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "decimals",
    inputs: [],
    outputs: [{ name: "", type: "uint8", internalType: "uint8" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "allowance",
    inputs: [
      { name: "owner", type: "address", internalType: "address" },
      { name: "spender", type: "address", internalType: "address" },
    ],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "approve",
    inputs: [
      { name: "spender", type: "address", internalType: "address" },
      { name: "amount", type: "uint256", internalType: "uint256" },
    ],
    outputs: [{ name: "", type: "bool", internalType: "bool" }],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "faucet",
    inputs: [],
    outputs: [],
    stateMutability: "nonpayable",
  },
] as const;

export const KUBPRIT_ABI = [
  {
    type: "constructor",
    inputs: [
      { name: "_gameMaster", type: "address", internalType: "address" },
      { name: "_usdtToken", type: "address", internalType: "address" },
      { name: "_usdtEntryFee", type: "uint256", internalType: "uint256" },
    ],
    stateMutability: "payable",
  },
  { type: "receive", stateMutability: "payable" },
  {
    type: "function",
    name: "ENTRY_FEE",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "usdtToken",
    inputs: [],
    outputs: [{ name: "", type: "address", internalType: "address" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "usdtEntryFee",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "sessions",
    inputs: [{ name: "", type: "address", internalType: "address" }],
    outputs: [
      { name: "active", type: "bool", internalType: "bool" },
      { name: "isUsdt", type: "bool", internalType: "bool" },
      { name: "startedAt", type: "uint256", internalType: "uint256" },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "startCase",
    inputs: [],
    outputs: [],
    stateMutability: "payable",
  },
  {
    type: "function",
    name: "startCaseWithUSDT",
    inputs: [],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "settleCase",
    inputs: [
      { name: "_player", type: "address", internalType: "address" },
      { name: "_won", type: "bool", internalType: "bool" },
      { name: "_questionsUsed", type: "uint8", internalType: "uint8" },
      { name: "_caseTitle", type: "string", internalType: "string" },
    ],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "getPoolBalance",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getUsdtPoolBalance",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "event",
    name: "CaseOpened",
    inputs: [
      { name: "player", type: "address", indexed: true, internalType: "address" },
      { name: "entryFee", type: "uint256", indexed: false, internalType: "uint256" },
      { name: "timestamp", type: "uint256", indexed: false, internalType: "uint256" },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "CaseOpenedWithToken",
    inputs: [
      { name: "player", type: "address", indexed: true, internalType: "address" },
      { name: "token", type: "address", indexed: true, internalType: "address" },
      { name: "entryFee", type: "uint256", indexed: false, internalType: "uint256" },
      { name: "timestamp", type: "uint256", indexed: false, internalType: "uint256" },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "CaseSettled",
    inputs: [
      { name: "player", type: "address", indexed: true, internalType: "address" },
      { name: "won", type: "bool", indexed: false, internalType: "bool" },
      { name: "questionsUsed", type: "uint8", indexed: false, internalType: "uint8" },
      { name: "rewardPaid", type: "uint256", indexed: false, internalType: "uint256" },
      { name: "isUsdt", type: "bool", indexed: false, internalType: "bool" },
      { name: "caseTitle", type: "string", indexed: false, internalType: "string" },
    ],
    anonymous: false,
  },
] as const;

export function getEvmPublicClient(chainKey: ChainKey = "kub-testnet") {
  const cfg = CHAIN_CONFIGS[chainKey];
  const chain = getViemChain(chainKey);
  return createPublicClient({
    chain,
    transport: fallback(
      cfg.rpcUrls.map((url) => http(url, { timeout: 6_000 })),
      { rank: false }
    ),
  });
}

export function getPublicClient() {
  return getEvmPublicClient("kub-testnet");
}

export function getKubScanTxUrl(
  txHash: string,
  chainKey: ChainKey = "kub-testnet"
): string {
  return getExplorerTxUrl(chainKey, txHash);
}

export function getRewardForQuestions(questionsUsed: number): number {
  if (questionsUsed <= 1) return 0.3;
  if (questionsUsed === 2) return 0.25;
  if (questionsUsed === 3) return 0.2;
  return 0.15;
}

export function getDetectiveTitle(won: boolean, questionsUsed: number): string {
  if (!won) return "เหยื่อการละครแก๊งออฟฟิศ";
  if (questionsUsed <= 1) return "โคนันกลับชาติมาเกิด";
  if (questionsUsed === 2) return "หัวหน้าแผนกตาทิพย์";
  if (questionsUsed === 3) return "นักสืบสายชัวร์";
  return "มือปราบเพลย์เซฟ";
}

export interface EthereumProvider {
  isMetaMask?: boolean;
  providers?: EthereumProvider[];
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
}

interface EIP6963AnnounceEvent extends Event {
  detail?: {
    info?: { name?: string; rdns?: string };
    provider?: EthereumProvider;
  };
}

let cachedEip6963Provider: EthereumProvider | null = null;
let eip6963ListenerAttached = false;

function initEip6963Discovery() {
  if (typeof window === "undefined" || eip6963ListenerAttached) return;
  eip6963ListenerAttached = true;
  window.addEventListener("eip6963:announceProvider", (event: Event) => {
    const detail = (event as EIP6963AnnounceEvent).detail;
    if (!detail?.provider) return;
    if (
      !cachedEip6963Provider ||
      detail.info?.rdns === "io.metamask" ||
      detail.provider.isMetaMask
    ) {
      cachedEip6963Provider = detail.provider;
    }
  });
  window.dispatchEvent(new Event("eip6963:requestProvider"));
}

export function getInjectedEthereum(): EthereumProvider | null {
  if (typeof window === "undefined") return null;
  initEip6963Discovery();

  const win = window as unknown as { ethereum?: EthereumProvider };
  if (win.ethereum?.providers && Array.isArray(win.ethereum.providers)) {
    const metaMask = win.ethereum.providers.find((p) => p.isMetaMask);
    if (metaMask) return metaMask;
    if (win.ethereum.providers.length > 0) return win.ethereum.providers[0];
  }
  if (win.ethereum) return win.ethereum;
  if (cachedEip6963Provider) return cachedEip6963Provider;
  return null;
}

export function extractWalletErrorMessage(
  err: unknown,
  fallbackMsg = "ไม่สามารถเชื่อมต่อกระเป๋าเงินได้"
): string {
  if (!err) return fallbackMsg;
  const obj = err as {
    code?: number;
    message?: string;
    shortMessage?: string;
    data?: { originalError?: { code?: number; message?: string } };
  };

  const code = obj.code ?? obj.data?.originalError?.code;
  if (code === 4001) {
    return "คุณยกเลิกคำขอในกระเป๋าเงิน (กดเชื่อมต่อใหม่อีกครั้งได้เลย)";
  }
  if (code === -32002) {
    return "มีหน้าต่างกระเป๋าเงินค้างรอการยืนยันอยู่ กรุณาคลิกไอคอนกระเป๋าบนแถบเบราว์เซอร์";
  }

  const msg = obj.shortMessage || obj.message || obj.data?.originalError?.message;
  if (typeof msg === "string" && msg.trim()) {
    return msg.trim();
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallbackMsg;
}

async function resolveHealthyEvmRpcUrl(chainKey: ChainKey): Promise<string> {
  const cfg = CHAIN_CONFIGS[chainKey];
  for (const url of cfg.rpcUrls) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: 1,
            method: "eth_chainId",
            params: [],
          }),
          signal: controller.signal,
        });
        if (res.ok) return url;
      } finally {
        clearTimeout(timer);
      }
    } catch {
      // Try next RPC
    }
  }
  return cfg.rpcUrls[0];
}

function isUnrecognizedChainError(err: unknown): boolean {
  const obj = err as {
    code?: number;
    message?: string;
    data?: { originalError?: { code?: number; message?: string } };
    cause?: { code?: number; message?: string };
  };
  const codes = [obj?.code, obj?.data?.originalError?.code, obj?.cause?.code];
  if (codes.includes(4902) || codes.includes(-32603)) return true;
  const combinedMsg = [
    obj?.message,
    obj?.data?.originalError?.message,
    obj?.cause?.message,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return (
    combinedMsg.includes("unrecognized chain") ||
    combinedMsg.includes("4902") ||
    combinedMsg.includes("try adding the chain")
  );
}

/**
 * Switch MetaMask / EVM wallet to the requested KUB chain (Testnet 25925 or Mainnet 96).
 */
export async function ensureEvmChain(
  chainKey: ChainKey = "kub-testnet"
): Promise<void> {
  const cfg = CHAIN_CONFIGS[chainKey];
  if (cfg.family !== "evm" || !cfg.chainId || !cfg.chainIdHex) {
    throw new Error("Chain ที่เลือกไม่ใช่ EVM");
  }

  const ethereum = getInjectedEthereum();
  if (!ethereum) {
    throw new Error("ไม่พบกระเป๋า MetaMask หรือ EVM Wallet ในเบราว์เซอร์");
  }

  try {
    const currentChainId = (await ethereum.request({
      method: "eth_chainId",
    })) as string;
    if (
      typeof currentChainId === "string" &&
      parseInt(currentChainId, 16) === cfg.chainId
    ) {
      return;
    }
  } catch {
    // Proceed to switch
  }

  try {
    await ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: cfg.chainIdHex }],
    });
  } catch (err: unknown) {
    if (isUnrecognizedChainError(err)) {
      const healthyRpc = await resolveHealthyEvmRpcUrl(chainKey);
      await ethereum.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: cfg.chainIdHex,
            chainName: cfg.label,
            nativeCurrency: {
              name: cfg.nativeSymbol,
              symbol: cfg.nativeSymbol,
              decimals: 18,
            },
            rpcUrls: [healthyRpc],
            blockExplorerUrls: [cfg.explorerBaseUrl],
          },
        ],
      });
    } else {
      throw err;
    }
  }
}

export async function ensureKubTestnetChain(): Promise<void> {
  return ensureEvmChain("kub-testnet");
}

async function readNativeBalanceSafely(
  ethereum: EthereumProvider,
  chainKey: ChainKey,
  address: Address
): Promise<string> {
  try {
    const hexBal = (await ethereum.request({
      method: "eth_getBalance",
      params: [address, "latest"],
    })) as Hex;
    if (typeof hexBal === "string" && hexBal.startsWith("0x")) {
      return Number(formatEther(BigInt(hexBal))).toFixed(4);
    }
  } catch {
    // Fallback to publicClient
  }

  try {
    const publicClient = getEvmPublicClient(chainKey);
    const balanceWei = await publicClient.getBalance({ address });
    return Number(formatEther(balanceWei)).toFixed(4);
  } catch {
    return "0.0000";
  }
}

export async function readEvmUsdtBalance(
  chainKey: ChainKey,
  address: Address
): Promise<string | null> {
  const usdtAddr = getEvmUsdtAddress(chainKey);
  if (!isAddress(usdtAddr)) return null;
  try {
    const publicClient = getEvmPublicClient(chainKey);
    const [rawBal, decimals] = await Promise.all([
      publicClient.readContract({
        address: usdtAddr,
        abi: ERC20_ABI,
        functionName: "balanceOf",
        args: [address],
      }),
      publicClient.readContract({
        address: usdtAddr,
        abi: ERC20_ABI,
        functionName: "decimals",
      }),
    ]);
    return Number(formatUnits(rawBal, decimals)).toFixed(2);
  } catch {
    return null;
  }
}

export async function getConnectedEvmWallet(
  chainKey: ChainKey = "kub-testnet"
): Promise<{
  address: Address;
  balanceTkub: string;
  usdtBalance: string | null;
} | null> {
  const ethereum = getInjectedEthereum();
  if (!ethereum) return null;
  try {
    const accounts = (await ethereum.request({
      method: "eth_accounts",
    })) as Address[];
    if (!accounts || accounts.length === 0) return null;
    const address = accounts[0];
    const [balanceTkub, usdtBalance] = await Promise.all([
      readNativeBalanceSafely(ethereum, chainKey, address),
      readEvmUsdtBalance(chainKey, address),
    ]);
    return { address, balanceTkub, usdtBalance };
  } catch {
    return null;
  }
}

export async function getConnectedKubWallet() {
  return getConnectedEvmWallet("kub-testnet");
}

export async function connectEvmWallet(
  chainKey: ChainKey = "kub-testnet"
): Promise<{
  address: Address;
  balanceTkub: string;
  usdtBalance: string | null;
  chainWarning?: string;
}> {
  const ethereum = getInjectedEthereum();
  if (!ethereum) {
    throw new Error(
      "ไม่พบกระเป๋า MetaMask / EVM Wallet ในเบราว์เซอร์นี้ กรุณาติดตั้ง MetaMask Extension ก่อนเชื่อมต่อ"
    );
  }

  const accounts = (await ethereum.request({
    method: "eth_requestAccounts",
  })) as Address[];

  if (!accounts || accounts.length === 0) {
    throw new Error("ผู้ใช้ยกเลิกการเชื่อมต่อกระเป๋า");
  }

  const cfg = CHAIN_CONFIGS[chainKey];
  let chainWarning: string | undefined;
  try {
    await ensureEvmChain(chainKey);
  } catch (chainErr) {
    chainWarning = `เชื่อมต่อกระเป๋าแล้ว แต่ยังสลับเชนไป ${cfg.label} (Chain ID ${cfg.chainId}) ไม่สำเร็จ: ${extractWalletErrorMessage(chainErr)}`;
  }

  const address = accounts[0];
  const [balanceTkub, usdtBalance] = await Promise.all([
    readNativeBalanceSafely(ethereum, chainKey, address),
    readEvmUsdtBalance(chainKey, address),
  ]);

  return {
    address,
    balanceTkub,
    usdtBalance,
    chainWarning,
  };
}

export async function connectKubWallet() {
  return connectEvmWallet("kub-testnet");
}

export async function fetchEvmPoolBalance(
  chainKey: ChainKey,
  token: PaymentToken
): Promise<string | null> {
  const contractAddr = getEvmContractAddress(chainKey);
  if (!isAddress(contractAddr)) return null;
  try {
    const publicClient = getEvmPublicClient(chainKey);
    if (token === "USDT") {
      const [rawUsdt, usdtTokenAddr] = await Promise.all([
        publicClient.readContract({
          address: contractAddr,
          abi: KUBPRIT_ABI,
          functionName: "getUsdtPoolBalance",
        }),
        publicClient.readContract({
          address: contractAddr,
          abi: KUBPRIT_ABI,
          functionName: "usdtToken",
        }),
      ]);
      let decimals = 6;
      if (isAddress(usdtTokenAddr) && usdtTokenAddr !== "0x0000000000000000000000000000000000000000") {
        decimals = await publicClient
          .readContract({
            address: usdtTokenAddr,
            abi: ERC20_ABI,
            functionName: "decimals",
          })
          .catch(() => 6);
      }
      return Number(formatUnits(rawUsdt, decimals)).toFixed(2);
    }

    const balanceWei = await publicClient.readContract({
      address: contractAddr,
      abi: KUBPRIT_ABI,
      functionName: "getPoolBalance",
    });
    return Number(formatEther(balanceWei)).toFixed(2);
  } catch {
    return null;
  }
}

export async function fetchBountyPoolBalance(): Promise<string | null> {
  return fetchEvmPoolBalance("kub-testnet", "KUB");
}

/**
 * Client-side: Pay entry fee on KUB Testnet or KUB Mainnet using Native KUB/tKUB or ERC-20 USDT.
 * Always uses legacy gasPrice (KUB Chain does not support EIP-1559).
 */
export async function payStartCaseEvm(params: {
  chainKey: ChainKey;
  token: PaymentToken;
  playerAddress: Address;
  onStepMessage?: (msg: string) => void;
}): Promise<Hex> {
  const { chainKey, token, playerAddress, onStepMessage } = params;
  const cfg = CHAIN_CONFIGS[chainKey];
  const contractAddr = getEvmContractAddress(chainKey);

  if (!isAddress(contractAddr)) {
    throw new Error(
      `ยังไม่ได้ตั้งค่า Smart Contract Address สำหรับ ${cfg.label} กรุณาเล่นในโหมดซ้อมมือฟรี หรือตั้งค่าใน .env.local ก่อน`
    );
  }

  const ethereum = getInjectedEthereum();
  if (!ethereum) {
    throw new Error("ไม่พบ MetaMask / EVM Wallet");
  }

  await ensureEvmChain(chainKey);

  const publicClient = getEvmPublicClient(chainKey);
  const walletClient = createWalletClient({
    account: playerAddress,
    chain: getViemChain(chainKey),
    transport: custom(ethereum),
  });

  const gasPrice = await publicClient.getGasPrice();

  if (token === "USDT") {
    const [onChainUsdtAddr, usdtEntryFee] = await Promise.all([
      publicClient.readContract({
        address: contractAddr,
        abi: KUBPRIT_ABI,
        functionName: "usdtToken",
      }),
      publicClient.readContract({
        address: contractAddr,
        abi: KUBPRIT_ABI,
        functionName: "usdtEntryFee",
      }),
    ]);

    const usdtAddr =
      isAddress(onChainUsdtAddr) &&
      onChainUsdtAddr !== "0x0000000000000000000000000000000000000000"
        ? onChainUsdtAddr
        : (getEvmUsdtAddress(chainKey) as Address);

    if (!isAddress(usdtAddr) || usdtEntryFee === BigInt(0)) {
      throw new Error(
        `Smart Contract บน ${cfg.label} ยังไม่ได้ตั้งค่าเหรียญ USDT (setUsdtConfig)`
      );
    }

    // Step 1: Check ERC-20 allowance and approve if needed
    const allowance = await publicClient.readContract({
      address: usdtAddr,
      abi: ERC20_ABI,
      functionName: "allowance",
      args: [playerAddress, contractAddr],
    });

    if (allowance < usdtEntryFee) {
      onStepMessage?.("ขั้นตอน 1/2: กรุณากดยืนยันอนุมัติใช้เหรียญ USDT (Approve)...");
      const approveHash = await walletClient.writeContract({
        address: usdtAddr,
        abi: ERC20_ABI,
        functionName: "approve",
        args: [contractAddr, usdtEntryFee],
        gasPrice,
        type: "legacy",
      });
      await publicClient.waitForTransactionReceipt({
        hash: approveHash,
        timeout: 60_000,
      });
    }

    onStepMessage?.("ขั้นตอน 2/2: กรุณากดยืนยันจ่าย 0.10 USDT เปิดสำนวนคดี...");
    const txHash = await walletClient.writeContract({
      address: contractAddr,
      abi: KUBPRIT_ABI,
      functionName: "startCaseWithUSDT",
      gasPrice,
      type: "legacy",
    });

    const receipt = await publicClient.waitForTransactionReceipt({
      hash: txHash,
      timeout: 60_000,
    });
    if (receipt.status !== "success") {
      throw new Error(`ธุรกรรม startCaseWithUSDT ล้มเหลวบน ${cfg.label}`);
    }
    return txHash;
  }

  // Native KUB / tKUB payment
  onStepMessage?.(
    `กรุณากดยืนยันการจ่ายค่าเปิดสำนวน 0.10 ${cfg.nativeSymbol} ในกระเป๋า...`
  );
  const txHash = await walletClient.writeContract({
    address: contractAddr,
    abi: KUBPRIT_ABI,
    functionName: "startCase",
    value: ENTRY_FEE_WEI,
    gasPrice,
    type: "legacy",
  });

  const receipt = await publicClient.waitForTransactionReceipt({
    hash: txHash,
    timeout: 60_000,
  });

  if (receipt.status !== "success") {
    throw new Error(`ธุรกรรม startCase ล้มเหลวบน ${cfg.label}`);
  }

  return txHash;
}

export async function payStartCaseOnChain(playerAddress: Address): Promise<Hex> {
  return payStartCaseEvm({
    chainKey: "kub-testnet",
    token: "KUB",
    playerAddress,
  });
}

/**
 * Client-side: Call MockUSDT.faucet() on KUB Testnet to mint 100 free Test USDT for testing!
 */
export async function claimKubTestnetUsdtFaucet(
  playerAddress: Address
): Promise<Hex> {
  const usdtAddr = getEvmUsdtAddress("kub-testnet");
  if (!isAddress(usdtAddr)) {
    throw new Error("ยังไม่ได้ตั้งค่า NEXT_PUBLIC_KUB_TESTNET_USDT_ADDRESS");
  }
  const ethereum = getInjectedEthereum();
  if (!ethereum) {
    throw new Error("ไม่พบ MetaMask / EVM Wallet");
  }
  await ensureEvmChain("kub-testnet");

  const publicClient = getEvmPublicClient("kub-testnet");
  const walletClient = createWalletClient({
    account: playerAddress,
    chain: kubTestnet,
    transport: custom(ethereum),
  });

  const gasPrice = await publicClient.getGasPrice();
  const txHash = await walletClient.writeContract({
    address: usdtAddr,
    abi: ERC20_ABI,
    functionName: "faucet",
    gasPrice,
    type: "legacy",
  });

  await publicClient.waitForTransactionReceipt({ hash: txHash, timeout: 60_000 });
  return txHash;
}

/**
 * Server-side: Verify entry tx succeeded on KUB Testnet or KUB Mainnet for KUB or USDT.
 */
export async function verifyEvmEntryTx(params: {
  chainKey: ChainKey;
  token: PaymentToken;
  txHash: Hex;
  expectedPlayer: Address;
}): Promise<{ valid: boolean; reason?: string }> {
  const { chainKey, token, txHash, expectedPlayer } = params;
  const contractAddr = getEvmContractAddress(chainKey);
  if (!isAddress(contractAddr)) {
    return {
      valid: false,
      reason: `Contract address not configured for ${chainKey}`,
    };
  }

  try {
    const publicClient = getEvmPublicClient(chainKey);
    const receipt = await publicClient.getTransactionReceipt({ hash: txHash });

    if (receipt.status !== "success") {
      return { valid: false, reason: "Transaction did not succeed" };
    }

    if (receipt.to?.toLowerCase() !== contractAddr.toLowerCase()) {
      return {
        valid: false,
        reason: "Transaction target does not match KUBpritBountyArcade contract",
      };
    }

    const expectedEvent =
      token === "USDT" ? "CaseOpenedWithToken" : "CaseOpened";

    for (const log of receipt.logs) {
      if (log.address.toLowerCase() !== contractAddr.toLowerCase()) continue;
      try {
        const decoded = decodeEventLog({
          abi: KUBPRIT_ABI,
          data: log.data,
          topics: log.topics,
        });
        if (decoded.eventName === expectedEvent) {
          const player = decoded.args.player;
          if (player.toLowerCase() === expectedPlayer.toLowerCase()) {
            return { valid: true };
          }
        }
      } catch {
        // Ignore unrelated logs
      }
    }

    return {
      valid: false,
      reason: `${expectedEvent} event for this player was not found in transaction`,
    };
  } catch (error) {
    return {
      valid: false,
      reason: extractWalletErrorMessage(error, "Failed to verify entry tx"),
    };
  }
}

export async function verifyEntryTxOnChain(
  txHash: Hex,
  expectedPlayer: Address
) {
  return verifyEvmEntryTx({
    chainKey: "kub-testnet",
    token: "KUB",
    txHash,
    expectedPlayer,
  });
}

/**
 * Server-side: Backend gameMaster settles the case on KUB Testnet or KUB Mainnet (KUB or USDT).
 */
export async function settleEvmCaseOnChain(params: {
  chainKey: ChainKey;
  playerAddress: Address;
  won: boolean;
  questionsUsed: number;
  caseTitle: string;
}): Promise<{ txHash: Hex | null; error?: string }> {
  const { chainKey, playerAddress, won, questionsUsed, caseTitle } = params;
  const contractAddr = getEvmContractAddress(chainKey);
  const rawKey = process.env.GAME_MASTER_PRIVATE_KEY?.trim();

  if (
    !isAddress(contractAddr) ||
    !rawKey ||
    rawKey === "0xYourBackendGameMasterPrivateKeyHere"
  ) {
    return {
      txHash: null,
      error: `On-chain settlement skipped (${chainKey} contract or gameMaster key missing)`,
    };
  }

  try {
    const privateKey = (rawKey.startsWith("0x") ? rawKey : `0x${rawKey}`) as Hex;
    const account = privateKeyToAccount(privateKey);
    const cfg = CHAIN_CONFIGS[chainKey];
    const publicClient = getEvmPublicClient(chainKey);
    const walletClient = createWalletClient({
      account,
      chain: getViemChain(chainKey),
      transport: fallback(
        cfg.rpcUrls.map((url) => http(url, { timeout: 10_000 })),
        { rank: false }
      ),
    });

    const gasPrice = await publicClient.getGasPrice();

    const txHash = await walletClient.writeContract({
      address: contractAddr,
      abi: KUBPRIT_ABI,
      functionName: "settleCase",
      args: [playerAddress, won, questionsUsed, caseTitle.slice(0, 120)],
      gasPrice,
      type: "legacy",
    });

    await publicClient.waitForTransactionReceipt({
      hash: txHash,
      timeout: 60_000,
    });

    return { txHash };
  } catch (error) {
    return {
      txHash: null,
      error: extractWalletErrorMessage(error, "Failed to settle on-chain"),
    };
  }
}

export async function settleCaseOnChain(params: {
  playerAddress: Address;
  won: boolean;
  questionsUsed: number;
  caseTitle: string;
}) {
  return settleEvmCaseOnChain({
    chainKey: "kub-testnet",
    ...params,
  });
}
