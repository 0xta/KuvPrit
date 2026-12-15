import type {
  CharacterAction,
  SuspectId,
} from "@/components/characters/characterActions";
import {
  getDisplayCurrencySymbol,
  type ChainKey,
  type PaymentToken,
} from "./chains";

export type CurrencyBucketKey = "tKUB" | "KUB" | "USDT";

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
  culpritId: SuspectId; // NEVER exposed to client until accusation/timeout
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

function createEmptyLedger(): CurrencyLedger {
  return { games: 0, entryReceived: 0, rewardsPaid: 0, netReserveDelta: 0 };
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
    recentActivity: [],
  };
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

const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const ENTRY_FEE_AMOUNT = 0.1;

function pruneExpiredSessions() {
  const { sessions } = getStorage();
  const now = Date.now();
  for (const [id, session] of sessions.entries()) {
    if (now - session.createdAt > SESSION_TTL_MS) {
      sessions.delete(id);
    }
  }
}

export function createServerSession(session: ServerGameSession): void {
  pruneExpiredSessions();
  const store = getStorage();
  store.sessions.set(session.sessionId, session);

  // Update live telemetry on case open
  const symbol = getDisplayCurrencySymbol(session.chainKey, session.paymentToken);
  const bucket = toBucketKey(symbol);
  const s = store.stats;

  s.totalGamesPlayed += 1;
  if (session.isPracticeMode) {
    s.totalPracticeGames += 1;
  } else {
    s.totalOnChainGames += 1;
    const oc = s.onChainByCurrency[bucket];
    oc.games += 1;
    oc.entryReceived = round2(oc.entryReceived + ENTRY_FEE_AMOUNT);
    oc.netReserveDelta = round2(oc.entryReceived - oc.rewardsPaid);
  }

  const all = s.byCurrency[bucket];
  all.games += 1;
  all.entryReceived = round2(all.entryReceived + ENTRY_FEE_AMOUNT);
  all.netReserveDelta = round2(all.entryReceived - all.rewardsPaid);
}

export function getServerSession(
  sessionId: string
): ServerGameSession | undefined {
  return getStorage().sessions.get(sessionId);
}

export function isEntryTxUsed(txHash: string): boolean {
  return getStorage().usedTxHashes.has(txHash.toLowerCase());
}

export function markEntryTxUsed(txHash: string): void {
  getStorage().usedTxHashes.add(txHash.toLowerCase());
}

export function incrementSessionQuestions(sessionId: string): number {
  const session = getStorage().sessions.get(sessionId);
  if (!session) {
    throw new Error("Session not found");
  }
  session.questionsUsed += 1;
  return session.questionsUsed;
}

export function appendSessionChat(sessionId: string, turn: ChatTurn): void {
  const session = getStorage().sessions.get(sessionId);
  if (!session) return;
  session.chatHistory.push(turn);
}

export function settleServerSession(
  sessionId: string,
  result: SettlementRecord
): void {
  const store = getStorage();
  const session = store.sessions.get(sessionId);
  if (!session || session.settled) return;

  session.settled = true;
  session.settlementResult = result;

  const s = store.stats;
  s.totalCasesSettled += 1;
  if (result.won) {
    s.totalWins += 1;
  } else {
    s.totalLosses += 1;
    if (result.isTimeout) {
      s.totalTimeouts += 1;
    }
  }

  const bucket = toBucketKey(result.currencySymbol);
  const all = s.byCurrency[bucket];
  all.rewardsPaid = round2(all.rewardsPaid + result.rewardTkub);
  all.netReserveDelta = round2(all.entryReceived - all.rewardsPaid);

  if (!session.isPracticeMode) {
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
}

export function getSystemStatsSnapshot(): SystemStatsSnapshot {
  const s = getStorage().stats;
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
    recentActivity: [...s.recentActivity],
  };
}
