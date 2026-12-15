import {
  Connection,
  Keypair,
  PublicKey,
  Transaction,
  sendAndConfirmTransaction,
} from "@solana/web3.js";
import {
  createAssociatedTokenAccountIdempotentInstruction,
  createTransferCheckedInstruction,
  getAssociatedTokenAddress,
  getMint,
} from "@solana/spl-token";
import {
  CHAIN_CONFIGS,
  getSolanaTreasuryAddress,
  getSolanaUsdtMint,
  type ChainKey,
} from "./chains";
import { getRewardForQuestions } from "./kubchain";

export const SOLANA_USDT_ENTRY_AMOUNT = 0.1;

export interface SolanaWalletProvider {
  isPhantom?: boolean;
  isSolflare?: boolean;
  publicKey?: { toBase58: () => string } | null;
  connect: (opts?: { onlyIfTrusted?: boolean }) => Promise<{
    publicKey: { toBase58: () => string };
  }>;
  disconnect?: () => Promise<void>;
  signAndSendTransaction?: (
    tx: Transaction
  ) => Promise<{ signature: string } | string>;
  signTransaction?: (tx: Transaction) => Promise<Transaction>;
  on?: (event: string, cb: (...args: unknown[]) => void) => void;
  off?: (event: string, cb: (...args: unknown[]) => void) => void;
}

export function getInjectedSolanaProvider(): SolanaWalletProvider | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    phantom?: { solana?: SolanaWalletProvider };
    solflare?: SolanaWalletProvider;
    backpack?: SolanaWalletProvider;
    solana?: SolanaWalletProvider;
  };
  return (
    win.phantom?.solana ||
    win.solflare ||
    win.backpack ||
    win.solana ||
    null
  );
}

export function isValidSolanaAddress(value: string): boolean {
  try {
    new PublicKey(value);
    return true;
  } catch {
    return false;
  }
}

export function getSolanaConnection(chainKey: ChainKey): Connection {
  const cfg = CHAIN_CONFIGS[chainKey];
  return new Connection(cfg.rpcUrls[0], "confirmed");
}

export function isSolanaConfigured(chainKey: ChainKey): boolean {
  const mint = getSolanaUsdtMint(chainKey);
  const treasury = getSolanaTreasuryAddress(chainKey);
  return isValidSolanaAddress(mint) && isValidSolanaAddress(treasury);
}

export async function readSolanaUsdtBalance(
  chainKey: ChainKey,
  ownerAddress: string
): Promise<string | null> {
  const mintStr = getSolanaUsdtMint(chainKey);
  if (!isValidSolanaAddress(mintStr) || !isValidSolanaAddress(ownerAddress)) {
    return null;
  }
  try {
    const connection = getSolanaConnection(chainKey);
    const ownerPk = new PublicKey(ownerAddress);
    const mintPk = new PublicKey(mintStr);
    const ata = await getAssociatedTokenAddress(mintPk, ownerPk);
    const bal = await connection.getTokenAccountBalance(ata);
    const uiAmount = bal.value.uiAmount ?? 0;
    return uiAmount.toFixed(2);
  } catch {
    return "0.00";
  }
}

export async function fetchSolanaPoolBalance(
  chainKey: ChainKey
): Promise<string | null> {
  const treasury = getSolanaTreasuryAddress(chainKey);
  if (!isValidSolanaAddress(treasury)) return null;
  return readSolanaUsdtBalance(chainKey, treasury);
}

export async function getConnectedSolanaWallet(
  chainKey: ChainKey
): Promise<{
  address: string;
  usdtBalance: string | null;
} | null> {
  const provider = getInjectedSolanaProvider();
  if (!provider) return null;
  try {
    const existingPk = provider.publicKey?.toBase58();
    if (existingPk) {
      const usdtBalance = await readSolanaUsdtBalance(chainKey, existingPk);
      return { address: existingPk, usdtBalance };
    }
    const res = await provider.connect({ onlyIfTrusted: true });
    const address = res.publicKey.toBase58();
    const usdtBalance = await readSolanaUsdtBalance(chainKey, address);
    return { address, usdtBalance };
  } catch {
    return null;
  }
}

export async function connectSolanaWallet(
  chainKey: ChainKey
): Promise<{
  address: string;
  usdtBalance: string | null;
}> {
  const provider = getInjectedSolanaProvider();
  if (!provider) {
    throw new Error(
      "ไม่พบกระเป๋า Solana (Phantom / Solflare / Backpack) ในเบราว์เซอร์ กรุณาติดตั้ง Phantom Extension ก่อนเชื่อมต่อ"
    );
  }

  const res = await provider.connect();
  const address = res.publicKey.toBase58();
  const usdtBalance = await readSolanaUsdtBalance(chainKey, address);
  return { address, usdtBalance };
}

