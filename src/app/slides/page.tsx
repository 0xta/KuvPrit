"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Home,
  Play,
  Maximize2,
  Minimize2,
  StickyNote,
  LayoutGrid,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Globe,
  Coins,
  Cpu,
  Trophy,
  X,
} from "lucide-react";
import {
  ACTION_META,
  ALL_CHARACTER_ACTIONS,
  SUSPECT_PROFILES,
  type CharacterAction,
} from "@/components/characters/characterActions";
import { SuspectPeteSVG } from "@/components/characters/SuspectPeteSVG";
import { SuspectJateSVG } from "@/components/characters/SuspectJateSVG";
import { SuspectBotSVG } from "@/components/characters/SuspectBotSVG";
import { ActionShowcaseDrawer } from "@/components/ActionShowcaseDrawer";
import { playActionSfx, playClickPop } from "@/lib/soundEffects";

interface SlideMeta {
  number: number;
  tag: string;
  title: string;
  speakerNote: string;
}

const SLIDES: SlideMeta[] = [
  {
    number: 1,
    tag: "COVER · 15 DEC 2026",
    title: "KUBprit! (คับ-ปริต! จับโป๊ะก๊วนออฟฟิศ)",
    speakerNote:
      "เปิดด้วยคำถามชวนขำ: 'เคยไหมครับ ของกินในตู้เย็นออฟฟิศหาย หรือมีคนเผลอ Deploy ขึ้น Prod วันศุกร์ 5 โมงเย็น แต่ไม่มีใครยอมรับ? วันนี้เราเปลี่ยนดราม่าออฟฟิศให้เป็นเกม AI Arcade 90 วินาทีที่จ่ายรางวัลจริงบน KUB Chain ครับ!'",
  },
  {
    number: 2,
    tag: "THE PROBLEM",
    title: "ทำไมเกม Web3 & AI Chat ทั่วไปถึงดึงคนเล่นไม่อยู่?",
    speakerNote:
      "ชี้ให้กรรมการเห็นว่าเกม Web3 หลายตัวน่าเบื่อเน้นฟาร์มและกดเซ็น Gas หลายรอบ ส่วน AI Chat Demo มีแต่ข้อความยาวๆ ไม่มีแรงกดดันหรือตัวละครมีชีวิต — เราเลยรวมความฮา ความเร็ว และ On-Chain Bounty เข้าด้วยกัน",
  },
  {
    number: 3,
    tag: "THE SOLUTION",
    title: "พบกับ KUBprit! เกมไต่สวนความเร็วสูง 90 วินาที",
    speakerNote:
      "แนะนำผู้ต้องสงสัยทั้ง 3 ตัว (น้องพีท, พี่เจต, ป้าบอท V.2) และย้ำจุดขายว่า 'ต่อให้บริสุทธิ์ก็เก็บทรงไม่อยู่ทุกคน!' รองรับทั้ง Desktop 2-Frame ไม่ล้นจอและ Mobile 375px พร้อมโหมดซ้อมมือฟรี",
  },
  {
    number: 4,
    tag: "SECRET SAUCE · AI ENGINE",
    title: "Dual-Layer AI Bluffing Engine (gpt-6-luna) × 12 SVG Actions",
    speakerNote:
      "ลองคลิกปุ่มท่าทางบนสไลด์ให้กรรมการดูสดๆ! ย้ำว่า AI (gpt-6-luna) ไม่ได้แค่ตอบแชต แต่กำกับทั้งท่าทางคนตอบ + สั่งเพื่อนข้างๆ สะดุ้งรับลูก (bystanderReaction) เป็น Structured JSON พร้อมจับเวลาแฟร์ 90 วิ",
  },
  {
    number: 5,
    tag: "ARCADE ECONOMY",
    title: "เศรษฐศาสตร์เกมที่สมดุล: ทักษะจับโป๊ะทำกำไรสูงสุด 3.0x",
    speakerNote:
      "ชี้คณิตศาสตร์ EV: ถ้าสุ่มเดามั่ว 1 ใน 3 จะได้ค่าคาดหวัง 1/3 × 0.30 = 0.10 (แค่เท่าทุน) ผู้เล่นต้องแยกแยะระหว่างท่าทางหลอกกับความขัดแย้งทางหลักฐานจริงๆ ถึงจะทำกำไรจากกองกลางได้!",
  },
  {
    number: 6,
    tag: "KUB CHAIN ENGINEERING",
    title: "Deploy จริงแล้ววันนี้ทั้ง KUB Mainnet & Testnet (+ Solana USDT)",
    speakerNote:
      "จุดโชว์ Technical Depth: เราแก้ปัญหาจริงของ KUB EVM ครบทั้ง evm_version = 'paris' (ไร้ PUSH0 0x5f), Legacy Gas, Auto-RPC Fallback, แยกสิทธิ์ owner/gameMaster จ่ายรางวัลอัตโนมัติไม่เสีย Gas รอบสอง และ Deploy จริงบน KUB Mainnet แล้ว!",
  },
  {
    number: 7,
    tag: "CLOUD & PRODUCTION",
    title: "สถาปัตยกรรมพร้อมสเกลบน Vercel & Tencent Cloud",
    speakerNote:
      "ย้ำความพร้อมระดับ Production: มี Live Telemetry (/api/stats), Upstash Redis + AES-256-GCM Cold-Start Fallback, คลังสำรอง 8 คดีกันเน็ตล่มหน้างาน และพร้อมขยายด้วย Tencent Cloud EdgeOne / Lighthouse",
  },
  {
    number: 8,
    tag: "LIVE DEMO PLAYBOOK",
    title: "LIVE DEMO TIME! (90 วินาทีบนเวที)",
    speakerNote:
      "กดปุ่มเปิดตู้โชว์ 12 ท่าทาง หรือสลับไปหน้า /play เพื่อซักฟอกโชว์กรรมการสดๆ: ชี้ให้ดู Ambient Fidget → ยิงคำถามโชว์ Pause Timer + Bystander Reaction → กด GOTCHA! → โชว์ KUB Scan Tx & สถิติอัปเดตสด!",
  },
  {
    number: 9,
    tag: "TRACTION & ROADMAP",
    title: "สิ่งที่ Ship วันนี้, แผนต่อยอด 2027 & ขอบคุณครับ!",
    speakerNote:
      "สรุปปิดฉากสั้นกระชับ: ของจริงเล่นได้แล้ววันนี้บน KUB Mainnet & Testnet, โค้ด Open-Source บน GitHub, พร้อมต่อยอดสู่ KAP-721 Detective Badges, Voice Acting และ Branded Crime Packs — ขอบคุณครับ!",
  },
];

