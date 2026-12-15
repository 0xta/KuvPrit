import crypto from "crypto";
import type {
  CharacterAction,
  SuspectId,
} from "@/components/characters/characterActions";
import {
  getDisplayCurrencySymbol,
  type ChainKey,
  type PaymentToken,
} from "./chains";
import {
  blobGetJson,
  blobSetJson,
  isBlobConfigured,
} from "./blobStore";
import {
  isRedisConfigured,
  redisGetJson,
  redisSAdd,
  redisSetJson,
  redisSIsMember,
} from "./redis";

export type CurrencyBucketKey = "tKUB" | "KUB" | "USDT";

export type PlayConditionKey =
  | "kub-testnet:KUB"
  | "kub-testnet:USDT"
  | "kub-mainnet:KUB"
  | "kub-mainnet:USDT"
  | "solana-devnet:USDT"
  | "solana-mainnet:USDT";

export const ALL_PLAY_CONDITIONS: readonly PlayConditionKey[] = [
  "kub-testnet:KUB",
  "kub-testnet:USDT",
  "kub-mainnet:KUB",
  "kub-mainnet:USDT",
  "solana-devnet:USDT",
  "solana-mainnet:USDT",
] as const;

export interface ConditionStats {
  totalGames: number;
  practiceGames: number;
  onChainGames: number;
  settledGames: number;
  wins: number;
  losses: number;
  practiceEntry: number;
  practiceRewards: number;
  onChainEntry: number;
  onChainRewards: number;
}

export interface CasePublicData {
  caseTitle: string;
  caseSummary: string;
  clues: [string, string];
  quickQuestions: [string, string, string];
  initialActions: Record<SuspectId, CharacterAction>;
}

export interface ChatTurn {
  suspectId: SuspectId;
  question: string;
  replyText: string;
  action: CharacterAction;
  panicLevel: number;
}

export interface SettlementRecord {
  won: boolean;
  isTimeout: boolean;
  culpritId: SuspectId;
  accusedSuspectId: SuspectId | null;
  questionsUsed: number;
  chainKey: ChainKey;
  paymentToken: PaymentToken;
  currencySymbol: string;
  rewardTkub: number;
  netProfitTkub: number;
  detectiveTitle: string;
  culpritReply: string;
  culpritExplanation: string;
  payoutTxHash: string | null;
  kubScanUrl: string | null;
  explorerUrl: string | null;
  explorerName: string;
  settlementWarning?: string;
}

export interface ServerGameSession {
  sessionId: string;
  chainKey: ChainKey;
  paymentToken: PaymentToken;
  playerAddress: string | null;
  entryTxHash: string | null;
  isPracticeMode: boolean;
  culpritId: SuspectId; // NEVER exposed in plaintext to client until accusation/timeout
  caseData: CasePublicData;
  secretTruth: string;
  suspectSecrets: Record<SuspectId, string>;
  fallbackCaseId: string | null;
  questionsUsed: number;
  chatHistory: ChatTurn[];
  createdAt: number;
  settled: boolean;
  settlementResult?: SettlementRecord;
}

export interface CurrencyLedger {
  games: number;
  entryReceived: number;
  rewardsPaid: number;
  netReserveDelta: number;
}

export interface RecentCaseActivity {
  id: string;
  caseTitle: string;
  chainKey: ChainKey;
  currencySymbol: string;
  isPracticeMode: boolean;
  won: boolean;
  isTimeout: boolean;
  questionsUsed: number;
  entryAmount: number;
  rewardAmount: number;
  detectiveTitle: string;
  culpritId: SuspectId;
  settledAt: number;
}

export interface SystemStatsSnapshot {
  totalGamesPlayed: number;
  totalPracticeGames: number;
  totalOnChainGames: number;
  totalCasesSettled: number;
  totalWins: number;
  totalLosses: number;
  totalTimeouts: number;
  winRatePercent: number;
  totalEntryReceived: number;
  totalRewardsPaid: number;
  netSystemReserve: number;
  byCurrency: Record<CurrencyBucketKey, CurrencyLedger>;
  onChainByCurrency: Record<CurrencyBucketKey, CurrencyLedger>;
  byCondition: Record<PlayConditionKey, ConditionStats>;
  recentActivity: RecentCaseActivity[];
}