/**
 * Client-side: Transfer 0.10 SPL USDT from player's wallet to Solana Treasury ATA.
 */
export async function payStartCaseSolana(params: {
  chainKey: ChainKey;
  playerAddress: string;
  onStepMessage?: (msg: string) => void;
}): Promise<string> {
  const { chainKey, playerAddress, onStepMessage } = params;
  const cfg = CHAIN_CONFIGS[chainKey];
  const mintStr = getSolanaUsdtMint(chainKey);
  const treasuryStr = getSolanaTreasuryAddress(chainKey);

  if (!isValidSolanaAddress(mintStr) || !isValidSolanaAddress(treasuryStr)) {
    throw new Error(
      `ยังไม่ได้ตั้งค่า USDT Mint หรือ Treasury Address สำหรับ ${cfg.label} กรุณาเล่นในโหมดซ้อมมือฟรี หรือตั้งค่าใน .env.local ก่อน`
    );
  }

  const provider = getInjectedSolanaProvider();
  if (!provider) {
    throw new Error("ไม่พบกระเป๋า Phantom / Solflare ในเบราว์เซอร์");
  }

  const connection = getSolanaConnection(chainKey);
  const payerPk = new PublicKey(playerAddress);
  const mintPk = new PublicKey(mintStr);
  const treasuryPk = new PublicKey(treasuryStr);

  onStepMessage?.("กำลังเตรียมธุรกรรมโอน 0.10 USDT (SPL) บน Solana...");
  const mintInfo = await getMint(connection, mintPk);
  const decimals = mintInfo.decimals;
  const amountRaw = BigInt(
    Math.round(SOLANA_USDT_ENTRY_AMOUNT * 10 ** decimals)
  );

  const fromAta = await getAssociatedTokenAddress(mintPk, payerPk);
  const toAta = await getAssociatedTokenAddress(mintPk, treasuryPk);

  const tx = new Transaction();
  // Ensure treasury ATA exists (idempotent)
  tx.add(
    createAssociatedTokenAccountIdempotentInstruction(
      payerPk,
      toAta,
      treasuryPk,
      mintPk
    )
  );
  tx.add(
    createTransferCheckedInstruction(
      fromAta,
      mintPk,
      toAta,
      payerPk,
      amountRaw,
      decimals
    )
  );

  const { blockhash, lastValidBlockHeight } =
    await connection.getLatestBlockhash("confirmed");
  tx.recentBlockhash = blockhash;
  tx.feePayer = payerPk;

  onStepMessage?.(
    `กรุณากดยืนยันการโอน 0.10 USDT ในกระเป๋า Solana (${cfg.label})...`
  );

  let signature: string;
  if (provider.signAndSendTransaction) {
    const result = await provider.signAndSendTransaction(tx);
    signature = typeof result === "string" ? result : result.signature;
  } else if (provider.signTransaction) {
    const signed = await provider.signTransaction(tx);
    signature = await connection.sendRawTransaction(signed.serialize());
  } else {
    throw new Error("กระเป๋า Solana นี้ไม่รองรับการเซ็นธุรกรรม");
  }

  onStepMessage?.("กำลังรอยืนยันธุรกรรมบนเครือข่าย Solana...");
  await connection.confirmTransaction(
    { signature, blockhash, lastValidBlockHeight },
    "confirmed"
  );

  return signature;
}

/**
 * Server-side: Verify a confirmed SPL USDT entry transfer of >= 0.10 USDT to Treasury ATA.
 */
