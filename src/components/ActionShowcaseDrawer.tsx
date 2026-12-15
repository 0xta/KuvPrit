"use client";

import React, { useEffect, useState } from "react";
import { Play, Square, Volume2, VolumeX, X, Sparkles } from "lucide-react";
import {
  ACTION_META,
  ALL_CHARACTER_ACTIONS,
  SUSPECT_PROFILES,
  type CharacterAction,
  type SuspectId,
} from "./characters/characterActions";
import { SuspectPeteSVG } from "./characters/SuspectPeteSVG";
import { SuspectJateSVG } from "./characters/SuspectJateSVG";
import { SuspectBotSVG } from "./characters/SuspectBotSVG";
import { playActionSfx, playClickPop } from "@/lib/soundEffects";

interface ActionShowcaseDrawerProps {
  open: boolean;
  onClose: () => void;
}

type ViewMode = "all" | SuspectId;

export function ActionShowcaseDrawer({
  open,
  onClose,
}: ActionShowcaseDrawerProps) {
  const [selectedAction, setSelectedAction] =
    useState<CharacterAction>("SWEAT_WATERFALL");
  const [viewMode, setViewMode] = useState<ViewMode>("all");
  const [isTalking, setIsTalking] = useState(false);
  const [autoCycle, setAutoCycle] = useState(false);
  const [playSfx, setPlaySfx] = useState(true);

  useEffect(() => {
    if (!open || !autoCycle) return;
    const interval = setInterval(() => {
      setSelectedAction((prev) => {
        const idx = ALL_CHARACTER_ACTIONS.indexOf(prev);
        const next =
          ALL_CHARACTER_ACTIONS[(idx + 1) % ALL_CHARACTER_ACTIONS.length];
        if (playSfx) playActionSfx(next);
        return next;
      });
    }, 1800);
    return () => clearInterval(interval);
  }, [open, autoCycle, playSfx]);

  if (!open) return null;

  const meta = ACTION_META[selectedAction];

  const handleSelectAction = (act: CharacterAction) => {
    setSelectedAction(act);
    if (playSfx) playActionSfx(act);
  };

  const renderSuspectCard = (id: SuspectId) => {
    const profile = SUSPECT_PROFILES[id];
    const SvgComp =
      id === "pete"
        ? SuspectPeteSVG
        : id === "jate"
          ? SuspectJateSVG
          : SuspectBotSVG;

    return (
      <div
        key={id}
        className={`arcade-card ${profile.bgClass} p-3 flex flex-col items-center justify-between`}
      >
        <div className="w-full flex items-center justify-between gap-1 mb-1">
          <span
            className={`text-xs font-bold px-2 py-0.5 rounded-full border-2 border-slate-900 ${profile.badgeClass}`}
          >
            {profile.thaiName}
          </span>
          <span className="text-[11px] font-semibold text-slate-700 truncate">
            {profile.role}
          </span>
        </div>
        <div className="w-36 h-40 sm:w-44 sm:h-48">
          <SvgComp action={selectedAction} isTalking={isTalking} />
        </div>
        <div className="mt-1 bg-white border-2 border-slate-900 rounded-xl px-2.5 py-1 text-xs font-semibold text-slate-800 text-center w-full">
          &ldquo;{meta.miniBubbles[id === "pete" ? 0 : id === "jate" ? 1 : 2] ?? meta.miniBubbles[0]}&rdquo;
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Action Showcase Drawer - ทดสอบ 12 ท่าทางผู้ต้องสงสัย"
    >
      <div className="arcade-card-lg bg-[#FEF6E4] w-full max-w-5xl max-h-[94dvh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 py-3 bg-[#FFD166] border-b-4 border-slate-900">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-5 h-5 shrink-0 text-slate-900" />
            <div className="min-w-0">
              <h2 className="font-display font-bold text-base sm:text-xl text-slate-900 truncate">
                ตู้โชว์ 12 ท่าทางเก็บทรงไม่อยู่ (Action Showcase)
              </h2>
              <p className="text-xs text-slate-800 hidden sm:block">
                กดทดสอบดูท่าทางทั้ง 12 แบบของน้องพีท พี่เจต และป้าบอท V.2 พร้อมเสียงเอฟเฟกต์
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              playClickPop();
              onClose();
            }}
            className="arcade-btn bg-white hover:bg-rose-100 p-2 text-slate-900 cursor-pointer"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", label: "ทั้ง 3 ตัว" },
                  { id: "pete", label: "น้องพีท" },
                  { id: "jate", label: "พี่เจต" },
                  { id: "bot", label: "ป้าบอท V.2" },
                ] as { id: ViewMode; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    playClickPop();
                    setViewMode(tab.id);
                  }}
                  className={`arcade-btn px-3 py-1.5 text-xs sm:text-sm font-bold cursor-pointer ${
                    viewMode === tab.id
                      ? "bg-slate-900 text-amber-300"
                      : "bg-white text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  playClickPop();
                  setIsTalking((v) => !v);
                }}
                className={`arcade-btn px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  isTalking
                    ? "bg-pink-400 text-slate-900"
                    : "bg-white text-slate-900"
                }`}
              >
                {isTalking ? "🗣️ กำลังขยับปากพูด" : "🤐 โหมดปากปกติ"}
              </button>

              <button
                type="button"
                onClick={() => {
                  playClickPop();
                  setAutoCycle((v) => !v);
                }}
                className={`arcade-btn px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                  autoCycle
                    ? "bg-emerald-400 text-slate-900"
                    : "bg-white text-slate-900"
                }`}
              >
                {autoCycle ? (
                  <>
                    <Square className="w-3.5 h-3.5" /> หยุดวนท่า
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> วนครบ 12 ท่า
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setPlaySfx((v) => !v)}
                className="arcade-btn bg-white px-2.5 py-1.5 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                title="เปิด/ปิดเสียงเอฟเฟกต์"
              >
                {playSfx ? (
                  <Volume2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                )}
                SFX
              </button>
            </div>
          </div>

          {/* Active Action Banner */}
          <div className="arcade-card bg-white px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{meta.emoji}</span>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-display font-bold text-base sm:text-lg text-slate-900">
                    {meta.thaiName}
                  </span>
                  <code className="text-[11px] font-mono font-bold bg-amber-200 border-2 border-slate-900 rounded-md px-1.5 py-0.5">
                    {meta.code}
                  </code>
                </div>
                <p className="text-xs text-slate-600">{meta.shortDesc}</p>
              </div>
            </div>
            <span className="text-xs font-bold bg-violet-200 border-2 border-slate-900 rounded-full px-2.5 py-0.5">
              ท่าที่ {ALL_CHARACTER_ACTIONS.indexOf(selectedAction) + 1} / 12
            </span>
          </div>

          {/* Live SVG Character Stage */}
          <div
            className={`grid gap-3 ${
              viewMode === "all"
                ? "grid-cols-1 sm:grid-cols-3"
                : "grid-cols-1 max-w-xs mx-auto"
            }`}
          >
            {viewMode === "all"
              ? (["pete", "jate", "bot"] as SuspectId[]).map(renderSuspectCard)
              : renderSuspectCard(viewMode)}
          </div>

          {/* 12 Action Selector Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {ALL_CHARACTER_ACTIONS.map((act, index) => {
              const item = ACTION_META[act];
              const active = act === selectedAction;
              return (
                <button
                  key={act}
                  type="button"
                  onClick={() => handleSelectAction(act)}
                  className={`arcade-btn text-left px-2.5 py-2 cursor-pointer ${
                    active
                      ? "bg-[#FF6B9D] text-slate-950"
                      : "bg-white hover:bg-amber-100 text-slate-900"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-base">{item.emoji}</span>
                    <span className="text-xs font-bold truncate">
                      {index + 1}. {item.thaiName}
                    </span>
                  </div>
                  <div className="text-[10px] font-mono opacity-75 truncate mt-0.5">
                    {item.code}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
