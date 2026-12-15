"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Play,
  Sparkles,
  Coins,
  ShieldCheck,
  TrendingUp,
  ArrowDownLeft,
  ArrowUpRight,
  Users,
  Cpu,
  Globe,
  FileCode2,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  HelpCircle,
  Lock,
  Zap,
  Clock,
  Trophy,
  AlertTriangle,
  Presentation,
} from "lucide-react";
import {
  ALL_SUSPECT_IDS,
  pickAmbientBluff,
  SUSPECT_PROFILES,
  type CharacterAction,
  type SuspectId,
} from "@/components/characters/characterActions";
import { SuspectPeteSVG } from "@/components/characters/SuspectPeteSVG";
import { SuspectJateSVG } from "@/components/characters/SuspectJateSVG";
import { SuspectBotSVG } from "@/components/characters/SuspectBotSVG";
import { ActionShowcaseDrawer } from "@/components/ActionShowcaseDrawer";
import { ALL_CHAIN_KEYS, CHAIN_CONFIGS } from "@/lib/chains";
import type {
  PlayConditionKey,
  SystemStatsSnapshot,
} from "@/lib/sessionStore";
import { playClickPop } from "@/lib/soundEffects";

interface OnChainPoolsData {
  kubTestnetTkub: string | null;
  kubTestnetUsdt: string | null;
  kubMainnetKub: string | null;
  kubMainnetUsdt: string | null;
  solanaDevnetUsdt: string | null;
  solanaMainnetUsdt: string | null;
}

interface StatsApiResponse {
  stats: SystemStatsSnapshot;
  onChainPools: OnChainPoolsData;
  openai: {
    configured: boolean;
    model: string;
  };
  updatedAt: number;
}

const DEFAULT_HERO_ACTIONS: Record<SuspectId, CharacterAction> = {
  pete: "SWEAT_WATERFALL",
  jate: "FAKE_SLEEP_PEEK",
  bot: "SMUG_TEASE",
};