export async function verifySolanaEntryTx(params: {
  chainKey: ChainKey;
  signature: string;
  expectedPlayer: string;
}): Promise<{ valid: boolean; reason?: string }> {
  const { chainKey, signature, expectedPlayer } = params;
  const mintStr = getSolanaUsdtMint(chainKey);
  const treasuryStr = getSolanaTreasuryAddress(chainKey);

  if (!isValidSolanaAddress(mintStr) || !isValidSolanaAddress(treasuryStr)) {
    return {
      valid: false,
      reason: `Solana USDT Mint or Treasury not configured for ${chainKey}`,
    };
  }
  if (!isValidSolanaAddress(expectedPlayer)) {
    return { valid: false, reason: "Invalid Solana player public key" };
  }

  try {
    const connection = getSolanaConnection(chainKey);
    const parsedTx = await connection.getParsedTransaction(signature, {
      commitment: "confirmed",
      maxSupportedTransactionVersion: 0,
    });

    if (!parsedTx) {
      return {
        valid: false,
        reason: "Transaction not found or not confirmed yet on Solana",
      };
    }

    if (parsedTx.meta?.err) {
      return { valid: false, reason: "Solana transaction failed on-chain" };
    }

    const mintPk = new PublicKey(mintStr);
    const treasuryPk = new PublicKey(treasuryStr);
    const expectedToAta = (
      await getAssociatedTokenAddress(mintPk, treasuryPk)
    ).toBase58();

    const instructions = parsedTx.transaction.message.instructions;
    for (const ix of instructions) {
      if (!("parsed" in ix) || !ix.parsed) continue;
      const parsed = ix.parsed as {
        type?: string;
        info?: {
          authority?: string;
          destination?: string;
          mint?: string;
          tokenAmount?: { uiAmount?: number };
          amount?: string;
        };
      };

      if (
        (parsed.type === "transferChecked" || parsed.type === "transfer") &&
        parsed.info
      ) {
        const destMatch = parsed.info.destination === expectedToAta;
        const authMatch = parsed.info.authority === expectedPlayer;
        const mintMatch = !parsed.info.mint || parsed.info.mint === mintStr;
        const uiAmt =
          parsed.info.tokenAmount?.uiAmount ??
          (parsed.info.amount ? Number(parsed.info.amount) / 1e6 : 0);

        if (destMatch && authMatch && mintMatch && uiAmt >= SOLANA_USDT_ENTRY_AMOUNT - 0.0001) {
          return { valid: true };
        }
      }
    }

    return {
      valid: false,
      reason: "Valid 0.10 SPL USDT transfer to Treasury was not found in signature",
    };
  } catch (err) {
    return {
      valid: false,
      reason:
        err instanceof Error ? err.message : "Failed to verify Solana signature",
    };
  }
}

function loadSolanaGameMasterKeypair(): Keypair | null {
  const raw = process.env.SOLANA_GAME_MASTER_SECRET_KEY?.trim();
  if (!raw) return null;
  try {
    if (raw.startsWith("[")) {
      const arr = JSON.parse(raw) as number[];
      return Keypair.fromSecretKey(Uint8Array.from(arr));
    }
    if (raw.includes(",")) {
      const arr = raw.split(",").map((s) => Number(s.trim()));
      return Keypair.fromSecretKey(Uint8Array.from(arr));
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Server-side: Backend Solana GameMaster sends SPL USDT reward (0.15 - 0.30 USDT) to winner.
 */
export async function settleSolanaCaseOnChain(params: {
  chainKey: ChainKey;
  playerAddress: string;
  won: boolean;
  questionsUsed: number;
}): Promise<{ txHash: string | null; error?: string }> {
  const { chainKey, playerAddress, won, questionsUsed } = params;

  if (!won) {
    return { txHash: null };
  }

  const mintStr = getSolanaUsdtMint(chainKey);
  const keypair = loadSolanaGameMasterKeypair();

  if (!isValidSolanaAddress(mintStr) || !keypair) {
    return {
      txHash: null,
      error: `Solana payout skipped (${chainKey} USDT mint or SOLANA_GAME_MASTER_SECRET_KEY missing)`,
    };
  }

  try {
    const connection = getSolanaConnection(chainKey);
    const mintPk = new PublicKey(mintStr);
    const playerPk = new PublicKey(playerAddress);
    const mintInfo = await getMint(connection, mintPk);
    const decimals = mintInfo.decimals;

    const rewardUi = getRewardForQuestions(questionsUsed);
    const rewardRaw = BigInt(Math.round(rewardUi * 10 ** decimals));

    const fromAta = await getAssociatedTokenAddress(mintPk, keypair.publicKey);
    const toAta = await getAssociatedTokenAddress(mintPk, playerPk);

    const tx = new Transaction();
    tx.add(
      createAssociatedTokenAccountIdempotentInstruction(
        keypair.publicKey,
        toAta,
        playerPk,
        mintPk
      )
    );
    tx.add(
      createTransferCheckedInstruction(
        fromAta,
        mintPk,
        toAta,
        keypair.publicKey,
        rewardRaw,
        decimals
      )
    );

    const signature = await sendAndConfirmTransaction(connection, tx, [keypair], {
      commitment: "confirmed",
    });

    return { txHash: signature };
  } catch (err) {
    return {
      txHash: null,
      error:
        err instanceof Error
          ? err.message
          : "Failed to settle SPL USDT reward on Solana",
    };
  }
}