interface LivePoolStats {
  totalGamesPlayed: number;
  kubMainnetKub: string | null;
  kubTestnetTkub: string | null;
  kubTestnetUsdt: string | null;
  openaiModel: string;
  openaiConfigured: boolean;
}

export default function PitchSlidesPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showNotes, setShowNotes] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showcaseOpen, setShowcaseOpen] = useState(false);
  const [slide4Action, setSlide4Action] =
    useState<CharacterAction>("CHUG_DRINK_SHAKE");
  const [liveStats, setLiveStats] = useState<LivePoolStats | null>(null);

  const totalSlides = SLIDES.length;
  const currentSlide = SLIDES[currentIndex];

  const goNext = useCallback(() => {
    setCurrentIndex((i) => Math.min(totalSlides - 1, i + 1));
  }, [totalSlides]);

  const goPrev = useCallback(() => {
    setCurrentIndex((i) => Math.max(0, i - 1));
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () =>
      setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Fetch live KUB Mainnet/Testnet pool stats for Slide 6 & 7
  useEffect(() => {
    fetch("/api/stats", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return;
        setLiveStats({
          totalGamesPlayed: d.stats?.totalGamesPlayed ?? 0,
          kubMainnetKub: d.onChainPools?.kubMainnetKub ?? null,
          kubTestnetTkub: d.onChainPools?.kubTestnetTkub ?? null,
          kubTestnetUsdt: d.onChainPools?.kubTestnetUsdt ?? null,
          openaiModel: d.openai?.model ?? "gpt-6-luna",
          openaiConfigured: Boolean(d.openai?.configured),
        });
      })
      .catch(() => {});
  }, []);

  // Keyboard shortcuts: Left/Right/Space, 1-9, N (notes), G (grid), F (fullscreen), Esc
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showcaseOpen) return;
      if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        goPrev();
      } else if (e.key.toLowerCase() === "n") {
        setShowNotes((v) => !v);
      } else if (e.key.toLowerCase() === "g") {
        setShowGrid((v) => !v);
      } else if (e.key.toLowerCase() === "f") {
        toggleFullscreen();
      } else if (e.key === "Escape") {
        setShowGrid(false);
      } else if (/^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < totalSlides) setCurrentIndex(idx);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, toggleFullscreen, totalSlides, showcaseOpen]);

  const renderSlideBody = () => {
    switch (currentIndex) {
      // =====================================================================
      // SLIDE 1: COVER
      // =====================================================================
      case 0:
        return (
          <div className="h-full flex flex-col justify-center items-center text-center gap-4 px-2">
            <div className="inline-flex items-center gap-2 bg-slate-900 text-amber-300 border-3 border-slate-900 rounded-full px-4 py-1 text-xs sm:text-sm font-extrabold">
              <Zap className="w-4 h-4" />
              <span>AI ARCADE ON KUB CHAIN POWERED BY TENCENT CLOUD · 15 DEC 2026</span>
            </div>

            <div>
              <h1 className="font-display font-extrabold text-5xl sm:text-7xl text-slate-900 tracking-tight">
                KUB<span className="text-[#FF595E]">prit!</span>
              </h1>
              <p className="font-display font-bold text-xl sm:text-3xl text-slate-800 mt-1">
                คับ-ปริต! จับโป๊ะก๊วนออฟฟิศ
              </p>
              <p className="text-sm sm:text-lg font-semibold text-slate-600 mt-1.5 max-w-2xl mx-auto">
                Cute Comedic Speed-Interrogation AI Arcade — จ่าย{" "}
                <strong className="text-slate-900">0.10 KUB/USDT</strong> ซักฟอก AI จอมสับขาหลอกใน{" "}
                <strong className="text-slate-900">90 วินาที</strong> ลุ้นรางวัลคืนสูงสุด{" "}
                <strong className="text-emerald-700">3.0x (0.30)</strong>!
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-5 w-full max-w-2xl pt-1">
              <div className="arcade-card bg-sky-100 p-2 sm:p-3 flex flex-col items-center">
                <div className="w-24 h-26 sm:w-32 sm:h-36">
                  <SuspectPeteSVG action="SWEAT_WATERFALL" />
                </div>
                <span className="text-xs font-extrabold bg-sky-300 border-2 border-slate-900 rounded-full px-2.5 py-0.5 mt-1">
                  น้องพีท · อินเทิร์นขี้ลน
                </span>
              </div>
              <div className="arcade-card bg-emerald-100 p-2 sm:p-3 flex flex-col items-center">
                <div className="w-24 h-26 sm:w-32 sm:h-36">
                  <SuspectJateSVG action="FAKE_SLEEP_PEEK" />
                </div>
                <span className="text-xs font-extrabold bg-emerald-300 border-2 border-slate-900 rounded-full px-2.5 py-0.5 mt-1">
                  พี่เจต · ซีเนียร์หน้าตาย
                </span>
              </div>
              <div className="arcade-card bg-pink-100 p-2 sm:p-3 flex flex-col items-center">
                <div className="w-24 h-26 sm:w-32 sm:h-36">
                  <SuspectBotSVG action="POINT_BLAME" />
                </div>
                <span className="text-xs font-extrabold bg-pink-300 border-2 border-slate-900 rounded-full px-2.5 py-0.5 mt-1">
                  ป้าบอท V.2 · จอมโบ้ย
                </span>
              </div>
            </div>
          </div>
        );

      // =====================================================================
      // SLIDE 2: THE PROBLEM
      // =====================================================================
      case 1:
        return (
          <div className="h-full flex flex-col justify-center gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="arcade-card bg-rose-50 p-5 space-y-3">
                <span className="inline-block bg-rose-300 border-2 border-slate-900 rounded-full px-3 py-0.5 text-xs font-extrabold">
                  ❌ ปัญหาของเกม Web3 ทั่วไป
                </span>
                <h3 className="font-display font-extrabold text-xl text-slate-900">
                  น่าเบื่อ เน้นฟาร์ม &amp; ขั้นตอนยุ่งยาก
                </h3>
                <ul className="space-y-2 text-sm font-semibold text-slate-700 list-disc pl-5">
                  <li>ขาดเสน่ห์และความสนุกทันทีใน 1 นาทีแรก (No Instant Fun)</li>
                  <li>บังคับผู้เล่นกดยืนยัน Gas หลายรอบทั้งเข้าเกม-รับรางวัล</li>
                  <li>ไม่มีมิติของการชิงไหวชิงพริบหรือสร้างไวรัลแชร์ต่อได้</li>
                </ul>
              </div>

              <div className="arcade-card bg-amber-50 p-5 space-y-3">
                <span className="inline-block bg-amber-300 border-2 border-slate-900 rounded-full px-3 py-0.5 text-xs font-extrabold">
                  ❌ ปัญหาของ AI Chat Demo ทั่วไป
                </span>
                <h3 className="font-display font-extrabold text-xl text-slate-900">
                  มีแต่กำแพงตัวหนังสือ ไม่มี Game Loop
                </h3>
                <ul className="space-y-2 text-sm font-semibold text-slate-700 list-disc pl-5">
                  <li>คุยกับ AI แบบแชตแห้งๆ ไม่มีตัวละครแอนิเมชันที่แสดงอารมณ์</li>
                  <li>ไม่มีแรงกดดันด้านเวลา ไม่มีกลไกหลอกล่อหรือสับขาหลอก</li>
                  <li>ไม่มี Skin-in-the-Game หรือรางวัล On-Chain ที่ตรวจสอบได้จริง</li>
                </ul>
              </div>
            </div>

            <div className="arcade-card bg-[#5CE1E6] p-4 sm:p-5 text-center">
              <div className="font-display font-extrabold text-lg sm:text-2xl text-slate-950">
                💡 โอกาสของ AI Arcade บน KUB Chain:
              </div>
              <p className="text-sm sm:text-base font-bold text-slate-900 mt-1">
                &ldquo;สนุกและฮาได้ภายใน 5 วินาที · แข่งชิงไหวพริบกับ AI ที่ปั่นหัวเราจริง · จ่ายรางวัล On-Chain อัตโนมัติแบบไม่ต้องกดรับเอง!&rdquo;
              </p>
            </div>
          </div>
        );

      // =====================================================================
      // SLIDE 3: THE SOLUTION
      // =====================================================================
      case 2:
        return (
          <div className="h-full flex flex-col justify-center gap-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {(["pete", "jate", "bot"] as const).map((id) => {
                const p = SUSPECT_PROFILES[id];
                const Svg =
                  id === "pete"
                    ? SuspectPeteSVG
                    : id === "jate"
                      ? SuspectJateSVG
                      : SuspectBotSVG;
                const act: CharacterAction =
                  id === "pete"
                    ? "HIDE_BEHIND_BACK"
                    : id === "jate"
                      ? "SMUG_TEASE"
                      : "SYSTEM_GLITCH";
                return (
                  <div
                    key={id}
                    className={`arcade-card ${p.bgClass} p-4 flex flex-col items-center text-center gap-2`}
                  >
                    <div className="w-28 h-30 sm:w-32 sm:h-36">
                      <Svg action={act} />
                    </div>
                    <span
                      className={`text-xs font-extrabold px-3 py-0.5 rounded-full border-2 border-slate-900 ${p.badgeClass}`}
                    >
                      {p.thaiName} ({p.role})
                    </span>
                    <p className="text-xs sm:text-sm font-bold text-slate-800">
                      {p.tagline}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              {[
                { icon: "⏱️", big: "90 วินาที", sub: "Fair Timer หยุดรอ AI" },
                { icon: "❓", big: "4 คำถาม", sub: "พิมพ์ / Quick Chips / ไมค์ไทย" },
                { icon: "🖥️", big: "2-Frame 100dvh", sub: "พอดีจอ Desktop & Mobile 375px" },
                { icon: "🎮", big: "Free / On-Chain", sub: "ซ้อมมือฟรี หรือลุ้นรางวัลจริง" },
              ].map((s) => (
                <div key={s.big} className="arcade-card bg-white p-3">
                  <div className="text-2xl">{s.icon}</div>
                  <div className="font-display font-extrabold text-sm sm:text-base text-slate-900 mt-0.5">
                    {s.big}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-600">
                    {s.sub}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      // =====================================================================
      // SLIDE 4: DUAL-LAYER AI BLUFFING ENGINE (INTERACTIVE!)
      // =====================================================================
      case 3:
        return (
          <div className="h-full grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-6 space-y-3">
              <div className="arcade-card bg-amber-100 p-3.5 space-y-1">
                <div className="text-xs font-extrabold text-amber-900">
                  LAYER 1 · AMBIENT FIDGET LOOP (ทุก 3.5–5.0 วิ)
                </div>
                <p className="text-xs sm:text-sm font-semibold text-slate-800">
                  ตัวละครที่ยืนเฉยๆ จะสุ่มหลุดพิรุธพร้อมป้ายความคิดจิ๋วเองตลอดเวลา ทำให้แยกคนร้ายจากท่าทางอย่างเดียวไม่ได้!
                </p>
              </div>

              <div className="arcade-card bg-pink-100 p-3.5 space-y-1">
                <div className="text-xs font-extrabold text-pink-900">
                  LAYER 2 · AI BYSTANDER CROSS-REACTION (gpt-6-luna)
                </div>
                <p className="text-xs sm:text-sm font-semibold text-slate-800">
                  OpenAI <code>gpt-6-luna</code> ส่ง Structured JSON สั่งทั้งคำแถ + <code>action</code> ของคนตอบ และ <code>bystanderReaction</code> ให้เพื่อนข้างๆ สะดุ้งรับลูกพร้อมกัน!
                </p>
              </div>

              <div className="arcade-card bg-slate-900 text-emerald-300 p-3 font-mono text-[11px] leading-relaxed">
                {`{ "replyText": "ปะ..เปล่าครับพี่! นี่ซองกาแฟ!",`}
                <br />
                {`  "panicLevel": 86, "action": "HIDE_BEHIND_BACK",`}
                <br />
                {`  "bystanderReaction": { "suspectId": "bot", "action": "SMUG_TEASE" } }`}
              </div>
            </div>

            {/* Interactive Live 12-Action Mini Tester right inside Slide 4! */}
            <div className="lg:col-span-6 arcade-card bg-white p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-display font-extrabold text-sm text-slate-900">
                  ✨ กดลอง 12 ท่าทาง SVG สดบนสไลด์ได้เลย!
                </span>
                <span className="text-[11px] font-mono font-bold bg-amber-200 border border-slate-900 rounded px-1.5 py-0.5">
                  {slide4Action}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="bg-sky-100 border-2 border-slate-900 rounded-xl p-1 flex justify-center">
                  <div className="w-24 h-26">
                    <SuspectPeteSVG action={slide4Action} />
                  </div>
                </div>
                <div className="bg-emerald-100 border-2 border-slate-900 rounded-xl p-1 flex justify-center">
                  <div className="w-24 h-26">
                    <SuspectJateSVG action={slide4Action} />
                  </div>
                </div>
                <div className="bg-pink-100 border-2 border-slate-900 rounded-xl p-1 flex justify-center">
                  <div className="w-24 h-26">
                    <SuspectBotSVG action={slide4Action} />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                {ALL_CHARACTER_ACTIONS.map((act) => {
                  const m = ACTION_META[act];
                  const active = act === slide4Action;
                  return (
                    <button
                      key={act}
                      type="button"
                      onClick={() => {
                        setSlide4Action(act);
                        playActionSfx(act);
                      }}
                      className={`border-2 border-slate-900 rounded-lg px-1.5 py-1 text-[10px] font-extrabold truncate cursor-pointer transition-colors ${
                        active
                          ? "bg-[#FF6B9D] text-slate-950"
                          : "bg-amber-50 hover:bg-amber-200 text-slate-800"
                      }`}
                    >
                      {m.emoji} {m.thaiName}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );

      // =====================================================================
      // SLIDE 5: ARCADE ECONOMY & GAME THEORY
      // =====================================================================
      case 4:
        return (
          <div className="h-full flex flex-col justify-center gap-4">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center">
              {[
                { q: "0–1 คำถาม", pay: "0.30", mult: "3.0x", title: "โคนันกลับชาติมาเกิด", bg: "bg-emerald-300" },
                { q: "2 คำถาม", pay: "0.25", mult: "2.5x", title: "หัวหน้าแผนกตาทิพย์", bg: "bg-lime-200" },
                { q: "3 คำถาม", pay: "0.20", mult: "2.0x", title: "นักสืบสายชัวร์", bg: "bg-amber-200" },
                { q: "4 คำถาม", pay: "0.15", mult: "1.5x", title: "มือปราบเพลย์เซฟ", bg: "bg-orange-200" },
                { q: "ผิด / หมดเวลา", pay: "0.00", mult: "เข้ากองกลาง", title: "เหยื่อการละครออฟฟิศ", bg: "bg-rose-200" },
              ].map((t) => (
                <div
                  key={t.q}
                  className={`arcade-card ${t.bg} p-3 flex flex-col justify-between gap-1`}
                >
                  <div className="text-xs font-extrabold text-slate-800">{t.q}</div>
                  <div className="font-display font-extrabold text-2xl sm:text-3xl text-slate-950">
                    {t.pay}
                  </div>
                  <div className="text-xs font-extrabold bg-white border-2 border-slate-900 rounded-lg py-0.5">
                    {t.mult}
                  </div>
                  <div className="text-[11px] font-bold text-slate-800 leading-tight mt-0.5">
                    {t.title}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="arcade-card bg-white p-4 space-y-1.5">
                <div className="font-display font-extrabold text-base text-slate-900 flex items-center gap-1.5">
                  <Coins className="w-5 h-5 text-amber-500" />
                  <span>สมดุลทางคณิตศาสตร์ (Break-Even Random EV)</span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                  ค่าเปิดคดี <strong>0.10</strong> หากผู้เล่นสุ่มเดามั่ว 1 ใน 3 ทันที ค่าคาดหวังผลตอบแทน ={" "}
                  <strong>(1/3) × 0.30 = 0.10</strong> พอดี! ผู้เล่นต้องใช้ทักษะจับผิดหลักฐานจริงเท่านั้นถึงจะทำกำไรได้
                </p>
              </div>

              <div className="arcade-card bg-white p-4 space-y-1.5">
                <div className="font-display font-extrabold text-base text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <span>Anti-Cheat &amp; Fair Play 100%</span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                  ตัวคนร้าย (<code>culpritId</code>) เก็บปิดลับบน Server เท่านั้น ป้องกันแอบดู Storage บนเชน ·
                  Contract ตรวจ <code>balance &gt;= 0.30</code> ก่อนเปิดคดีเสมอ และหยุดนาฬิกา 90 วิระหว่างรอ AI/ธุรกรรม
                </p>
              </div>
            </div>
          </div>
        );

      // =====================================================================
      // SLIDE 6: KUB CHAIN SMART CONTRACT & MULTI-CHAIN (LIVE MAINNET!)
      // =====================================================================
      case 5:
        return (
          <div className="h-full flex flex-col justify-center gap-3.5">
            {/* 3-Step Flow */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="arcade-card bg-sky-100 p-3.5 space-y-1">
                <div className="text-[11px] font-extrabold text-sky-900">
                  1. PLAYER → SMART CONTRACT
                </div>
                <div className="font-display font-extrabold text-sm text-slate-900">
                  <code>startCase()</code> / <code>startCaseWithUSDT()</code>
                </div>
                <p className="text-xs font-semibold text-slate-700">
                  ผู้เล่นจ่าย 0.10 KUB/tKUB หรือ USDT เข้าล็อกใน Contract + ปล่อย Event <code>CaseOpened</code>
                </p>
              </div>
              <div className="arcade-card bg-violet-100 p-3.5 space-y-1">
                <div className="text-[11px] font-extrabold text-violet-900">
                  2. SERVER VERIFY &amp; AI SESSION
                </div>
                <div className="font-display font-extrabold text-sm text-slate-900">
                  ตรวจ <code>txHash</code> + กันใช้ซ้ำ
                </div>
                <p className="text-xs font-semibold text-slate-700">
                  ยืนยันธุรกรรมบน KUB RPC (Auto-Fallback) สุ่มคนร้ายบน Server แล้วเปิดการไต่สวน 90 วิ
                </p>
              </div>
              <div className="arcade-card bg-emerald-100 p-3.5 space-y-1">
                <div className="text-[11px] font-extrabold text-emerald-900">
                  3. CONTRACT AUTO-PAYOUT
                </div>
                <div className="font-display font-extrabold text-sm text-slate-900">
                  <code>settleCase()</code> (ผู้เล่นไม่เสีย Gas ซ้ำ!)
                </div>
                <p className="text-xs font-semibold text-slate-700">
                  Contract คำนวณ 1.5x–3.0x เองบนเชน โอน KUB/USDT คืนผู้ชนะทันที + บันทึกสถิติถาวร
                </p>
              </div>
            </div>

            {/* Live Deployed Mainnet & Testnet Proof + Multi-Chain */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="arcade-card bg-white p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-display font-extrabold text-sm text-slate-900">
                    🟢 LIVE ON KUB CHAIN TODAY!
                  </span>
                  <span className="text-[10px] font-extrabold bg-emerald-300 border-2 border-slate-900 rounded-full px-2 py-0.5">
                    Paris EVM · Legacy Tx
                  </span>
                </div>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="bg-emerald-50 border-2 border-slate-900 rounded-xl p-2">
                    <div className="font-sans font-extrabold text-emerald-800">
                      KUB Mainnet (Chain ID 96) · Pool: {liveStats?.kubMainnetKub ?? "0.60"} KUB
                    </div>
                    <a
                      href="https://kubscan.com/address/0x2e4f943640288ce9ad3e886f91bbb247bd721a95"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sky-700 hover:underline inline-flex items-center gap-1 break-all"
                    >
                      0x2e4f943640288ce9ad3e886f91bbb247bd721a95
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                    <div className="font-sans text-[11px] text-slate-600 mt-0.5">
                      รองรับ Official Bitkub-Peg USDT (<code>KUSDT</code> 18 dec)
                    </div>
                  </div>
                  <div className="bg-sky-50 border-2 border-slate-900 rounded-xl p-2">
                    <div className="font-sans font-extrabold text-sky-800">
                      KUB Testnet (Chain ID 25925) · Pool: {liveStats?.kubTestnetTkub ?? "0.75"} tKUB / {liveStats?.kubTestnetUsdt ?? "50.00"} USDT
                    </div>
                    <a
                      href="https://testnet.kubscan.com/address/0x2d224ad808ea809dc25f5980c7c3339595977401"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sky-700 hover:underline inline-flex items-center gap-1 break-all"
                    >
                      0x2d224ad808ea809dc25f5980c7c3339595977401
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="arcade-card bg-white p-4 space-y-2">
                <div className="font-display font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-purple-600" />
                  <span>วิศวกรรมเฉพาะ KUB Chain + ขยายสู่ Solana</span>
                </div>
                <ul className="space-y-1.5 text-xs font-semibold text-slate-700">
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>แก้ปัญหา KUB EVM ครบ:</strong> คอมไพล์ <code>evm_version = &quot;paris&quot;</code> (ไร้ <code>PUSH0</code>), <code>type: &quot;legacy&quot;</code> gas, Auto-RPC Fallback และ EIP-6963 Multi-Wallet
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>แยกสิทธิ์ปลอดภัย:</strong> <code>gameMaster</code> สั่ง <code>settleCase</code> ได้อย่างเดียว ถอนกองกลางไม่ได้
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Multi-Chain Ready:</strong> รองรับ <strong>Solana Devnet &amp; Mainnet (SPL USDT เท่านั้น)</strong> ผ่าน Phantom/Solflare + Solscan เพื่อดึงผู้เล่นข้ามเชน!
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        );

      // =====================================================================
      // SLIDE 7: CLOUD ARCHITECTURE & PRODUCTION READINESS
      // =====================================================================
      case 6:
        return (
          <div className="h-full flex flex-col justify-center gap-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div className="arcade-card bg-white p-4 space-y-2">
                <div className="inline-flex items-center gap-1.5 bg-sky-200 border-2 border-slate-900 rounded-full px-2.5 py-0.5 text-xs font-extrabold">
                  <Cpu className="w-3.5 h-3.5" /> Full-Stack Next.js 16
                </div>
                <h3 className="font-display font-bold text-base text-slate-900">
                  Serverless-Ready &amp; Cold-Start Safe
                </h3>
                <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                  รองรับ <strong>Upstash Redis / Vercel KV</strong> สำหรับสถิติถาวร และมี{" "}
                  <strong>AES-256-GCM Encrypted Session Token</strong> กันเซสชันหลุดแม้ Cold Start +{" "}
                  <code>maxDuration: 60s</code>
                </p>
              </div>

              <div className="arcade-card bg-white p-4 space-y-2">
                <div className="inline-flex items-center gap-1.5 bg-emerald-200 border-2 border-slate-900 rounded-full px-2.5 py-0.5 text-xs font-extrabold">
                  📊 Live Telemetry (`/api/stats`)
                </div>
                <h3 className="font-display font-bold text-base text-slate-900">
                  โปร่งใส ตรวจสอบกระแสเงินสดได้ทันที
                </h3>
                <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                  หน้า Homepage (`/`) แสดงจำนวนเกม, อัตราชนะ, ยอดรับเข้า/จ่ายออก และดึงยอดกองกลางจริงจาก KUB Mainnet/Testnet &amp; Solana แบบเรียลไทม์
                </p>
              </div>

              <div className="arcade-card bg-white p-4 space-y-2">
                <div className="inline-flex items-center gap-1.5 bg-amber-200 border-2 border-slate-900 rounded-full px-2.5 py-0.5 text-xs font-extrabold">
                  ☁️ Tencent Cloud Synergy
                </div>
                <h3 className="font-display font-bold text-base text-slate-900">
                  พร้อมขยายสเกลระดับทัวร์นาเมนต์
                </h3>
                <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                  รันบน <strong>Tencent Cloud Lighthouse / EdgeOne CDN</strong> ลด Latency ในไทย-เอเชีย พร้อมคลังสำรอง 8 คดีอัตโนมัติ (Fallback &lt;4.5s) ไม่มีวันแครชกลางเวที!
                </p>
              </div>
            </div>

            <div className="arcade-card bg-slate-900 text-white p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                <span className="bg-emerald-400 text-slate-950 px-2.5 py-1 rounded-lg">
                  AI: {liveStats?.openaiModel ?? "gpt-6-luna"} ({liveStats?.openaiConfigured ? "LIVE" : "READY"})
                </span>
                <span className="bg-amber-300 text-slate-950 px-2.5 py-1 rounded-lg">
                  KUB Mainnet Pool: {liveStats?.kubMainnetKub ?? "0.60"} KUB
                </span>
                <span className="bg-sky-300 text-slate-950 px-2.5 py-1 rounded-lg">
                  KUB Testnet Pool: {liveStats?.kubTestnetTkub ?? "0.75"} tKUB · {liveStats?.kubTestnetUsdt ?? "50.00"} USDT
                </span>
                <span className="bg-pink-300 text-slate-950 px-2.5 py-1 rounded-lg">
                  Session Games: {liveStats?.totalGamesPlayed ?? 0}
                </span>
              </div>
              <span className="text-[11px] font-mono text-amber-300">
                GET /api/stats · LIVE
              </span>
            </div>
          </div>
        );

      // =====================================================================
      // SLIDE 8: LIVE DEMO TIME
      // =====================================================================
      case 7:
        return (
          <div className="h-full flex flex-col justify-center items-center gap-4">
            <div className="arcade-card-lg bg-[#FFD166] px-6 py-4 text-center max-w-2xl w-full">
              <div className="font-display font-extrabold text-3xl sm:text-5xl text-slate-950">
                🕵️‍♂️ LIVE DEMO TIME!
              </div>
              <p className="text-sm sm:text-base font-bold text-slate-800 mt-1">
                โชว์ของจริง 90 วินาที: 12 ท่าทาง SVG → ไต่สวน AI → จับโป๊ะ GOTCHA! → KUB Scan
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full">
              {[
                { n: "1", t: "Homepage Telemetry", d: "ดูยอดกองกลางจริง KUB Mainnet & Testnet บน /" },
                { n: "2", t: "ตู้โชว์ 12 ท่าทาง", d: "กดทดสอบ SVG ทั้ง 3 ตัว × 12 แอ็กชันสดๆ" },
                { n: "3", t: "ซักฟอก AI 90 วิ", d: "โชว์ Ambient Bluff + Bystander Reaction + Fair Pause" },
                { n: "4", t: "GOTCHA! & On-Chain", d: "ชี้ตัวคนร้าย → รับรางวัล + ตรวจ Tx บน KUB Scan" },
              ].map((step) => (
                <div key={step.n} className="arcade-card bg-white p-3.5 space-y-1">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-900 text-amber-300 font-display font-extrabold text-sm">
                    {step.n}
                  </span>
                  <div className="font-display font-extrabold text-sm text-slate-900">
                    {step.t}
                  </div>
                  <p className="text-xs font-semibold text-slate-600">{step.d}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/play"
                onClick={() => playClickPop()}
                className="arcade-btn bg-[#FF595E] hover:bg-rose-500 text-white px-7 py-3 font-display font-extrabold text-base sm:text-lg inline-flex items-center gap-2"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>เปิดตู้เกมจริง (`/play`)</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  playClickPop();
                  setShowcaseOpen(true);
                }}
                className="arcade-btn bg-[#5CE1E6] hover:bg-cyan-300 text-slate-950 px-6 py-3 font-display font-extrabold text-base inline-flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-5 h-5" />
                <span>เปิดตู้โชว์ 12 ท่าทาง</span>
              </button>
              <Link
                href="/"
                onClick={() => playClickPop()}
                className="arcade-btn bg-white hover:bg-amber-100 text-slate-900 px-5 py-3 font-display font-bold text-base inline-flex items-center gap-2"
              >
                <Home className="w-4 h-4" />
                <span>ดูหน้า Homepage Telemetry</span>
              </Link>
            </div>
          </div>
        );

      // =====================================================================
      // SLIDE 9: SHIPPED TODAY, ROADMAP & CLOSING
      // =====================================================================
      default:
        return (
          <div className="h-full flex flex-col justify-center gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="arcade-card bg-emerald-50 p-4 space-y-2">
                <div className="font-display font-extrabold text-base text-slate-900 flex items-center gap-1.5">
                  <Trophy className="w-5 h-5 text-emerald-700" />
                  <span>Shipped &amp; Verified Today (15 Dec 2026)</span>
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm font-semibold text-slate-800">
                  <li>✅ Smart Contract ทำงานจริงบน <strong>KUB Mainnet &amp; Testnet</strong> (KUB + USDT)</li>
                  <li>✅ ขยายรองรับ <strong>Solana Devnet &amp; Mainnet</strong> (SPL USDT)</li>
                  <li>✅ 3 Inline SVG Suspects × <strong>12 ท่าทางสับขาหลอก</strong> + OpenAI <code>gpt-6-luna</code></li>
                  <li>✅ Homepage Telemetry (`/`) + Locked <code>100dvh</code> 2-Frame Game (`/play`)</li>
                  <li>✅ Open-Source + Vercel Serverless Ready (Upstash Redis + AES-256-GCM)</li>
                </ul>
              </div>

              <div className="arcade-card bg-amber-50 p-4 space-y-2">
                <div className="font-display font-extrabold text-base text-slate-900">
                  🚀 Roadmap 2027
                </div>
                <div className="space-y-2 text-xs sm:text-sm font-semibold text-slate-800">
                  <div className="bg-white border-2 border-slate-900 rounded-xl p-2">
                    <strong>Q1 2027:</strong> Seasonal Office Mystery Packs · <strong>KAP-721 Detective NFT Badges</strong> · Weekly KUB Leaderboard
                  </div>
                  <div className="bg-white border-2 border-slate-900 rounded-xl p-2">
                    <strong>Q2 2027:</strong> Full Thai Voice Acting (OpenAI TTS / ElevenLabs) · Solana Anchor Rust PDA Vault
                  </div>
                  <div className="bg-white border-2 border-slate-900 rounded-xl p-2">
                    <strong>Q3 2027:</strong> Branded Sponsor Mystery Creator Studio · Tencent Cloud EdgeOne Tournament Scaling
                  </div>
                </div>
              </div>
            </div>

            <div className="arcade-card-lg bg-slate-900 text-white p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <div className="font-display font-extrabold text-xl sm:text-2xl text-amber-300">
                  &ldquo;KUBprit! — เมื่อ AI ไม่ได้แค่ตอบคำถาม แต่มาปั่นหัวคุณเพื่อชิงรางวัลบน KUB Chain!&rdquo;
                </div>
                <div className="text-xs sm:text-sm font-semibold text-slate-300 mt-1">
                  GitHub: https://github.com/0xta/KuvPrit · ขอบคุณกรรมการทุกท่านครับ! 🙏
                </div>
              </div>
              <a
                href="https://github.com/0xta/KuvPrit"
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 arcade-btn bg-[#FFD166] hover:bg-amber-300 text-slate-950 px-5 py-2.5 font-display font-extrabold text-sm inline-flex items-center gap-1.5"
              >
                <span>GitHub Repo</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="h-dvh w-full flex flex-col overflow-hidden bg-[#FEF6E4]">
      {/* Top Deck Bar */}
      <header className="shrink-0 bg-[#FFD166] border-b-4 border-slate-900 px-3 sm:px-5 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Link
            href="/"
            onClick={() => playClickPop()}
            className="arcade-btn bg-white hover:bg-amber-100 px-2.5 py-1 text-xs font-extrabold inline-flex items-center gap-1 text-slate-900 shrink-0"
          >
            <Home className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">หน้าหลัก</span>
          </Link>
          <span className="font-display font-extrabold text-base sm:text-lg text-slate-900 truncate">
            KUB<span className="text-[#FF595E]">prit!</span> Pitch Deck
          </span>
          <span className="hidden md:inline text-[11px] font-extrabold bg-slate-900 text-amber-300 rounded-full px-2.5 py-0.5">
            {currentSlide.tag}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              playClickPop();
              setShowNotes((v) => !v);
            }}
            className={`arcade-btn px-2.5 py-1 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer ${
              showNotes ? "bg-violet-300 text-slate-950" : "bg-white text-slate-900"
            }`}
            title="เปิด/ปิดสคริปต์พูด (ปุ่ม N)"
          >
            <StickyNote className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">สคริปต์ (N)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClickPop();
              setShowGrid((v) => !v);
            }}
            className="arcade-btn bg-white hover:bg-amber-100 px-2.5 py-1 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
            title="ดูสไลด์ทั้งหมด (ปุ่ม G)"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {currentIndex + 1}/{totalSlides}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="arcade-btn bg-white hover:bg-amber-100 p-1.5 cursor-pointer"
            title="เต็มจอ (ปุ่ม F)"
            aria-label="เต็มจอ"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 text-slate-900" />
            ) : (
              <Maximize2 className="w-4 h-4 text-slate-900" />
            )}
          </button>

          <Link
            href="/play"
            className="arcade-btn bg-[#FF595E] hover:bg-rose-500 text-white px-3 py-1 text-xs font-display font-extrabold inline-flex items-center gap-1"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span className="hidden sm:inline">เล่นเลย</span>
          </Link>
        </div>
      </header>

      {/* Main Slide Stage (Locked cleanly inside remaining height) */}
      <main className="flex-1 min-h-0 max-w-6xl w-full mx-auto px-3 sm:px-6 py-3 flex flex-col gap-2.5 overflow-hidden">
        <div className="arcade-card-lg bg-white flex-1 min-h-0 flex flex-col overflow-hidden">
          {/* Slide Header Strip (hidden on Cover for clean hero) */}
          {currentIndex > 0 && (
            <div className="shrink-0 px-5 py-3 bg-[#FEF6E4] border-b-4 border-slate-900 flex items-center justify-between gap-2">
              <h2 className="font-display font-extrabold text-lg sm:text-2xl text-slate-900 truncate">
                {currentSlide.number}. {currentSlide.title}
              </h2>
              <span className="shrink-0 text-[11px] font-extrabold bg-amber-200 border-2 border-slate-900 rounded-full px-2.5 py-0.5">
                {currentSlide.tag}
              </span>
            </div>
          )}

          {/* Slide Content Body */}
          <div className="flex-1 min-h-0 p-4 sm:p-6 overflow-y-auto">
            {renderSlideBody()}
          </div>
        </div>

        {/* Optional Presenter Speaker Notes Strip */}
        {showNotes && (
          <div className="shrink-0 arcade-card bg-violet-100 px-4 py-2.5 flex items-start justify-between gap-3">
            <div className="text-xs sm:text-sm font-bold text-slate-900">
              <span className="bg-slate-900 text-amber-300 rounded-md px-1.5 py-0.5 text-[10px] mr-2">
                SPEAKER NOTE
              </span>
              {currentSlide.speakerNote}
            </div>
            <button
              type="button"
              onClick={() => setShowNotes(false)}
              className="shrink-0 text-slate-700 hover:text-slate-950 cursor-pointer"
              aria-label="ปิดสคริปต์"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </main>

      {/* Bottom Slide Controls + Progress Bar */}
      <footer className="shrink-0 bg-white border-t-4 border-slate-900 px-3 sm:px-6 py-2">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => {
              playClickPop();
              goPrev();
            }}
            className="arcade-btn bg-amber-100 hover:bg-amber-200 disabled:opacity-40 px-3.5 py-1.5 text-xs sm:text-sm font-display font-extrabold inline-flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>ก่อนหน้า</span>
          </button>

          {/* Progress Dots */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            {SLIDES.map((s, idx) => (
              <button
                key={s.number}
                type="button"
                onClick={() => {
                  playClickPop();
                  setCurrentIndex(idx);
                }}
                title={`${s.number}. ${s.title}`}
                className={`h-3 rounded-full border-2 border-slate-900 transition-all cursor-pointer ${
                  idx === currentIndex
                    ? "w-8 bg-[#FF595E]"
                    : "w-3 bg-amber-200 hover:bg-amber-300"
                }`}
                aria-label={`สไลด์ที่ ${s.number}`}
              />
            ))}
          </div>

          <button
            type="button"
            disabled={currentIndex === totalSlides - 1}
            onClick={() => {
              playClickPop();
              goNext();
            }}
            className="arcade-btn bg-[#5CE1E6] hover:bg-cyan-300 disabled:opacity-40 px-3.5 py-1.5 text-xs sm:text-sm font-display font-extrabold inline-flex items-center gap-1 cursor-pointer"
          >
            <span>ถัดไป</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </footer>

      {/* Slide Overview Grid Modal */}
      {showGrid && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="arcade-card-lg bg-[#FEF6E4] max-w-4xl w-full max-h-[85dvh] flex flex-col overflow-hidden">
            <div className="bg-[#FFD166] border-b-4 border-slate-900 px-4 py-3 flex items-center justify-between">
              <span className="font-display font-extrabold text-lg text-slate-900">
                📑 สารบัญสไลด์ Pitch Deck ทั้งหมด (9 สไลด์)
              </span>
              <button
                type="button"
                onClick={() => setShowGrid(false)}
                className="arcade-btn bg-white p-1.5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 overflow-y-auto">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.number}
                  type="button"
                  onClick={() => {
                    playClickPop();
                    setCurrentIndex(idx);
                    setShowGrid(false);
                  }}
                  className={`arcade-btn text-left p-3 cursor-pointer ${
                    idx === currentIndex
                      ? "bg-[#5CE1E6] text-slate-950"
                      : "bg-white hover:bg-amber-50 text-slate-900"
                  }`}
                >
                  <div className="text-[10px] font-extrabold opacity-75">
                    SLIDE {s.number} · {s.tag}
                  </div>
                  <div className="font-display font-extrabold text-sm mt-0.5 leading-snug">
                    {s.title}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <ActionShowcaseDrawer
        open={showcaseOpen}
        onClose={() => setShowcaseOpen(false)}
      />
    </div>
  );
}