interface InternalStats {
  totalGamesPlayed: number;
  totalPracticeGames: number;
  totalOnChainGames: number;
  totalCasesSettled: number;
  totalWins: number;
  totalLosses: number;
  totalTimeouts: number;
  byCurrency: Record<CurrencyBucketKey, CurrencyLedger>;
  onChainByCurrency: Record<CurrencyBucketKey, CurrencyLedger>;
  byCondition: Record<PlayConditionKey, ConditionStats>;
  recentActivity: RecentCaseActivity[];
}

interface GlobalSessionStorage {
  sessions: Map<string, ServerGameSession>;
  usedTxHashes: Set<string>;
  stats: InternalStats;
}

const globalForSessions = globalThis as unknown as {
  __kubpritSessionStorage?: GlobalSessionStorage;
};

const SESSION_TTL_SECONDS = 2 * 60 * 60; // 2 hours
const SESSION_TTL_MS = SESSION_TTL_SECONDS * 1000;
const ENTRY_FEE_AMOUNT = 0.1;

const REDIS_SESSION_PREFIX = "kubprit:v1:session:";
const REDIS_USED_TX_SET = "kubprit:v1:used_tx";
const REDIS_STATS_KEY = "kubprit:v1:stats";

const BLOB_STATS_PATH = "kubprit/v1/stats.json";
const BLOB_USED_TX_PATH = "kubprit/v1/used-tx.json";

function createEmptyLedger(): CurrencyLedger {
  return { games: 0, entryReceived: 0, rewardsPaid: 0, netReserveDelta: 0 };
}

function createEmptyConditionStats(): ConditionStats {
  return {
    totalGames: 0,
    practiceGames: 0,
    onChainGames: 0,
    settledGames: 0,
    wins: 0,
    losses: 0,
    practiceEntry: 0,
    practiceRewards: 0,
    onChainEntry: 0,
    onChainRewards: 0,
  };
}

function createEmptyByCondition(): Record<PlayConditionKey, ConditionStats> {
  return {
    "kub-testnet:KUB": createEmptyConditionStats(),
    "kub-testnet:USDT": createEmptyConditionStats(),
    "kub-mainnet:KUB": createEmptyConditionStats(),
    "kub-mainnet:USDT": createEmptyConditionStats(),
    "solana-devnet:USDT": createEmptyConditionStats(),
    "solana-mainnet:USDT": createEmptyConditionStats(),
  };
}

export function toConditionKey(
  chainKey: ChainKey,
  paymentToken: PaymentToken
): PlayConditionKey {
  if (chainKey === "kub-testnet") {
    return paymentToken === "USDT" ? "kub-testnet:USDT" : "kub-testnet:KUB";
  }
  if (chainKey === "kub-mainnet") {
    return paymentToken === "USDT" ? "kub-mainnet:USDT" : "kub-mainnet:KUB";
  }
  if (chainKey === "solana-mainnet") {
    return "solana-mainnet:USDT";
  }
  return "solana-devnet:USDT";
}

function createInitialStats(): InternalStats {
  return {
    totalGamesPlayed: 0,
    totalPracticeGames: 0,
    totalOnChainGames: 0,
    totalCasesSettled: 0,
    totalWins: 0,
    totalLosses: 0,
    totalTimeouts: 0,
    byCurrency: {
      tKUB: createEmptyLedger(),
      KUB: createEmptyLedger(),
      USDT: createEmptyLedger(),
    },
    onChainByCurrency: {
      tKUB: createEmptyLedger(),
      KUB: createEmptyLedger(),
      USDT: createEmptyLedger(),
    },
    byCondition: createEmptyByCondition(),
    recentActivity: [],
  };
}

