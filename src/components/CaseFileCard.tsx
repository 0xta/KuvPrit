"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  FileSearch,
  SearchCheck,
  MessageSquareText,
} from "lucide-react";
import {
  SUSPECT_PROFILES,
  type SuspectId,
} from "./characters/characterActions";

export interface InterrogationLogItem {
  id: string;
  suspectId: SuspectId;
  question: string;
  replyText: string;
}

interface CaseFileCardProps {
  caseTitle: string;
  caseSummary: string;
  clues: [string, string];
  questionsUsed: number;
  logs: InterrogationLogItem[];
}

export function CaseFileCard({
  caseTitle,
  caseSummary,
  clues,
  questionsUsed,
  logs,
}: CaseFileCardProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  return (
    <>
      {/* Mobile (< lg): Collapsible Sticky Clue + Log Drawer */}
      <div className="lg:hidden px-2.5 pt-1.5 shrink-0">
        <div className="arcade-card bg-white overflow-hidden">
          <button
            type="button"
            onClick={() => setMobileExpanded((v) => !v)}
            className="w-full flex items-center justify-between gap-2 px-3 py-1.5 bg-amber-100 text-left cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <FileSearch className="w-4 h-4 shrink-0 text-amber-700" />
              <span className="font-display font-bold text-xs sm:text-sm text-slate-900 truncate">
                {caseTitle}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[10px] font-extrabold bg-rose-200 border-2 border-slate-900 rounded-full px-2 py-0.5">
                เบาะแส &amp; บันทึก ({logs.length})
              </span>
              {mobileExpanded ? (
                <ChevronUp className="w-4 h-4 text-slate-900" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-900" />
              )}
            </div>
          </button>

          {mobileExpanded && (
            <div className="p-2.5 space-y-2 border-t-3 border-slate-900 bg-white text-xs max-h-[42dvh] overflow-y-auto">
              <p className="text-slate-700 font-medium leading-snug">
                {caseSummary}
              </p>
              <div className="space-y-1.5">
                {clues.map((clue, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-1.5 bg-amber-50 border-2 border-slate-900 rounded-xl p-2"
                  >
                    <span className="shrink-0 font-extrabold text-[10px] bg-amber-300 border border-slate-900 rounded-md px-1.5 py-0.5">
                      #{i + 1}
                    </span>
                    <span className="text-slate-900 font-semibold leading-snug">
                      {clue}
                    </span>
                  </div>
                ))}
              </div>

              {logs.length > 0 && (
                <div className="space-y-1.5 pt-1 border-t-2 border-slate-200">
                  <div className="font-extrabold text-[11px] text-slate-700">
                    บันทึกคำให้การ ({logs.length})
                  </div>
                  {logs.map((item) => {
                    const prof = SUSPECT_PROFILES[item.suspectId];
                    return (
                      <div
                        key={item.id}
                        className="bg-slate-50 border-2 border-slate-900 rounded-xl p-2 space-y-0.5"
                      >
                        <div className="font-bold text-slate-700">
                          คุณ → {prof.thaiName}: &ldquo;{item.question}&rdquo;
                        </div>
                        <div className="text-slate-900 font-semibold pl-2 border-l-3 border-amber-400">
                          &ldquo;{item.replyText}&rdquo;
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 pt-0.5">
                <span>โควตาคำถามที่ใช้ไปแล้ว</span>
                <span className="text-slate-900">{questionsUsed} / 4 คำถาม</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Desktop (>= lg): Dedicated Scrollable Left Frame (Case Dossier + Testimony Log) */}
      <aside className="hidden lg:flex flex-col gap-2.5 w-full h-full min-h-0 overflow-hidden">
        {/* Frame 1A: Case Dossier & 2 Clues (independently scrollable if needed) */}
        <div className="arcade-card bg-white flex flex-col max-h-[54%] min-h-0 overflow-hidden shrink-0">
          <div className="bg-[#FF6B9D] border-b-4 border-slate-900 px-3.5 py-2 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <FileSearch className="w-4 h-4 text-slate-900" />
              <span className="font-display font-extrabold text-sm text-slate-950">
                แฟ้มคดีลับ (TOP SECRET)
              </span>
            </div>
            <span className="text-[11px] font-extrabold bg-white border-2 border-slate-900 rounded-full px-2 py-0.5">
              Q {questionsUsed}/4
            </span>
          </div>

          <div className="p-3 space-y-2.5 overflow-y-auto min-h-0">
            <div>
              <h2 className="font-display font-bold text-base text-slate-900 leading-snug">
                {caseTitle}
              </h2>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                {caseSummary}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-slate-800">
                <SearchCheck className="w-4 h-4 text-emerald-600" />
                หลักฐานในที่เกิดเหตุ (2 ชิ้น)
              </div>
              {clues.map((clue, i) => (
                <div
                  key={i}
                  className="bg-amber-50 border-2 border-slate-900 rounded-xl p-2 shadow-[2px_2px_0px_#0f172a] flex items-start gap-2"
                >
                  <span className="shrink-0 bg-[#FFD166] border-2 border-slate-900 rounded-lg px-1.5 py-0.5 text-[11px] font-extrabold">
                    #{i + 1}
                  </span>
                  <p className="text-xs font-semibold text-slate-900 leading-snug">
                    {clue}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Frame 1B: Scrollable Interrogation Testimony Log */}
        <div className="arcade-card bg-white flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="bg-sky-200 border-b-3 border-slate-900 px-3.5 py-2 flex items-center justify-between gap-1.5 shrink-0">
            <div className="flex items-center gap-1.5">
              <MessageSquareText className="w-4 h-4 text-slate-900" />
              <span className="font-display font-bold text-xs text-slate-900">
                บันทึกคำให้การ ({logs.length})
              </span>
            </div>
            <span className="text-[10px] font-bold text-slate-700">
              เลื่อนอ่านได้
            </span>
          </div>
          <div className="p-2.5 overflow-y-auto space-y-2 text-xs flex-1 min-h-0">
            {logs.length === 0 ? (
              <p className="text-slate-500 text-center py-6">
                แตะเลือกผู้ต้องสงสัยทางขวา แล้วพิมพ์คำถามจับโป๊ะได้เลย!
              </p>
            ) : (
              logs.map((item) => {
                const prof = SUSPECT_PROFILES[item.suspectId];
                return (
                  <div
                    key={item.id}
                    className="bg-slate-50 border-2 border-slate-900 rounded-xl p-2 space-y-1"
                  >
                    <div className="font-bold text-slate-700 leading-snug">
                      คุณ →{" "}
                      <span
                        className={`px-1.5 py-0.5 rounded-md border border-slate-900 ${prof.badgeClass}`}
                      >
                        {prof.thaiName}
                      </span>
                      : &ldquo;{item.question}&rdquo;
                    </div>
                    <div className="text-slate-900 font-semibold pl-2 border-l-3 border-amber-400 leading-snug">
                      &ldquo;{item.replyText}&rdquo;
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
