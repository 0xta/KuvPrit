"use client";

import React from "react";
import {
  ExternalLink,
  RotateCcw,
  Home,
  Trophy,
  Skull,
  Sparkles,
} from "lucide-react";
import {
  SUSPECT_PROFILES,
  type SuspectId,
} from "./characters/characterActions";
import { SuspectPeteSVG } from "./characters/SuspectPeteSVG";
import { SuspectJateSVG } from "./characters/SuspectJateSVG";
import { SuspectBotSVG } from "./characters/SuspectBotSVG";
import type { ChainKey, PaymentToken } from "@/lib/chains";

export interface CaseResultData {
  won: boolean;
  isTimeout: boolean;
  culpritId: SuspectId;
  accusedSuspectId: SuspectId | null;
  questionsUsed: number;
  chainKey?: ChainKey;
  paymentToken?: PaymentToken;
  currencySymbol?: string;
  rewardTkub: number;
  netProfitTkub: number;
  detectiveTitle: string;
  culpritReply: string;
  culpritExplanation: string;
  payoutTxHash: string | null;
  kubScanUrl: string | null;
  explorerUrl?: string | null;
  explorerName?: string;
  settlementWarning?: string;
}

interface ResultModalProps {
  result: CaseResultData | null;
  isPracticeMode: boolean;
  isTalking: boolean;
  onPlayAgain: () => void;
  onBackToLobby: () => void;
}

export function ResultModal({
  result,
  isPracticeMode,
  isTalking,
  onPlayAgain,
  onBackToLobby,
}: ResultModalProps) {
  if (!result) return null;

  const currencySymbol = result.currencySymbol || "tKUB";
  const explorerUrl = result.explorerUrl || result.kubScanUrl;
  const explorerName = result.explorerName || "KUB Scan Testnet";

  const culpritProfile = SUSPECT_PROFILES[result.culpritId];
  const CulpritSvg =
    result.culpritId === "pete"
      ? SuspectPeteSVG
      : result.culpritId === "jate"
        ? SuspectJateSVG
        : SuspectBotSVG;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="สรุปผลคดี"
    >
      <div className="arcade-card-lg bg-[#FEF6E4] w-full max-w-xl overflow-hidden anim-kub-pop my-auto">
        {/* Top Result Banner */}
        <div
          className={`px-5 py-4 border-b-4 border-slate-900 text-center ${
            result.won ? "bg-[#5CE1E6]" : "bg-[#FF595E] text-white"
          }`}
        >
          <div className="inline-flex items-center gap-2 font-display font-extrabold text-2xl sm:text-3xl">
            {result.won ? (
              <>
                <Trophy className="w-7 h-7 text-amber-600" />
                <span>จับโป๊ะสำเร็จ! GOTCHA!</span>
              </>
            ) : result.isTimeout ? (
              <>
                <Skull className="w-7 h-7" />
                <span>หมดเวลา 90 วินาที!</span>
              </>
            ) : (
              <>
                <Skull className="w-7 h-7" />
                <span>หลงกลสับขาหลอกเข้าเต็มเปา!</span>
              </>
            )}
          </div>
          <div className="mt-1 inline-flex items-center gap-1.5 bg-white text-slate-900 border-2 border-slate-900 rounded-full px-3 py-0.5 text-xs sm:text-sm font-extrabold">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            ฉายานักสืบ: {result.detectiveTitle}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 space-y-4">
          {/* Culprit Reveal + Confession / Taunt */}
          <div className="flex flex-col sm:flex-row items-center gap-3 bg-white border-3 border-slate-900 rounded-2xl p-3 shadow-[3px_3px_0px_#0f172a]">
            <div className="w-32 h-36 sm:w-36 sm:h-40 shrink-0">
              <CulpritSvg
                action={result.won ? "PUPPY_PLEAD" : "SMUG_TEASE"}
                isTalking={isTalking}
                endState={result.won ? "caught" : "smug_win"}
              />
            </div>
            <div className="flex-1 space-y-2 text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                <span className="bg-rose-200 border-2 border-slate-900 rounded-full px-2.5 py-0.5">
                  คนร้ายตัวจริง: {culpritProfile.thaiName} ({culpritProfile.role})
                </span>
              </div>
              <p className="font-display font-bold text-sm sm:text-base text-slate-900 bg-amber-50 border-2 border-slate-900 rounded-xl p-2.5">
                &ldquo;{result.culpritReply}&rdquo;
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong className="text-slate-900">เฉลยความจริง:</strong>{" "}
                {result.culpritExplanation}
              </p>
            </div>
          </div>

          {/* Payout Stats Grid */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="arcade-card bg-white p-2.5">
              <div className="text-[11px] font-bold text-slate-500">
                คำถามที่ใช้
              </div>
              <div className="font-display font-extrabold text-xl text-slate-900">
                {result.questionsUsed} / 4
              </div>
            </div>
            <div className="arcade-card bg-amber-100 p-2.5">
              <div className="text-[11px] font-bold text-slate-700">
                {isPracticeMode ? "รางวัลจำลอง" : "เงินรางวัลนำจับ"}
              </div>
              <div className="font-display font-extrabold text-lg sm:text-xl text-emerald-700">
                {result.rewardTkub.toFixed(2)} {currencySymbol}
              </div>
            </div>
            <div className="arcade-card bg-white p-2.5">
              <div className="text-[11px] font-bold text-slate-500">
                {isPracticeMode ? "โหมดการเล่น" : "กำไรสุทธิ"}
              </div>
              <div
                className={`font-display font-extrabold text-lg sm:text-xl ${
                  isPracticeMode
                    ? "text-violet-700"
                    : result.netProfitTkub >= 0
                      ? "text-emerald-600"
                      : "text-rose-600"
                }`}
              >
                {isPracticeMode
                  ? "ซ้อมมือ"
                  : `${result.netProfitTkub >= 0 ? "+" : ""}${result.netProfitTkub.toFixed(2)} ${currencySymbol}`}
              </div>
            </div>
          </div>

          {/* On-Chain Transaction Proof Link (KUB Scan / Solscan) */}
          {explorerUrl && result.payoutTxHash && (
            <a
              href={explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="arcade-btn w-full bg-emerald-300 hover:bg-emerald-400 px-4 py-2.5 flex items-center justify-center gap-2 text-xs sm:text-sm font-extrabold text-slate-900"
            >
              <ExternalLink className="w-4 h-4" />
              <span>ดูหลักฐานโอนรางวัลจริงบน {explorerName}</span>
            </a>
          )}

          {result.settlementWarning && !isPracticeMode && (
            <div className="text-[11px] font-semibold text-amber-800 bg-amber-100 border-2 border-slate-900 rounded-xl px-3 py-2 text-center">
              หมายเหตุ On-Chain: {result.settlementWarning}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={onPlayAgain}
              className="flex-1 arcade-btn bg-[#FFD166] hover:bg-amber-300 px-5 py-3 font-display font-extrabold text-base text-slate-900 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
              <span>ลุยคดีต่อไป!</span>
            </button>
            <button
              type="button"
              onClick={onBackToLobby}
              className="arcade-btn bg-white hover:bg-slate-100 px-4 py-3 font-display font-bold text-sm text-slate-900 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>กลับหน้าแรก</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