/**
 * Hydrates older persisted stats blobs (pre-v1.8.1) so all 6 PlayConditionKeys always exist
 * and previously recorded games remain reflected in totals.
 */
function normalizeStats(raw: Partial<InternalStats>): InternalStats {
  const base = createInitialStats();
  const merged: InternalStats = {
    ...base,
    ...raw,
    byCurrency: {
      tKUB: { ...base.byCurrency.tKUB, ...(raw.byCurrency?.tKUB ?? {}) },
      KUB: { ...base.byCurrency.KUB, ...(raw.byCurrency?.KUB ?? {}) },
      USDT: { ...base.byCurrency.USDT, ...(raw.byCurrency?.USDT ?? {}) },
    },
    onChainByCurrency: {
      tKUB: {
        ...base.onChainByCurrency.tKUB,
        ...(raw.onChainByCurrency?.tKUB ?? {}),
      },
      KUB: {
        ...base.onChainByCurrency.KUB,
        ...(raw.onChainByCurrency?.KUB ?? {}),
      },
      USDT: {
        ...base.onChainByCurrency.USDT,
        ...(raw.onChainByCurrency?.USDT ?? {}),
      },
    },
    byCondition: createEmptyByCondition(),
    recentActivity: Array.isArray(raw.recentActivity) ? raw.recentActivity : [],
  };

  if (raw.byCondition) {
    for (const key of ALL_PLAY_CONDITIONS) {
      merged.byCondition[key] = {
        ...createEmptyConditionStats(),
        ...(raw.byCondition[key] ?? {}),
      };
    }
  } else if (merged.totalGamesPlayed > 0) {
    // One-time migration for legacy blobs before byCondition existed
    const migrateCurrency = (
      condKey: PlayConditionKey,
      allLedger: CurrencyLedger,
      ocLedger: CurrencyLedger
    ) => {
      if (allLedger.games <= 0) return;
      const practiceGames = Math.max(0, allLedger.games - ocLedger.games);
      merged.byCondition[condKey] = {
        totalGames: allLedger.games,
        practiceGames,
        onChainGames: ocLedger.games,
        settledGames: 0,
        wins: 0,
        losses: 0,
        practiceEntry: round2(
          Math.max(0, allLedger.entryReceived - ocLedger.entryReceived)
        ),
        practiceRewards: round2(
          Math.max(0, allLedger.rewardsPaid - ocLedger.rewardsPaid)
        ),
        onChainEntry: ocLedger.entryReceived,
        onChainRewards: ocLedger.rewardsPaid,
      };
    };
    migrateCurrency(
      "kub-testnet:KUB",
      merged.byCurrency.tKUB,
      merged.onChainByCurrency.tKUB
    );
    migrateCurrency(
      "kub-mainnet:KUB",
      merged.byCurrency.KUB,
      merged.onChainByCurrency.KUB
    );
    migrateCurrency(
      "kub-testnet:USDT",
      merged.byCurrency.USDT,
      merged.onChainByCurrency.USDT
    );
    // Backfill settled wins/losses from recentActivity where available
    for (const act of merged.recentActivity) {
      const token: PaymentToken = act.currencySymbol === "USDT" ? "USDT" : "KUB";
      const ck = toConditionKey(act.chainKey, token);
      merged.byCondition[ck].settledGames += 1;
      if (act.won) merged.byCondition[ck].wins += 1;
      else merged.byCondition[ck].losses += 1;
    }
  }

  return merged;
}

