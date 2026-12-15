"use client";

import React from "react";
import {
  Clock,
  Pause,
  Volume2,
  VolumeX,
  Wallet,
  Coins,
  Home,
} from "lucide-react";

interface HeaderBountyBarProps {
  timeLeft: number;
  timerPaused: boolean;
  pauseReason: string | null;
  questionsUsed: number;
  currentRewardTier: number;
  currencySymbol: string;
  chainLabel: string;
  isMainnet: boolean;
  isPracticeMode: boolean;
  walletAddress: string | null;
  walletBalanceText: string | null;
  walletConnectLabel: string;
  soundMuted: boolean;
  onToggleSound: () => void;
  onConnectWallet: () => void;
  onReturnLobby: () => void;
}

const BOUNTY_TIERS = [
  { label: "0-1 คำถาม", short: "≤1Q", amount: 0.3, minQ: 0, maxQ: 1 },
  { label: "2 คำถาม", short: "2Q", amount: 0.25, minQ: 2, maxQ: 2 },
  { label: "3 คำถาม", short: "3Q", amount: 0.2, minQ: 3, maxQ: 3 },
  { label: "4 คำถาม", short: "4Q", amount: 0.15, minQ: 4, maxQ: 99 },
];

export function HeaderBountyBar({
  timeLeft,
  timerPaused,
  pauseReason,
  questionsUsed,
  currentRewardTier,
  currencySymbol,
  chainLabel,
  isMainnet,
  isPracticeMode,
  walletAddress,
  walletBalanceText,
  walletConnectLabel,
  soundMuted,
  onToggleSound,
  onConnectWallet,
  onReturnLobby,
}: HeaderBountyBarProps) {
  const isUrgent = timeLeft <= 15 && !timerPaused;
  const shortAddr = walletAddress
    ? `${walletAddress.slice(0, 5)}...${walletAddress.slice(-4)}`
    : null;

  return (
    <header className="sticky top-0 z-30 w-full bg-[#FFD166] border-b-4 border-slate-900 px-2.5 sm:px-4 py-1.5 sm:py-2 shrink-0">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        {/* Left: Home + Brand + Chain + Mode */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onReturnLobby}
            className="arcade-btn bg-white hover:bg-amber-100 p-1.5 sm:p-2 cursor-pointer"
            title="กลับหน้าแรก"
            aria-label="กลับหน้าแรก"
          >
            <Home className="w-4 h-4 text-slate-900" />
          </button>
          <span className="font-display font-extrabold text-base sm:text-xl tracking-tight text-slate-900">
            KUBprit!
          </span>
          <span
            className={`hidden md:inline text-[10px] sm:text-xs font-extrabold px-2 py-0.5 rounded-full border-2 border-slate-900 ${
              isMainnet
                ? "bg-rose-200 text-slate-900"
                : "bg-sky-200 text-slate-900"
            }`}
          >
            {chainLabel}
          </span>
          <span
            className={`text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full border-2 border-slate-900 ${
              isPracticeMode
                ? "bg-violet-200 text-slate-900"
                : "bg-emerald-300 text-slate-900"
            }`}
          >
            {isPracticeMode ? "ซ้อมมือฟรี" : currencySymbol}
          </span>
        </div>

        {/* Center: Countdown Timer + Bounty Ladder */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Fair Timer */}
          <div
            className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 rounded-xl border-3 border-slate-900 shadow-[3px_3px_0px_#0f172a] font-display font-extrabold text-sm sm:text-lg ${
              timerPaused
                ? "bg-sky-200 text-slate-900"
                : isUrgent
                  ? "bg-rose-500 text-white animate-pulse"
                  : "bg-white text-slate-900"
            }`}
          >
            {timerPaused ? (
              <Pause className="w-4 h-4 shrink-0" />
            ) : (
              <Clock className="w-4 h-4 shrink-0" />
            )}
            <span className="tabular-nums">{timeLeft}s</span>
            {timerPaused && (
              <span className="hidden md:inline text-[11px] font-sans font-bold bg-white/80 text-slate-900 px-1.5 py-0.5 rounded-md border border-slate-900">
                {pauseReason || "หยุดเวลาชั่วคราว"}
              </span>
            )}
          </div>

          {/* Desktop Bounty Ladder (0.30 -> 0.25 -> 0.20 -> 0.15) */}
          <div className="hidden lg:flex items-center gap-1 bg-white border-3 border-slate-900 rounded-xl px-2 py-1 shadow-[3px_3px_0px_#0f172a]">
            <Coins className="w-4 h-4 text-amber-500 mr-1" />
            {BOUNTY_TIERS.map((tier) => {
              const isCurrent =
                questionsUsed >= tier.minQ && questionsUsed <= tier.maxQ;
              const isPassed = questionsUsed > tier.maxQ;
              return (
                <div
                  key={tier.short}
                  className={`px-2 py-0.5 rounded-lg text-xs font-bold border-2 transition-all ${
                    isCurrent
                      ? "bg-emerald-300 border-slate-900 text-slate-950 scale-105"
                      : isPassed
                        ? "bg-slate-100 border-transparent text-slate-400 line-through"
                        : "bg-amber-50 border-transparent text-slate-700"
                  }`}
                >
                  {tier.short}: {tier.amount.toFixed(2)}
                </div>
              );
            })}
            <span className="text-[11px] font-bold text-slate-600 ml-1">
              {currencySymbol}
            </span>
          </div>

          {/* Mobile Compact Current Bounty Badge */}
          <div className="flex lg:hidden items-center gap-1 bg-emerald-300 border-3 border-slate-900 rounded-xl px-2 py-1 shadow-[2px_2px_0px_#0f172a] text-xs font-extrabold text-slate-900">
            <Coins className="w-3.5 h-3.5 shrink-0" />
            <span className="tabular-nums">
              {currentRewardTier.toFixed(2)} {currencySymbol}
            </span>
          </div>
        </div>

        {/* Right: Questions Quota + Wallet + Mute */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="hidden sm:flex items-center gap-1 bg-white border-2 border-slate-900 rounded-lg px-2 py-1 text-xs font-bold">
            <span>คำถาม:</span>
            <span
              className={
                questionsUsed >= 4 ? "text-rose-600 font-extrabold" : "text-slate-900"
              }
            >
              {questionsUsed}/4
            </span>
          </div>

          <button
            type="button"
            onClick={onConnectWallet}
            className="hidden sm:inline-flex arcade-btn bg-white hover:bg-sky-100 px-2.5 py-1 text-xs font-bold items-center gap-1.5 cursor-pointer"
          >
            <Wallet className="w-3.5 h-3.5 text-slate-900" />
            {shortAddr ? (
              <span>
                {shortAddr} {walletBalanceText ? `(${walletBalanceText})` : ""}
              </span>
            ) : (
              <span>{walletConnectLabel}</span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className="arcade-btn bg-white hover:bg-amber-100 p-1.5 sm:p-2 cursor-pointer"
            title={soundMuted ? "เปิดเสียง" : "ปิดเสียง"}
            aria-label={soundMuted ? "เปิดเสียง" : "ปิดเสียง"}
          >
            {soundMuted ? (
              <VolumeX className="w-4 h-4 text-rose-500" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-600" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Pause Notice Strip (when timer is paused waiting for AI/TTS) */}
      {timerPaused && pauseReason && (
        <div className="md:hidden mt-1 text-center text-[11px] font-bold bg-sky-100 border-2 border-slate-900 rounded-lg py-0.5 px-2 text-slate-900">
          ⏸ หยุดเวลาชั่วคราว: {pauseReason}
        </div>
      )}
    </header>
  );
}
