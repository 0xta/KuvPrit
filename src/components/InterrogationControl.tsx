"use client";

import React, { useRef, useState, useSyncExternalStore } from "react";
import { Mic, MicOff, Send, Siren, Check, X } from "lucide-react";
import {
  SUSPECT_PROFILES,
  type SuspectId,
} from "./characters/characterActions";
import { playClickPop } from "@/lib/soundEffects";

interface InterrogationControlProps {
  selectedSuspect: SuspectId;
  quickQuestions: [string, string, string];
  questionsUsed: number;
  isBusy: boolean;
  onAskQuestion: (question: string) => void;
  onAccuse: (suspectId: SuspectId) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export function InterrogationControl({
  selectedSuspect,
  quickQuestions,
  questionsUsed,
  isBusy,
  onAskQuestion,
  onAccuse,
}: InterrogationControlProps) {
  const [inputText, setInputText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState<SuspectId | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const sttSupported = useSyncExternalStore(
    () => () => {},
    () => {
      const win = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      };
      return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
    },
    () => false
  );

  const isQuestionLocked = questionsUsed >= 4;
  const targetProfile = SUSPECT_PROFILES[selectedSuspect];
  const confirmAccuse = confirmTarget === selectedSuspect;

  const handleToggleMic = () => {
    if (isBusy || isQuestionLocked) return;
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const RecClass = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!RecClass) return;

    try {
      const rec = new RecClass();
      rec.lang = "th-TH";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript?.trim();
        if (transcript) {
          setInputText(transcript);
        }
      };
      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
      rec.start();
      setIsListening(true);
      playClickPop();
    } catch {
      setIsListening(false);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = inputText.trim();
    if (!q || isBusy || isQuestionLocked) return;
    setInputText("");
    setConfirmTarget(null);
    onAskQuestion(q);
  };

  return (
    <section className="w-full bg-white border-t-4 border-slate-900 lg:border-4 lg:rounded-2xl lg:shadow-[4px_4px_0px_#0f172a] px-2.5 sm:px-3.5 py-2 shrink-0">
      <div className="w-full space-y-1.5">
        {/* Quick Ask Chips (Thumb-friendly on mobile, clean 3-column fit on desktop) */}
        {!isQuestionLocked ? (
          <div className="flex lg:grid lg:grid-cols-3 items-center gap-1.5 overflow-x-auto lg:overflow-visible pb-0.5 no-scrollbar">
            {quickQuestions.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                disabled={isBusy}
                title={chip}
                onClick={() => {
                  playClickPop();
                  setConfirmTarget(null);
                  onAskQuestion(chip);
                }}
                className="shrink-0 lg:shrink lg:min-w-0 arcade-btn bg-amber-100 hover:bg-amber-200 disabled:opacity-50 px-2.5 py-1.5 text-[11px] sm:text-xs font-bold text-slate-900 cursor-pointer lg:truncate text-left lg:text-center"
              >
                💬 {chip}
              </button>
            ))}
          </div>
        ) : (
          <div className="bg-rose-100 border-2 border-slate-900 rounded-xl px-3 py-1.5 text-center text-xs sm:text-sm font-extrabold text-rose-700">
            🔒 ใช้โควตาครบ 4 คำถามแล้ว! เลือกผู้ต้องสงสัยแล้วกดปุ่มแดง &ldquo;ชี้ตัวคนร้าย!&rdquo; เลย!
          </div>
        )}

        {/* Main Input Row + Accuse Button */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {/* Question Form */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-1.5 flex-1 min-w-0"
          >
            {sttSupported && (
              <button
                type="button"
                disabled={isBusy || isQuestionLocked}
                onClick={handleToggleMic}
                className={`arcade-btn min-h-[48px] min-w-[48px] flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50 ${
                  isListening
                    ? "bg-rose-500 text-white animate-pulse"
                    : "bg-sky-200 hover:bg-sky-300 text-slate-900"
                }`}
                title="กดพูดคำถามภาษาไทยผ่านไมโครโฟน"
                aria-label="พูดคำถามผ่านไมโครโฟน"
              >
                {isListening ? (
                  <MicOff className="w-5 h-5" />
                ) : (
                  <Mic className="w-5 h-5" />
                )}
              </button>
            )}

            <input
              type="text"
              value={inputText}
              disabled={isBusy || isQuestionLocked}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                isQuestionLocked
                  ? "ครบ 4 คำถามแล้ว — กดชี้ตัวคนร้ายเลย!"
                  : isListening
                    ? "กำลังฟังเสียงภาษาไทย..."
                    : `ซักฟอก ${targetProfile.thaiName} เลย...`
              }
              maxLength={180}
              className="flex-1 min-w-0 min-h-[48px] px-3 py-2 text-sm font-semibold bg-[#FEF6E4] border-3 border-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={isBusy || isQuestionLocked || !inputText.trim()}
              className="arcade-btn min-h-[48px] px-3.5 sm:px-4 bg-[#5CE1E6] hover:bg-cyan-300 disabled:opacity-50 text-slate-900 font-display font-bold text-sm inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span className="hidden xs:inline sm:inline">ถาม</span>
            </button>
          </form>

          {/* Big Red Accuse Button (with safe 1-tap confirm to prevent accidental press on mobile) */}
          <div className="shrink-0">
            {!confirmAccuse ? (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => {
                  playClickPop();
                  setConfirmTarget(selectedSuspect);
                }}
                className="w-full sm:w-auto arcade-btn min-h-[48px] px-4 bg-[#FF595E] hover:bg-rose-500 disabled:opacity-50 text-white font-display font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Siren className="w-5 h-5 shrink-0" />
                <span>ชี้ตัว {targetProfile.thaiName}!</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => {
                    setConfirmTarget(null);
                    onAccuse(selectedSuspect);
                  }}
                  className="flex-1 sm:flex-none arcade-btn min-h-[48px] px-3.5 bg-red-600 hover:bg-red-700 text-white font-display font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer animate-pulse"
                >
                  <Check className="w-4 h-4" />
                  <span>ยืนยัน! แกนั่นแหละคนร้าย!</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmTarget(null)}
                  className="arcade-btn min-h-[48px] px-3 bg-slate-100 hover:bg-slate-200 text-slate-900 cursor-pointer"
                  aria-label="ยกเลิกการชี้ตัว"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