export default function KubpritHomepage() {
  const [showcaseOpen, setShowcaseOpen] = useState(false);
  const [statsData, setStatsData] = useState<StatsApiResponse | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  const [heroActions, setHeroActions] =
    useState<Record<SuspectId, CharacterAction>>(DEFAULT_HERO_ACTIONS);
  const [heroBubbles, setHeroBubbles] = useState<
    Partial<Record<SuspectId, string>>
  >({});
  const actionsRef = useRef(DEFAULT_HERO_ACTIONS);

  useEffect(() => {
    actionsRef.current = heroActions;
  }, [heroActions]);

  const handleRefreshStats = async () => {
    setLoadingStats(true);
    try {
      const res = await fetch("/api/stats", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as StatsApiResponse;
        setStatsData(json);
      }
    } catch {
      // Ignore network hiccup
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/stats", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: StatsApiResponse | null) => {
        if (active && json) setStatsData(json);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingStats(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Live animated SVG preview on Hero
  useEffect(() => {
    const interval = setInterval(() => {
      const picked =
        ALL_SUSPECT_IDS[Math.floor(Math.random() * ALL_SUSPECT_IDS.length)];
      const bluff = pickAmbientBluff(picked, actionsRef.current[picked]);
      setHeroActions((prev) => ({ ...prev, [picked]: bluff.action }));
      setHeroBubbles((prev) => ({ ...prev, [picked]: bluff.miniBubble }));
      setTimeout(() => {
        setHeroBubbles((prev) => {
          const next = { ...prev };
          delete next[picked];
          return next;
        });
      }, 1900);
    }, 2600);
    return () => clearInterval(interval);
  }, []);

  const s = statsData?.stats;
  const pools = statsData?.onChainPools;

  // Compute total on-chain pool balances if any contracts/treasuries are configured
  const onChainPoolEntries = [
    { label: "KUB Testnet (tKUB)", val: pools?.kubTestnetTkub, unit: "tKUB" },
    { label: "KUB Testnet (USDT)", val: pools?.kubTestnetUsdt, unit: "USDT" },
    { label: "KUB Mainnet (KUB)", val: pools?.kubMainnetKub, unit: "KUB" },
    { label: "KUB Mainnet (USDT)", val: pools?.kubMainnetUsdt, unit: "USDT" },
    { label: "Solana Devnet (USDT)", val: pools?.solanaDevnetUsdt, unit: "USDT" },
    { label: "Solana Mainnet (USDT)", val: pools?.solanaMainnetUsdt, unit: "USDT" },
  ].filter((p) => p.val !== null && p.val !== undefined);

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Sticky Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#FFD166] border-b-4 border-slate-900 px-3 sm:px-6 py-2.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 tracking-tight">
              KUB<span className="text-[#FF595E]">prit!</span>
            </span>
            {statsData?.openai && (
              <span
                className={`hidden sm:inline-flex items-center gap-1 border-2 border-slate-900 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                  statsData.openai.configured
                    ? "bg-emerald-300 text-slate-900"
                    : "bg-white text-slate-900"
                }`}
              >
                {statsData.openai.configured ? "🤖" : "📦"}{" "}
                {statsData.openai.configured
                  ? `${statsData.openai.model} Live`
                  : "Fallback Ready"}
              </span>
            )}
          </div>

          <nav className="hidden lg:flex items-center gap-4 text-xs font-extrabold text-slate-900">
            <a href="#stats" className="hover:underline">
              สถิติ &amp; กองกลาง
            </a>
            <a href="#concept" className="hover:underline">
              แนวคิดเกม
            </a>
            <a href="#how-to-play" className="hover:underline">
              วิธีเล่น &amp; รางวัล
            </a>
            <a href="#chains" className="hover:underline">
              เชนที่รองรับ
            </a>
            <a href="#smart-contract" className="hover:underline">
              Smart Contract
            </a>
            <a href="#faq" className="hover:underline">
              คำถามพบบ่อย
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/slides"
              onClick={() => playClickPop()}
              className="arcade-btn bg-white hover:bg-amber-100 text-slate-900 px-3 py-1.5 font-display font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5"
            >
              <Presentation className="w-4 h-4 text-violet-600" />
              <span className="hidden sm:inline">Pitch Slides</span>
              <span className="sm:hidden">Slides</span>
            </Link>
            <Link
              href="/play"
              onClick={() => playClickPop()}
              className="arcade-btn bg-[#FF595E] hover:bg-rose-500 text-white px-4 py-1.5 font-display font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>เข้าสู่ตู้เกม</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-10 sm:space-y-14">
        {/* ================================================================
            HERO SECTION
            ================================================================ */}
        <section className="arcade-card-lg bg-white p-5 sm:p-8 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-4 text-center lg:text-left">
              <div className="inline-flex items-center gap-1.5 bg-slate-900 text-amber-300 border-2 border-slate-900 rounded-full px-3 py-1 text-xs font-extrabold">
                <Zap className="w-3.5 h-3.5" />
                <span>AI ARCADE ON KUB CHAIN &amp; SOLANA</span>
              </div>

              <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-slate-900 leading-tight">
                KUB<span className="text-[#FF595E]">prit!</span>{" "}
                <span className="block text-2xl sm:text-3xl text-slate-800 mt-1">
                  คับ-ปริต! จับโป๊ะก๊วนออฟฟิศ
                </span>
              </h1>

              <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-medium">
                เกมตู้สืบสวนคดีป่วนออฟฟิศความเร็วสูงแนวตลกน่ารัก! จ่ายค่าเปิดสำนวน{" "}
                <strong className="text-slate-900">0.10 KUB / USDT</strong> ซักฟอกผู้ต้องสงสัยตัวการ์ตูน SVG
                สุดป่วนทั้ง 3 ตัวที่{" "}
                <strong className="text-rose-600">
                  เก็บทรงไม่อยู่และสับขาหลอกด้วย 12 ท่าทาง
                </strong>{" "}
                ภายใน <strong>90 วินาที</strong> (สูงสุด 4 คำถาม) ยิ่งจับโป๊ะได้ไว ยิ่งรับเงินรางวัลคืนสูงสุด{" "}
                <strong className="text-emerald-700">3 เท่า (0.30)</strong>!
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center lg:justify-start gap-2.5 pt-1">
                <Link
                  href="/play"
                  onClick={() => playClickPop()}
                  className="arcade-btn bg-[#FF595E] hover:bg-rose-500 text-white px-5 py-3 font-display font-extrabold text-base inline-flex items-center justify-center gap-2"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>เริ่มเล่นเลย!</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    playClickPop();
                    setShowcaseOpen(true);
                  }}
                  className="arcade-btn bg-[#FFD166] hover:bg-amber-300 text-slate-900 px-4 py-3 font-display font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>ดู 12 ท่าทาง</span>
                </button>

                <Link
                  href="/slides"
                  onClick={() => playClickPop()}
                  className="arcade-btn bg-violet-200 hover:bg-violet-300 text-slate-900 px-4 py-3 font-display font-bold text-sm inline-flex items-center justify-center gap-1.5"
                >
                  <Presentation className="w-4 h-4" />
                  <span>ดู Pitch Slides (9 สไลด์)</span>
                </Link>
              </div>
            </div>

            {/* Right: Live 3 SVG Suspects Showcase */}
            <div className="lg:col-span-6 grid grid-cols-3 gap-2.5 sm:gap-3">
              {ALL_SUSPECT_IDS.map((id) => {
                const prof = SUSPECT_PROFILES[id];
                const bubble = heroBubbles[id];
                const SvgComp =
                  id === "pete"
                    ? SuspectPeteSVG
                    : id === "jate"
                      ? SuspectJateSVG
                      : SuspectBotSVG;
                return (
                  <div
                    key={id}
                    className={`arcade-card ${prof.bgClass} p-2 sm:p-3 flex flex-col items-center relative`}
                  >
                    {bubble && (
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap bg-white border-2 border-slate-900 rounded-full px-2 py-0.5 text-[10px] sm:text-xs font-extrabold shadow-[2px_2px_0px_#0f172a] anim-kub-pop">
                        {bubble}
                      </div>
                    )}
                    <div className="w-24 h-28 sm:w-32 sm:h-36">
                      <SvgComp action={heroActions[id]} />
                    </div>
                    <span
                      className={`mt-1 text-[11px] sm:text-xs font-extrabold px-2 py-0.5 rounded-full border-2 border-slate-900 ${prof.badgeClass}`}
                    >
                      {prof.thaiName}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-700 mt-0.5 text-center">
                      {prof.role}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 1: LIVE TELEMETRY & TREASURY DASHBOARD
            ================================================================ */}
        <section id="stats" className="scroll-mt-20 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-7 h-7 text-emerald-600" />
                <span>สถิติการเล่นและกระแสเงินในระบบ (Live Telemetry)</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium">
                อัปเดตสดจาก Server Session และยอดกองกลางบนเชน (KUB Smart Contract &amp; Solana Treasury)
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                playClickPop();
                handleRefreshStats();
              }}
              className="arcade-btn bg-white hover:bg-amber-100 px-3.5 py-2 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 ${loadingStats ? "animate-spin" : ""}`}
              />
              <span>รีเฟรชข้อมูลสด</span>
            </button>
          </div>

          {/* 4 Main Financial & Play KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* KPI 1: Play Count */}
            <div className="arcade-card bg-sky-100 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-extrabold text-slate-700">
                <span>จำนวนครั้งการเล่นทั้งหมด</span>
                <Users className="w-5 h-5 text-sky-700" />
              </div>
              <div className="font-display font-extrabold text-3xl text-slate-950 tabular-nums">
                {s ? s.totalGamesPlayed.toLocaleString() : "—"} คดี
              </div>
              <div className="text-[11px] font-bold text-slate-700 flex flex-wrap gap-1.5">
                <span className="bg-white border border-slate-900 rounded-md px-1.5 py-0.5">
                  On-Chain: {s?.totalOnChainGames ?? 0}
                </span>
                <span className="bg-white border border-slate-900 rounded-md px-1.5 py-0.5">
                  ซ้อมมือ: {s?.totalPracticeGames ?? 0}
                </span>
                <span className="bg-emerald-200 border border-slate-900 rounded-md px-1.5 py-0.5">
                  ชนะ {s?.winRatePercent ?? 0}%
                </span>
              </div>
            </div>

            {/* KPI 2: Accumulated System Pool / Reserve */}
            <div className="arcade-card bg-amber-100 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-extrabold text-slate-700">
                <span>เงินสะสมสุทธิ / กองกลางระบบ</span>
                <Coins className="w-5 h-5 text-amber-700" />
              </div>
              <div className="font-display font-extrabold text-3xl text-slate-950 tabular-nums">
                {onChainPoolEntries.length > 0
                  ? `${onChainPoolEntries[0].val} ${onChainPoolEntries[0].unit}`
                  : `${(s?.netSystemReserve ?? 0) >= 0 ? "+" : ""}${(s?.netSystemReserve ?? 0).toFixed(2)}`}
              </div>
              <div className="text-[11px] font-bold text-slate-700">
                {onChainPoolEntries.length > 0
                  ? `ยอดจริงบนเชน (${onChainPoolEntries[0].label})`
                  : "ส่วนต่างรับเข้า − จ่ายออก (อัปเดตสด)"}
              </div>
            </div>

            {/* KPI 3: Total Entry Received */}
            <div className="arcade-card bg-emerald-100 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-extrabold text-slate-700">
                <span>ยอดเงินที่รับเข้าทั้งหมด</span>
                <ArrowDownLeft className="w-5 h-5 text-emerald-700" />
              </div>
              <div className="font-display font-extrabold text-3xl text-emerald-900 tabular-nums">
                {(s?.totalEntryReceived ?? 0).toFixed(2)}
              </div>
              <div className="text-[11px] font-bold text-slate-700 flex flex-wrap gap-1">
                <span>tKUB: {(s?.byCurrency.tKUB.entryReceived ?? 0).toFixed(2)}</span>
                <span>· KUB: {(s?.byCurrency.KUB.entryReceived ?? 0).toFixed(2)}</span>
                <span>· USDT: {(s?.byCurrency.USDT.entryReceived ?? 0).toFixed(2)}</span>
              </div>
            </div>

            {/* KPI 4: Total Rewards Paid */}
            <div className="arcade-card bg-pink-100 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-extrabold text-slate-700">
                <span>ยอดเงินที่จ่ายรางวัลออก</span>
                <ArrowUpRight className="w-5 h-5 text-rose-600" />
              </div>
              <div className="font-display font-extrabold text-3xl text-rose-900 tabular-nums">
                {(s?.totalRewardsPaid ?? 0).toFixed(2)}
              </div>
              <div className="text-[11px] font-bold text-slate-700 flex flex-wrap gap-1">
                <span>tKUB: {(s?.byCurrency.tKUB.rewardsPaid ?? 0).toFixed(2)}</span>
                <span>· KUB: {(s?.byCurrency.KUB.rewardsPaid ?? 0).toFixed(2)}</span>
                <span>· USDT: {(s?.byCurrency.USDT.rewardsPaid ?? 0).toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* 6-Condition Play Matrix (Chain × Token + Practice vs On-Chain) */}
          <div className="arcade-card bg-white overflow-hidden">
            <div className="bg-slate-900 text-amber-300 px-4 py-2.5 font-display font-bold text-sm flex flex-wrap items-center justify-between gap-2">
              <span>
                📊 สถิติการเข้าเล่นแยกตาม 6 เงื่อนไข (Chain × Token) — แยกโหมดซ้อมมือ &amp; เล่นจริง On-Chain
              </span>
              <span className="text-[11px] font-bold bg-amber-300 text-slate-950 rounded-full px-2.5 py-0.5">
                รวมเข้าเล่นทั้งหมด {s ? s.totalGamesPlayed.toLocaleString() : "—"} คดี
              </span>
            </div>
            <div className="p-3 overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b-2 border-slate-900 text-slate-700 bg-amber-50">
                    <th className="py-2 px-2">เงื่อนไข (Chain × Token)</th>
                    <th className="py-2 px-2 text-right">ซ้อมมือ (ฟรี)</th>
                    <th className="py-2 px-2 text-right">เล่นจริง (On-Chain)</th>
                    <th className="py-2 px-2 text-right">รวมเข้าเล่น</th>
                    <th className="py-2 px-2 text-right">ชนะ / ปิดคดี</th>
                    <th className="py-2 px-2 text-right">รับเข้า / จ่าย (On-Chain)</th>
                    <th className="py-2 px-2 text-right">กองกลาง On-Chain สด</th>
                  </tr>
                </thead>
                <tbody className="font-semibold text-slate-900">
                  {(
                    [
                      {
                        key: "kub-testnet:KUB" as PlayConditionKey,
                        icon: "🟢",
                        chainLabel: "KUB Testnet",
                        tokenLabel: "tKUB",
                        badgeClass: "bg-emerald-200",
                        pool: pools?.kubTestnetTkub
                          ? `${pools.kubTestnetTkub} tKUB`
                          : "ยังไม่ Deploy",
                      },
                      {
                        key: "kub-testnet:USDT" as PlayConditionKey,
                        icon: "🟢",
                        chainLabel: "KUB Testnet",
                        tokenLabel: "USDT",
                        badgeClass: "bg-teal-200",
                        pool: pools?.kubTestnetUsdt
                          ? `${pools.kubTestnetUsdt} USDT`
                          : "ยังไม่ Deploy",
                      },
                      {
                        key: "kub-mainnet:KUB" as PlayConditionKey,
                        icon: "🟢",
                        chainLabel: "KUB Mainnet",
                        tokenLabel: "KUB",
                        badgeClass: "bg-amber-200",
                        pool: pools?.kubMainnetKub
                          ? `${pools.kubMainnetKub} KUB`
                          : "ยังไม่ Deploy",
                      },
                      {
                        key: "kub-mainnet:USDT" as PlayConditionKey,
                        icon: "🟢",
                        chainLabel: "KUB Mainnet",
                        tokenLabel: "USDT",
                        badgeClass: "bg-yellow-200",
                        pool: pools?.kubMainnetUsdt
                          ? `${pools.kubMainnetUsdt} USDT`
                          : "ยังไม่ Deploy",
                      },
                      {
                        key: "solana-devnet:USDT" as PlayConditionKey,
                        icon: "⚡",
                        chainLabel: "Solana Devnet",
                        tokenLabel: "USDT",
                        badgeClass: "bg-violet-200",
                        pool: pools?.solanaDevnetUsdt
                          ? `${pools.solanaDevnetUsdt} USDT`
                          : "ยังไม่ตั้งค่า Pool",
                      },
                      {
                        key: "solana-mainnet:USDT" as PlayConditionKey,
                        icon: "⚡",
                        chainLabel: "Solana Mainnet",
                        tokenLabel: "USDT",
                        badgeClass: "bg-fuchsia-200",
                        pool: pools?.solanaMainnetUsdt
                          ? `${pools.solanaMainnetUsdt} USDT`
                          : "ยังไม่ตั้งค่า Pool",
                      },
                    ] as const
                  ).map((row) => {
                    const c = s?.byCondition?.[row.key];
                    const totalGames = c?.totalGames ?? 0;
                    const practiceGames = c?.practiceGames ?? 0;
                    const onChainGames = c?.onChainGames ?? 0;
                    const settledGames = c?.settledGames ?? 0;
                    const wins = c?.wins ?? 0;
                    const ocEntry = c?.onChainEntry ?? 0;
                    const ocRewards = c?.onChainRewards ?? 0;
                    const prEntry = c?.practiceEntry ?? 0;
                    const prRewards = c?.practiceRewards ?? 0;
                    return (
                      <tr
                        key={row.key}
                        className="border-b border-slate-200 hover:bg-amber-50/50 transition-colors"
                      >
                        <td className="py-2 px-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span>{row.icon}</span>
                            <span className="font-extrabold text-slate-900">
                              {row.chainLabel}
                            </span>
                            <span
                              className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md border border-slate-900 ${row.badgeClass}`}
                            >
                              {row.tokenLabel}
                            </span>
                          </div>
                        </td>
                        <td className="py-2 px-2 text-right tabular-nums text-sky-800">
                          {practiceGames.toLocaleString()}
                        </td>
                        <td className="py-2 px-2 text-right tabular-nums text-emerald-800 font-bold">
                          {onChainGames.toLocaleString()}
                        </td>
                        <td className="py-2 px-2 text-right tabular-nums">
                          <span className="inline-block bg-slate-100 border border-slate-900 rounded-md px-2 py-0.5 font-extrabold text-slate-950">
                            {totalGames.toLocaleString()}
                          </span>
                        </td>
                        <td className="py-2 px-2 text-right tabular-nums text-slate-700">
                          {settledGames > 0 ? `${wins} / ${settledGames}` : "—"}
                        </td>
                        <td className="py-2 px-2 text-right tabular-nums">
                          <div>
                            <span className="text-emerald-700">
                              +{ocEntry.toFixed(2)}
                            </span>
                            <span className="text-slate-400 mx-1">/</span>
                            <span className="text-rose-600">
                              -{ocRewards.toFixed(2)}
                            </span>
                          </div>
                          {practiceGames > 0 && (
                            <div className="text-[10px] text-slate-500">
                              ซ้อม: +{prEntry.toFixed(2)} / -{prRewards.toFixed(2)}
                            </div>
                          )}
                        </td>
                        <td className="py-2 px-2 text-right text-[11px] font-bold text-slate-700">
                          {row.pool}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-slate-900 bg-amber-100 font-extrabold text-slate-950">
                    <td className="py-2.5 px-2">รวมทั้งหมด (6 เงื่อนไข)</td>
                    <td className="py-2.5 px-2 text-right tabular-nums text-sky-900">
                      {(s?.totalPracticeGames ?? 0).toLocaleString()} คดี
                    </td>
                    <td className="py-2.5 px-2 text-right tabular-nums text-emerald-900">
                      {(s?.totalOnChainGames ?? 0).toLocaleString()} คดี
                    </td>
                    <td className="py-2.5 px-2 text-right tabular-nums">
                      <span className="inline-block bg-slate-900 text-amber-300 rounded-md px-2 py-0.5 font-extrabold">
                        {(s?.totalGamesPlayed ?? 0).toLocaleString()} คดี
                      </span>
                    </td>
                    <td className="py-2.5 px-2 text-right tabular-nums">
                      {s && s.totalCasesSettled > 0
                        ? `${s.totalWins} / ${s.totalCasesSettled} (${s.winRatePercent}%)`
                        : "—"}
                    </td>
                    <td className="py-2.5 px-2 text-right tabular-nums text-[11px]">
                      <span className="text-emerald-800">
                        +{(s?.totalEntryReceived ?? 0).toFixed(2)}
                      </span>
                      <span className="text-slate-500 mx-1">/</span>
                      <span className="text-rose-700">
                        -{(s?.totalRewardsPaid ?? 0).toFixed(2)}
                      </span>
                      <span className="block text-[10px] font-semibold text-slate-600">
                        รวมทุกโหมด
                      </span>
                    </td>
                    <td className="py-2.5 px-2 text-right text-[11px] text-slate-700">
                      อัปเดตสดจาก RPC
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Recent Settled Cases Feed */}
          <div className="arcade-card bg-white overflow-hidden flex flex-col">
            <div className="bg-[#5CE1E6] border-b-3 border-slate-900 px-4 py-2.5 font-display font-bold text-sm text-slate-950 flex items-center justify-between">
              <span>🧾 คดีล่าสุดที่ปิดสำนวนแล้ว</span>
              <span className="text-xs font-extrabold">
                ปิดคดีแล้ว {s?.totalCasesSettled ?? 0} คดี
              </span>
            </div>
            <div className="p-3 max-h-[260px] overflow-y-auto">
              {!s || s.recentActivity.length === 0 ? (
                <div className="text-center py-6 space-y-2">
                  <p className="text-xs font-semibold text-slate-500">
                    ยังไม่มีประวัติคดีในเซสชันนี้ — มาเป็นนักสืบคนแรกที่เปิดสำนวนกันเลย!
                  </p>
                  <Link
                    href="/play"
                    className="inline-flex arcade-btn bg-[#FFD166] px-3.5 py-1.5 text-xs font-extrabold text-slate-900"
                  >
                    🎮 เปิดคดีแรกเลย
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {s.recentActivity.map((act) => (
                    <div
                      key={act.id}
                      className="flex items-center justify-between gap-2 bg-slate-50 border-2 border-slate-900 rounded-xl px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">
                          {act.won ? "🏆" : "💨"} {act.caseTitle}
                        </div>
                        <div className="text-[11px] text-slate-600">
                          {CHAIN_CONFIGS[act.chainKey].shortLabel} ·{" "}
                          {act.currencySymbol} ·{" "}
                          {act.isPracticeMode ? "ซ้อมมือ" : "On-Chain"} · ใช้{" "}
                          {act.questionsUsed}/4 คำถาม · {act.detectiveTitle}
                        </div>
                      </div>
                      <div
                        className={`shrink-0 font-display font-extrabold px-2 py-0.5 rounded-lg border-2 border-slate-900 ${
                          act.won
                            ? "bg-emerald-300 text-slate-950"
                            : "bg-rose-200 text-rose-900"
                        }`}
                      >
                        {act.won
                          ? `+${act.rewardAmount.toFixed(2)} ${act.currencySymbol}`
                          : `0.00 ${act.currencySymbol}`}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 2: GAME CONCEPT & DUAL-LAYER AI BLUFFING ENGINE
            ================================================================ */}
        <section id="concept" className="scroll-mt-20 space-y-4">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 flex items-center gap-2">
            <Cpu className="w-7 h-7 text-violet-600" />
            <span>แนวคิดเกม (Game Concept &amp; Dual-Layer AI Bluffing)</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="arcade-card bg-white p-4 space-y-2">
              <div className="inline-flex items-center gap-1.5 bg-amber-200 border-2 border-slate-900 rounded-full px-3 py-0.5 text-xs font-extrabold">
                🎭 ชั้นที่ 1: Ambient Fidget Loop
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900">
                อยู่เฉยๆ ก็เก็บทรงไม่อยู่!
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                ทุกๆ 3.5–5 วินาที ตัวละครที่ไม่ได้กำลังพูดจะสุ่มออกท่าทางหลุดพิรุธเอง เช่น
                แอบซ่อนของไว้ข้างหลัง ยกน้ำซดมือสั่น หรือแกล้งหลับแอบหรี่ตามอง พร้อมป้ายความคิดจิ๋วปั่นประสาทผู้เล่นตลอดเวลา
              </p>
            </div>

            <div className="arcade-card bg-white p-4 space-y-2">
              <div className="inline-flex items-center gap-1.5 bg-pink-200 border-2 border-slate-900 rounded-full px-3 py-0.5 text-xs font-extrabold">
                🤖 ชั้นที่ 2: AI Bystander Cross-Reaction
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900">
                ถามคนหนึ่ง อีกคนสะดุ้งรับลูก!
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                ขับเคลื่อนด้วย <strong>OpenAI (`gpt-6-luna`)</strong> แบบ Structured JSON
                เมื่อคุณยิงคำถามใส่ใคร AI จะสั่งทั้งคำแถ + ท่าทางจาก 12 แอ็กชัน และสั่ง{" "}
                <code>bystanderReaction</code> ให้เพื่อนข้างๆ ออกอาการรับลูกพร้อมกันทันที!
              </p>
            </div>

            <div className="arcade-card bg-white p-4 space-y-2">
              <div className="inline-flex items-center gap-1.5 bg-emerald-200 border-2 border-slate-900 rounded-full px-3 py-0.5 text-xs font-extrabold">
                🔒 Fair Timer &amp; Anti-Cheat
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900">
                จับเวลาแฟร์ 90 วิ &amp; กันแอบดูเฉลย
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                เวลานับถอยหลัง 90 วินาทีจะ<strong>หยุดรออัตโนมัติ</strong>ระหว่างรอ AI คิดคำตอบหรือรอธุรกรรมเชน
                และตัวคนร้าย (<code>culpritId</code>) ถูกเก็บไว้ใน Server Session เท่านั้น ไม่ส่งออกหน้าเว็บจนกว่าจะชี้ตัวจบ!
              </p>
            </div>
          </div>

          {/* 3 Character Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {ALL_SUSPECT_IDS.map((id) => {
              const p = SUSPECT_PROFILES[id];
              return (
                <div
                  key={id}
                  className={`arcade-card ${p.bgClass} p-4 flex items-center gap-3`}
                >
                  <div className="w-20 h-22 shrink-0">
                    {id === "pete" ? (
                      <SuspectPeteSVG action="SWEAT_WATERFALL" />
                    ) : id === "jate" ? (
                      <SuspectJateSVG action="FAKE_SLEEP_PEEK" />
                    ) : (
                      <SuspectBotSVG action="POINT_BLAME" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-display font-extrabold text-base text-slate-900">
                        {p.thaiName}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border-2 border-slate-900 ${p.badgeClass}`}
                      >
                        {p.role}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-700 leading-snug">
                      {p.tagline}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================================================================
            SECTION 3: HOW TO PLAY & BOUNTY ECONOMY
            ================================================================ */}
        <section id="how-to-play" className="scroll-mt-20 space-y-4">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 flex items-center gap-2">
            <Trophy className="w-7 h-7 text-amber-500" />
            <span>วิธีการเล่นเกม &amp; ขั้นบันไดเงินรางวัล</span>
          </h2>

          {/* 4 Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              {
                step: "1",
                title: "เลือกเชน & เหรียญ",
                desc: "เลือก KUB Testnet / Mainnet (KUB หรือ USDT) หรือ Solana (USDT) แล้วเชื่อมกระเป๋า หรือเปิดโหมดซ้อมมือฟรี",
                bg: "bg-amber-100",
              },
              {
                step: "2",
                title: "เปิดสำนวน & อ่านเบาะแส",
                desc: "จ่ายค่าเปิดคดี 0.10 (หรือซ้อมฟรี) อ่านเรื่องย่อคดีและหลักฐาน 2 ชิ้นในแฟ้มลับด้านซ้าย",
                bg: "bg-sky-100",
              },
              {
                step: "3",
                title: "ซักฟอกใน 90 วินาที",
                desc: "แตะเลือกผู้ต้องสงสัยแล้วพิมพ์ถามหรือกดปุ่มถามด่วน (สูงสุด 4 คำถาม) แยกแยะท่าทางหลอกกับคำให้การที่ขัดหลักฐาน",
                bg: "bg-pink-100",
              },
              {
                step: "4",
                title: "ชี้ตัวรับรางวัลสูงสุด 3x!",
                desc: "กดปุ่มแดง 'ชี้ตัวคนร้าย!' ถ้าจับโป๊ะถูก ระบบโอนรางวัลคืนอัตโนมัติสูงสุด 0.30 พร้อมฉายานักสืบ!",
                bg: "bg-emerald-100",
              },
            ].map((item) => (
              <div
                key={item.step}
                className={`arcade-card ${item.bg} p-4 space-y-2`}
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-slate-900 text-amber-300 font-display font-extrabold text-base">
                  {item.step}
                </span>
                <h3 className="font-display font-extrabold text-base text-slate-900">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Bounty Economy Table */}
          <div className="arcade-card bg-white overflow-hidden">
            <div className="bg-[#FFD166] border-b-4 border-slate-900 px-4 py-2.5 font-display font-extrabold text-sm sm:text-base text-slate-900 flex items-center justify-between">
              <span>💰 ตารางรางวัลนำจับ (ค่าเข้าเล่น 0.10 KUB / tKUB / USDT)</span>
              <span className="text-xs font-bold inline-flex items-center gap-1">
                <Clock className="w-4 h-4" /> จำกัดเวลา 90 วินาที
              </span>
            </div>
            <div className="p-3 overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b-3 border-slate-900 text-slate-800">
                    <th className="py-2 pr-3">จำนวนคำถามที่ใช้ก่อนชี้ตัว</th>
                    <th className="py-2 px-3">เงินรางวัลที่ได้รับคืน</th>
                    <th className="py-2 px-3">อัตราผลตอบแทน</th>
                    <th className="py-2 pl-3">ฉายานักสืบที่ได้</th>
                  </tr>
                </thead>
                <tbody className="font-bold">
                  {[
                    {
                      q: "ถาม 0–1 คำถาม",
                      payout: "0.30",
                      mult: "3.0x (กำไร +0.20)",
                      title: "โคนันกลับชาติมาเกิด",
                      badge: "bg-emerald-300",
                    },
                    {
                      q: "ถาม 2 คำถาม",
                      payout: "0.25",
                      mult: "2.5x (กำไร +0.15)",
                      title: "หัวหน้าแผนกตาทิพย์",
                      badge: "bg-lime-200",
                    },
                    {
                      q: "ถาม 3 คำถาม",
                      payout: "0.20",
                      mult: "2.0x (กำไร +0.10)",
                      title: "นักสืบสายชัวร์",
                      badge: "bg-amber-200",
                    },
                    {
                      q: "ถามครบ 4 คำถาม",
                      payout: "0.15",
                      mult: "1.5x (กำไร +0.05)",
                      title: "มือปราบเพลย์เซฟ",
                      badge: "bg-orange-200",
                    },
                    {
                      q: "ชี้ตัวผิด หรือ หมดเวลา 90 วินาที",
                      payout: "0.00",
                      mult: "เข้ากองกลาง (-0.10)",
                      title: "เหยื่อการละครแก๊งออฟฟิศ",
                      badge: "bg-rose-200",
                    },
                  ].map((r) => (
                    <tr
                      key={r.q}
                      className="border-b border-slate-200 last:border-0"
                    >
                      <td className="py-2.5 pr-3 text-slate-900">{r.q}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`${r.badge} border-2 border-slate-900 rounded-lg px-2 py-0.5 font-display font-extrabold`}
                        >
                          {r.payout} KUB/USDT
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">{r.mult}</td>
                      <td className="py-2.5 pl-3 text-slate-900">{r.title}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 4: SUPPORTED CHAINS & TOKENS
            ================================================================ */}
        <section id="chains" className="scroll-mt-20 space-y-4">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 flex items-center gap-2">
            <Globe className="w-7 h-7 text-sky-600" />
            <span>เครือข่าย (Chains) และเหรียญที่ใช้งานได้</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {ALL_CHAIN_KEYS.map((key) => {
              const cfg = CHAIN_CONFIGS[key];
              const isSol = cfg.family === "solana";
              return (
                <div
                  key={key}
                  className={`arcade-card bg-white p-4 flex flex-col justify-between gap-3`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-display font-extrabold text-base text-slate-900">
                        {isSol ? "⚡" : "🟢"} {cfg.label}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border-2 border-slate-900 ${
                          cfg.isTestnet ? "bg-sky-200" : "bg-rose-200"
                        }`}
                      >
                        {cfg.isTestnet ? "Testnet" : "Mainnet"}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {cfg.allowedTokens.map((tok) => (
                        <span
                          key={tok}
                          className="text-[11px] font-extrabold bg-amber-100 border-2 border-slate-900 rounded-lg px-2 py-0.5"
                        >
                          {tok === "KUB" ? `🪙 ${cfg.nativeSymbol}` : "💵 USDT"}
                        </span>
                      ))}
                      {isSol && (
                        <span className="text-[10px] font-bold bg-purple-100 border border-slate-900 rounded-lg px-1.5 py-0.5 inline-flex items-center gap-0.5">
                          <Lock className="w-3 h-3" /> SPL เท่านั้น
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-slate-600 space-y-1">
                      <div>
                        <strong>กระเป๋า:</strong>{" "}
                        {isSol
                          ? "Phantom / Solflare / Backpack"
                          : "MetaMask / EVM (EIP-6963)"}
                      </div>
                      {cfg.chainId && (
                        <div>
                          <strong>Chain ID:</strong> {cfg.chainId} ({cfg.chainIdHex})
                        </div>
                      )}
                      <div>
                        <strong>โมเดลกองกลาง:</strong>{" "}
                        {isSol
                          ? "SPL Token + Treasury"
                          : "KUBpritBountyArcade.sol"}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t-2 border-slate-100 text-[11px] font-extrabold">
                    <a
                      href={cfg.explorerBaseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sky-700 hover:underline inline-flex items-center gap-1"
                    >
                      <span>{cfg.explorerName}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    {cfg.faucetUrl && (
                      <a
                        href={cfg.faucetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-700 hover:underline inline-flex items-center gap-1"
                      >
                        <span>Faucet</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================================================================
            SECTION 5: HOW KUB CHAIN SMART CONTRACT WORKS
            ================================================================ */}
        <section id="smart-contract" className="scroll-mt-20 space-y-4">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 flex items-center gap-2">
            <FileCode2 className="w-7 h-7 text-emerald-700" />
            <span>
              หลักการทำงานของ KUB Chain Smart Contract (KUBpritBountyArcade.sol)
            </span>
          </h2>

          {/* Architecture Flow Steps */}
          <div className="arcade-card bg-white p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-sky-50 border-3 border-slate-900 rounded-2xl p-4 space-y-1.5">
                <div className="text-xs font-extrabold text-sky-800">
                  STEP 1 · เปิดสำนวนบนเชน (Player)
                </div>
                <h3 className="font-display font-bold text-base text-slate-900">
                  <code>startCase()</code> / <code>startCaseWithUSDT()</code>
                </h3>
                <p className="text-xs text-slate-700 leading-relaxed">
                  ผู้เล่นเซ็นธุรกรรมด้วย MetaMask จ่าย <strong>0.10 KUB/tKUB</strong> หรือ{" "}
                  <strong>0.10 USDT</strong> เข้าล็อกใน Contract โดยตรง ตัว Contract
                  ตรวจสภาพคล่องกองกลาง (ต้องพอจ่าย 3.0x) เปิดสถานะ{" "}
                  <code>sessions[player].active = true</code> และปล่อย Event{" "}
                  <code>CaseOpened</code>
                </p>
              </div>

              <div className="bg-violet-50 border-3 border-slate-900 rounded-2xl p-4 space-y-1.5">
                <div className="text-xs font-extrabold text-violet-800">
                  STEP 2 · ไต่สวนลับบน Server (AI)
                </div>
                <h3 className="font-display font-bold text-base text-slate-900">
                  Anti-Cheat Session + <code>gpt-6-luna</code>
                </h3>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Backend ตรวจ <code>txHash</code> บนเชนจริง (ป้องกันการใช้ซ้ำ)
                  แล้วสุ่มคนร้ายเก็บไว้บน Server Session เท่านั้น เพื่อไม่ให้ข้อมูลคนร้ายหลุดบน
                  Blockchain จากนั้นคุมการซักฟอก 4 คำถามภายใน 90 วินาที
                </p>
              </div>

              <div className="bg-emerald-50 border-3 border-slate-900 rounded-2xl p-4 space-y-1.5">
                <div className="text-xs font-extrabold text-emerald-800">
                  STEP 3 · จ่ายรางวัลอัตโนมัติ (Contract)
                </div>
                <h3 className="font-display font-bold text-base text-slate-900">
                  <code>settleCase(player, won, q, title)</code>
                </h3>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Backend (<code>gameMaster</code>) ส่งผลแพ้/ชนะและจำนวนคำถามเข้า Contract
                  <strong> ตัว Contract เป็นคนคำนวณรางวัล 1.5x–3.0x เองบนเชน</strong>{" "}
                  โอน KUB/USDT คืนกระเป๋าผู้เล่นทันที (ผู้เล่นไม่ต้องจ่าย Gas รอบสอง)
                  และบันทึก <code>casesSolved</code> + Event <code>CaseSettled</code>
                </p>
              </div>
            </div>

            {/* Technical Safeguards & KUB vs Solana Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
              <div className="bg-amber-50 border-3 border-slate-900 rounded-2xl p-4 space-y-2">
                <h4 className="font-display font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <span>ความปลอดภัย &amp; มาตรฐาน KUB EVM</span>
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-800 font-medium">
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>แยกสิทธิ์ชัดเจน:</strong> <code>gameMaster</code> สั่งสรุปคดีได้อย่างเดียว{" "}
                      <strong>ถอนเงินกองกลางเองไม่ได้</strong> (เฉพาะ <code>owner</code> เท่านั้น)
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>กันจ่ายเบิ้ล (Re-settlement Guard):</strong> ปิด{" "}
                      <code>sessions[player].active = false</code> ก่อนโอนเงินเสมอ
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>รองรับ KUB EVM เต็มรูปแบบ:</strong> คอมไพล์ด้วย{" "}
                      <code>evm_version = &quot;paris&quot;</code> (ไร้ <code>PUSH0</code> opcode <code>0x5f</code>)
                      และใช้ธุรกรรม <strong>Legacy Gas</strong> (<code>type: &quot;legacy&quot;</code>) พร้อม Auto-RPC Fallback
                    </span>
                  </li>
                </ul>
              </div>

              <div className="bg-slate-50 border-3 border-slate-900 rounded-2xl p-4 space-y-2">
                <h4 className="font-display font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                  <span>เทียบสถาปัตยกรรม: KUB Chain vs Solana</span>
                </h4>
                <div className="text-xs space-y-1.5 text-slate-800 font-medium">
                  <p>
                    <strong className="text-emerald-700">🟢 KUB Chain (Testnet &amp; Mainnet):</strong>{" "}
                    ใช้ Custom Smart Contract (<code>KUBpritBountyArcade.sol</code>)
                    ล็อกเงินกองกลาง KUB &amp; USDT คำนวณเรตจ่ายรางวัล และเก็บสถิติบนเชนทั้งหมด
                  </p>
                  <p>
                    <strong className="text-purple-700">⚡ Solana (Devnet &amp; Mainnet):</strong>{" "}
                    ใช้ SPL Token Program มาตรฐานโอน USDT เข้า/ออกกระเป๋า Treasury
                    โดย Backend ตรวจ Signature และจ่ายรางวัลอัตโนมัติ (ลดค่า Rent Deploy Program
                    และตรวจสอบทุกธุรกรรมบน Solscan ได้ทันที)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 6: FAQ, TECH STACK & FINAL CTA
            ================================================================ */}
        <section id="faq" className="scroll-mt-20 space-y-4">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 flex items-center gap-2">
            <HelpCircle className="w-7 h-7 text-rose-500" />
            <span>คำถามที่พบบ่อย &amp; เทคโนโลยีที่ใช้</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="arcade-card bg-white p-4 space-y-1.5">
              <h3 className="font-display font-bold text-sm text-slate-900">
                ยังไม่มีเหรียญในกระเป๋า ทดลองเล่นได้ไหม?
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">
                ได้ทันที! ในหน้า <Link href="/play" className="underline font-bold">/play</Link> มีสวิตช์{" "}
                <strong>โหมดซ้อมมือฟรี (Practice Mode)</strong> ให้ทดลองซักฟอกและทดสอบ 12 ท่าทางได้ไม่จำกัดโดยไม่ต้องเสียค่า Gas
              </p>
            </div>

            <div className="arcade-card bg-white p-4 space-y-1.5">
              <h3 className="font-display font-bold text-sm text-slate-900">
                ทำไม Solana ถึงใช้เฉพาะ USDT?
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">
                เพื่อให้มูลค่ารางวัลนำจับบน Solana คงที่และเข้าใจง่าย (0.10 USDT → สูงสุด 0.30 USDT)
                โดยรองรับ Official Tether SPL USDT บน Mainnet และ Test Mint บน Devnet
              </p>
            </div>

            <div className="arcade-card bg-white p-4 space-y-1.5">
              <h3 className="font-display font-bold text-sm text-slate-900">
                Tech Stack เบื้องหลังโปรเจกต์
              </h3>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[
                  "Next.js App Router",
                  "TypeScript",
                  "Tailwind CSS",
                  "OpenAI gpt-6-luna",
                  "Inline SVG (12 Actions)",
                  "Solidity ^0.8.20 (Paris)",
                  "viem",
                  "@solana/web3.js + SPL",
                  "Web Audio API",
                ].map((tech) => (
                  <span
                    key={tech}
                    className="text-[10px] font-extrabold bg-amber-100 border border-slate-900 rounded-md px-2 py-0.5"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Big Final CTA Banner */}
          <div className="arcade-card-lg bg-[#FFD166] p-6 sm:p-8 text-center space-y-3">
            <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
              พร้อมจับโป๊ะก๊วนออฟฟิศหรือยังหัวหน้า?! 🕵️‍♂️
            </h3>
            <p className="text-sm font-bold text-slate-800 max-w-xl mx-auto">
              ระวังอย่าหลงกลน้ำตกเหงื่อของน้องพีท ท่าแกล้งหลับของพี่เจต หรือการชี้นิ้วโบ้ยของป้าบอท V.2!
            </p>
            <div className="pt-1">
              <Link
                href="/play"
                onClick={() => playClickPop()}
                className="arcade-btn bg-[#FF595E] hover:bg-rose-500 text-white px-8 py-3.5 font-display font-extrabold text-lg inline-flex items-center gap-2"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>เปิดตู้เกม KUBprit! เลย</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t-4 border-slate-900 bg-white py-4 px-4 text-center text-xs font-bold text-slate-600">
        KUBprit! (คับ-ปริต! จับโป๊ะก๊วนออฟฟิศ) — AI Arcade on KUB Chain &amp; Solana · Powered by OpenAI (gpt-6-luna)
      </footer>

      <ActionShowcaseDrawer
        open={showcaseOpen}
        onClose={() => setShowcaseOpen(false)}
      />
    </div>
  );
}