function toBucketKey(symbol: string): CurrencyBucketKey {
  if (symbol === "USDT") return "USDT";
  if (symbol === "KUB") return "KUB";
  return "tKUB";
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function getStorage(): GlobalSessionStorage {
  if (!globalForSessions.__kubpritSessionStorage) {
    globalForSessions.__kubpritSessionStorage = {
      sessions: new Map<string, ServerGameSession>(),
      usedTxHashes: new Set<string>(),
      stats: createInitialStats(),
    };
  } else if (!globalForSessions.__kubpritSessionStorage.stats) {
    globalForSessions.__kubpritSessionStorage.stats = createInitialStats();
  }
  return globalForSessions.__kubpritSessionStorage;
}

function pruneExpiredSessions() {
  const { sessions } = getStorage();
  const now = Date.now();
  for (const [id, session] of sessions.entries()) {
    if (now - session.createdAt > SESSION_TTL_MS) {
      sessions.delete(id);
    }
  }
}

// =========================================================================
// AES-256-GCM Encrypted Stateless Session Token (Vercel Serverless Fallback)
// Guarantees zero mid-game session drops even if Upstash Redis isn't linked yet,
// while keeping culpritId 100% encrypted & unreadable on the client!
// =========================================================================
function getSessionCipherKey(): Buffer {
  const seed =
    process.env.SESSION_SECRET?.trim() ||
    process.env.GAME_MASTER_PRIVATE_KEY?.trim() ||
    process.env.OPENAI_API_KEY?.trim() ||
    "kubprit-local-dev-ephemeral-secret";
  return crypto.createHash("sha256").update(seed).digest();
}

export function sealSessionToken(session: ServerGameSession): string {
  const key = getSessionCipherKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const payload = JSON.stringify(session);
  const encrypted = Buffer.concat([
    cipher.update(payload, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  return Buffer.concat([iv, authTag, encrypted]).toString("base64url");
}

export function unsealSessionToken(token: string): ServerGameSession | null {
  try {
    const raw = Buffer.from(token, "base64url");
    if (raw.length < 28) return null;
    const iv = raw.subarray(0, 12);
    const authTag = raw.subarray(12, 28);
    const ciphertext = raw.subarray(28);
    const key = getSessionCipherKey();
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]).toString("utf8");
    const parsed = JSON.parse(decrypted) as ServerGameSession;
    if (!parsed?.sessionId || !parsed?.culpritId) return null;
    if (Date.now() - parsed.createdAt > SESSION_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function loadStats(): Promise<InternalStats> {
  if (isRedisConfigured()) {
    const remote = await redisGetJson<Partial<InternalStats>>(REDIS_STATS_KEY);
    if (remote && remote.byCurrency) {
      const normalized = normalizeStats(remote);
      getStorage().stats = normalized;
      return normalized;
    }
  } else if (isBlobConfigured()) {
    const remote = await blobGetJson<Partial<InternalStats>>(BLOB_STATS_PATH);
    if (remote && remote.byCurrency) {
      const normalized = normalizeStats(remote);
      getStorage().stats = normalized;
      return normalized;
    }
  }
  const normalized = normalizeStats(getStorage().stats);
  getStorage().stats = normalized;
  return normalized;
}

async function persistStats(stats: InternalStats): Promise<void> {
  getStorage().stats = stats;
  if (isRedisConfigured()) {
    await redisSetJson(REDIS_STATS_KEY, stats);
  } else if (isBlobConfigured()) {
    await blobSetJson(BLOB_STATS_PATH, stats);
  }
}

async function persistSession(session: ServerGameSession): Promise<void> {
  getStorage().sessions.set(session.sessionId, session);
  if (isRedisConfigured()) {
    await redisSetJson(
      `${REDIS_SESSION_PREFIX}${session.sessionId}`,
      session,
      SESSION_TTL_SECONDS
    );
  }
}

export async function createServerSession(
  session: ServerGameSession
): Promise<string> {
  pruneExpiredSessions();
  await persistSession(session);

  // Update live telemetry on case open
  const symbol = getDisplayCurrencySymbol(session.chainKey, session.paymentToken);
  const bucket = toBucketKey(symbol);
  const condKey = toConditionKey(session.chainKey, session.paymentToken);
  const s = await loadStats();
  const cond = s.byCondition[condKey];

  s.totalGamesPlayed += 1;
  cond.totalGames += 1;
  if (session.isPracticeMode) {
    s.totalPracticeGames += 1;
    cond.practiceGames += 1;
    cond.practiceEntry = round2(cond.practiceEntry + ENTRY_FEE_AMOUNT);
  } else {
    s.totalOnChainGames += 1;
    cond.onChainGames += 1;
    cond.onChainEntry = round2(cond.onChainEntry + ENTRY_FEE_AMOUNT);
    const oc = s.onChainByCurrency[bucket];
    oc.games += 1;
    oc.entryReceived = round2(oc.entryReceived + ENTRY_FEE_AMOUNT);
    oc.netReserveDelta = round2(oc.entryReceived - oc.rewardsPaid);
  }

  const all = s.byCurrency[bucket];
  all.games += 1;
  all.entryReceived = round2(all.entryReceived + ENTRY_FEE_AMOUNT);
  all.netReserveDelta = round2(all.entryReceived - all.rewardsPaid);

  await persistStats(s);
  return sealSessionToken(session);
}

export async function getServerSession(
  sessionId: string,
  fallbackSessionToken?: string
): Promise<ServerGameSession | undefined> {
  // 1. Check Upstash Redis first (shared across all Vercel Serverless instances)
  if (isRedisConfigured()) {
    const remote = await redisGetJson<ServerGameSession>(
      `${REDIS_SESSION_PREFIX}${sessionId}`
    );
    if (remote) {
      getStorage().sessions.set(sessionId, remote);
      return remote;
    }
  }

  // 2. Check local in-memory cache
  const local = getStorage().sessions.get(sessionId);
  if (local) return local;

  // 3. Stateless AES-256-GCM token fallback (survives Vercel cold start even without Redis)
  if (fallbackSessionToken) {
    const restored = unsealSessionToken(fallbackSessionToken);
    if (restored && restored.sessionId === sessionId) {
      getStorage().sessions.set(sessionId, restored);
      return restored;
    }
  }

  return undefined;
}

export async function isEntryTxUsed(txHash: string): Promise<boolean> {
  const normalized = txHash.toLowerCase();
  if (isRedisConfigured()) {
    const used = await redisSIsMember(REDIS_USED_TX_SET, normalized);
    if (used) return true;
  } else if (isBlobConfigured()) {
    const list = await blobGetJson<string[]>(BLOB_USED_TX_PATH);
    if (Array.isArray(list)) {
      for (const item of list) {
        getStorage().usedTxHashes.add(item);
      }
      if (list.includes(normalized)) return true;
    }
  }
  return getStorage().usedTxHashes.has(normalized);
}

export async function markEntryTxUsed(txHash: string): Promise<void> {
  const normalized = txHash.toLowerCase();
  getStorage().usedTxHashes.add(normalized);
  if (isRedisConfigured()) {
    await redisSAdd(REDIS_USED_TX_SET, normalized);
  } else if (isBlobConfigured()) {
    const existing = (await blobGetJson<string[]>(BLOB_USED_TX_PATH)) ?? [];
    const merged = Array.from(new Set([normalized, ...existing])).slice(0, 5000);
    await blobSetJson(BLOB_USED_TX_PATH, merged);
  }
}

export async function incrementSessionQuestions(
  session: ServerGameSession
): Promise<number> {
  session.questionsUsed += 1;
  await persistSession(session);
  return session.questionsUsed;
}

export async function appendSessionChat(
  session: ServerGameSession,
  turn: ChatTurn
): Promise<string> {
  session.chatHistory.push(turn);
  await persistSession(session);
  return sealSessionToken(session);
}

export async function settleServerSession(
  session: ServerGameSession,
  result: SettlementRecord
): Promise<void> {
  if (session.settled) return;

  session.settled = true;
  session.settlementResult = result;
  await persistSession(session);

  const s = await loadStats();
  const condKey = toConditionKey(session.chainKey, session.paymentToken);
  const cond = s.byCondition[condKey];

  s.totalCasesSettled += 1;
  cond.settledGames += 1;
  if (result.won) {
    s.totalWins += 1;
    cond.wins += 1;
  } else {
    s.totalLosses += 1;
    cond.losses += 1;
    if (result.isTimeout) {
      s.totalTimeouts += 1;
    }
  }

  const bucket = toBucketKey(result.currencySymbol);
  const all = s.byCurrency[bucket];
  all.rewardsPaid = round2(all.rewardsPaid + result.rewardTkub);
  all.netReserveDelta = round2(all.entryReceived - all.rewardsPaid);

  if (session.isPracticeMode) {
    cond.practiceRewards = round2(cond.practiceRewards + result.rewardTkub);
  } else {
    cond.onChainRewards = round2(cond.onChainRewards + result.rewardTkub);
    const oc = s.onChainByCurrency[bucket];
    oc.rewardsPaid = round2(oc.rewardsPaid + result.rewardTkub);
    oc.netReserveDelta = round2(oc.entryReceived - oc.rewardsPaid);
  }

  s.recentActivity.unshift({
    id: session.sessionId,
    caseTitle: session.caseData.caseTitle,
    chainKey: session.chainKey,
    currencySymbol: result.currencySymbol,
    isPracticeMode: session.isPracticeMode,
    won: result.won,
    isTimeout: result.isTimeout,
    questionsUsed: result.questionsUsed,
    entryAmount: ENTRY_FEE_AMOUNT,
    rewardAmount: result.rewardTkub,
    detectiveTitle: result.detectiveTitle,
    culpritId: result.culpritId,
    settledAt: Date.now(),
  });

  if (s.recentActivity.length > 10) {
    s.recentActivity.length = 10;
  }

  await persistStats(s);
}

export async function getSystemStatsSnapshot(): Promise<SystemStatsSnapshot> {
  const s = await loadStats();
  const totalEntryReceived = round2(
    s.byCurrency.tKUB.entryReceived +
      s.byCurrency.KUB.entryReceived +
      s.byCurrency.USDT.entryReceived
  );
  const totalRewardsPaid = round2(
    s.byCurrency.tKUB.rewardsPaid +
      s.byCurrency.KUB.rewardsPaid +
      s.byCurrency.USDT.rewardsPaid
  );
  const winRatePercent =
    s.totalCasesSettled > 0
      ? Math.round((s.totalWins / s.totalCasesSettled) * 100)
      : 0;

  return {
    totalGamesPlayed: s.totalGamesPlayed,
    totalPracticeGames: s.totalPracticeGames,
    totalOnChainGames: s.totalOnChainGames,
    totalCasesSettled: s.totalCasesSettled,
    totalWins: s.totalWins,
    totalLosses: s.totalLosses,
    totalTimeouts: s.totalTimeouts,
    winRatePercent,
    totalEntryReceived,
    totalRewardsPaid,
    netSystemReserve: round2(totalEntryReceived - totalRewardsPaid),
    byCurrency: {
      tKUB: { ...s.byCurrency.tKUB },
      KUB: { ...s.byCurrency.KUB },
      USDT: { ...s.byCurrency.USDT },
    },
    onChainByCurrency: {
      tKUB: { ...s.onChainByCurrency.tKUB },
      KUB: { ...s.onChainByCurrency.KUB },
      USDT: { ...s.onChainByCurrency.USDT },
    },
    byCondition: {
      "kub-testnet:KUB": { ...s.byCondition["kub-testnet:KUB"] },
      "kub-testnet:USDT": { ...s.byCondition["kub-testnet:USDT"] },
      "kub-mainnet:KUB": { ...s.byCondition["kub-mainnet:KUB"] },
      "kub-mainnet:USDT": { ...s.byCondition["kub-mainnet:USDT"] },
      "solana-devnet:USDT": { ...s.byCondition["solana-devnet:USDT"] },
      "solana-mainnet:USDT": { ...s.byCondition["solana-mainnet:USDT"] },
    },
    recentActivity: [...s.recentActivity],
  };
}
