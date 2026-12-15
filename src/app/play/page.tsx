"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Coins,
  Sparkles,
  Wallet,
  Play,
  ShieldCheck,
  Loader2,
  ExternalLink,
  Volume2,
  VolumeX,
  AlertCircle,
  Zap,
  Globe,
  Lock,
  Home,
} from "lucide-react";
import {
  ACTION_META,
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
import { HeaderBountyBar } from "@/components/HeaderBountyBar";
import {
  CaseFileCard,
  type InterrogationLogItem,
} from "@/components/CaseFileCard";
import { InterrogationControl } from "@/components/InterrogationControl";
import { ResultModal, type CaseResultData } from "@/components/ResultModal";
import {
  ALL_CHAIN_KEYS,
  CHAIN_CONFIGS,
  DEFAULT_CHAIN_KEY,
  getDisplayCurrencySymbol,
  type ChainKey,
  type PaymentToken,
} from "@/lib/chains";
import {
  claimKubTestnetUsdtFaucet,
  connectEvmWallet,
  extractWalletErrorMessage,
  fetchEvmPoolBalance,
  getConnectedEvmWallet,
  getInjectedEthereum,
  isEvmContractConfigured,
  payStartCaseEvm,
} from "@/lib/kubchain";
import {
  connectSolanaWallet,
  fetchSolanaPoolBalance,
  getConnectedSolanaWallet,
  isSolanaConfigured,
  payStartCaseSolana,
} from "@/lib/solana";
import {
  playActionSfx,
  playClickPop,
  playGotchaSfx,
  playLoseBuzzer,
  playWinFanfare,
  setSfxMuted,
} from "@/lib/soundEffects";
import type { Address } from "viem";

type GamePhase =
  | "LOBBY"
  | "PAYING_ENTRY"
  | "CASE_INTRO"
  | "INTERROGATION"
  | "ACCUSATION"
  | "RESULT";

interface ActiveCaseState {
  sessionId: string;
  sessionToken?: string;
  chainKey: ChainKey;
  paymentToken: PaymentToken;
  currencySymbol: string;
  caseTitle: string;
  caseSummary: string;
  clues: [string, string];
  quickQuestions: [string, string, string];
  aiPowered: boolean;
}

const GAME_DURATION_SECONDS = 90;

const DEFAULT_ACTIONS: Record<SuspectId, CharacterAction> = {
  pete: "SWEAT_WATERFALL",
  jate: "FAKE_SLEEP_PEEK",
  bot: "FAKE_WHISTLE",
};

const DEFAULT_PANIC: Record<SuspectId, number> = {
  pete: 42,
  jate: 24,
  bot: 30,
};

export default function KubpritGamePage() {
  // Core State Machine
  const [phase, setPhase] = useState<GamePhase>("LOBBY");
  const [selectedChain, setSelectedChain] =
    useState<ChainKey>(DEFAULT_CHAIN_KEY);
  const [selectedToken, setSelectedToken] = useState<PaymentToken>("KUB");
  const [isPracticeMode, setIsPracticeMode] = useState<boolean>(
    () => !isEvmContractConfigured(DEFAULT_CHAIN_KEY)
  );
  const [showcaseOpen, setShowcaseOpen] = useState(false);

  const chainCfg = CHAIN_CONFIGS[selectedChain];
  const activeCurrencySymbol = getDisplayCurrencySymbol(
    selectedChain,
    selectedToken
  );

  // Wallet State (separate EVM & Solana addresses so switching chains preserves both!)
  const [evmAddress, setEvmAddress] = useState<string | null>(null);
  const [evmNativeBalance, setEvmNativeBalance] = useState<string | null>(null);
  const [evmUsdtBalance, setEvmUsdtBalance] = useState<string | null>(null);
  const [solanaAddress, setSolanaAddress] = useState<string | null>(null);
  const [solanaUsdtBalance, setSolanaUsdtBalance] = useState<string | null>(
    null
  );
  const [isConnectingWallet, setIsConnectingWallet] = useState(false);
  const [isClaimingFaucet, setIsClaimingFaucet] = useState(false);
  const [faucetSuccessMsg, setFaucetSuccessMsg] = useState<string | null>(null);

  const [poolBalance, setPoolBalance] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<{
    configured: boolean;
    model: string;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Active Case & Interrogation State
  const [activeCase, setActiveCase] = useState<ActiveCaseState | null>(null);
  const [selectedSuspect, setSelectedSuspect] = useState<SuspectId>("pete");
  const [questionsUsed, setQuestionsUsed] = useState(0);
  const [currentRewardTier, setCurrentRewardTier] = useState(0.3);
  const [logs, setLogs] = useState<InterrogationLogItem[]>([]);
  const [latestSpeech, setLatestSpeech] = useState<{
    suspectId: SuspectId;
    text: string;
  } | null>(null);

  // Fair 90-Second Countdown Timer
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION_SECONDS);
  const [timerPaused, setTimerPaused] = useState(false);
  const [pauseReason, setPauseReason] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  // Dual-Layer Bluffing Engine State
  const [suspectActions, setSuspectActions] =
    useState<Record<SuspectId, CharacterAction>>(DEFAULT_ACTIONS);
  const [panicLevels, setPanicLevels] =
    useState<Record<SuspectId, number>>(DEFAULT_PANIC);
  const [miniBubbles, setMiniBubbles] = useState<
    Partial<Record<SuspectId, string>>
  >({});
  const [speakingSuspectId, setSpeakingSuspectId] = useState<SuspectId | null>(
    null
  );

  // Accusation & Result State
  const [showGotchaStamp, setShowGotchaStamp] = useState(false);
  const [resultData, setResultData] = useState<CaseResultData | null>(null);

  // Audio Controls
  const [soundMuted, setSoundMuted] = useState(false);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const bubbleTimersRef = useRef<
    Partial<Record<SuspectId, ReturnType<typeof setTimeout>>>
  >({});
  const timeoutTriggeredRef = useRef(false);

  const speakingRef = useRef<SuspectId | null>(null);
  const actionsRef = useRef<Record<SuspectId, CharacterAction>>(DEFAULT_ACTIONS);
  const soundMutedRef = useRef(false);

  useEffect(() => {
    speakingRef.current = speakingSuspectId;
  }, [speakingSuspectId]);

  useEffect(() => {
    actionsRef.current = suspectActions;
  }, [suspectActions]);

  useEffect(() => {
    soundMutedRef.current = soundMuted;
    setSfxMuted(soundMuted);
  }, [soundMuted]);

  const activeWalletAddress =
    chainCfg.family === "solana" ? solanaAddress : evmAddress;
  const activeWalletBalanceText =
    chainCfg.family === "solana"
      ? solanaUsdtBalance !== null
        ? `${solanaUsdtBalance} USDT`
        : null
      : selectedToken === "USDT"
        ? evmUsdtBalance !== null
          ? `${evmUsdtBalance} USDT`
          : evmNativeBalance !== null
            ? `${evmNativeBalance} ${chainCfg.nativeSymbol}`
            : null
        : evmNativeBalance !== null
          ? `${evmNativeBalance} ${chainCfg.nativeSymbol}`
          : null;

  const walletConnectLabel =
    chainCfg.family === "solana"
      ? `เชื่อม Phantom (${chainCfg.shortLabel})`
      : `เชื่อม MetaMask (${chainCfg.shortLabel})`;

  // Select chain (auto-locks Solana to USDT!)
  const handleSelectChain = (nextChain: ChainKey) => {
    playClickPop();
    setErrorBanner(null);
    setSelectedChain(nextChain);
    const nextCfg = CHAIN_CONFIGS[nextChain];
    if (!nextCfg.allowedTokens.includes(selectedToken)) {
      setSelectedToken(nextCfg.defaultToken);
    }
  };

  // Refresh connected wallet & pool balance whenever chain/token/phase changes
  useEffect(() => {
    let active = true;

    if (chainCfg.family === "evm") {
      getConnectedEvmWallet(selectedChain).then((w) => {
        if (!active || !w) return;
        setEvmAddress(w.address);
        setEvmNativeBalance(w.balanceTkub);
        setEvmUsdtBalance(w.usdtBalance);
      });
      fetchEvmPoolBalance(selectedChain, selectedToken).then((bal) => {
        if (active) setPoolBalance(bal);
      });
    } else {
      getConnectedSolanaWallet(selectedChain).then((w) => {
        if (!active || !w) return;
        setSolanaAddress(w.address);
        setSolanaUsdtBalance(w.usdtBalance);
      });
      fetchSolanaPoolBalance(selectedChain).then((bal) => {
        if (active) setPoolBalance(bal);
      });
    }

    fetch("/api/health")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.openai) {
          setAiStatus({
            configured: Boolean(data.openai.configured),
            model: String(data.openai.model || "gpt-6-luna"),
          });
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [selectedChain, selectedToken, chainCfg.family, phase]);

  // Listen to MetaMask account / chain events
  useEffect(() => {
    const eth = getInjectedEthereum();
    if (!eth?.on) return;

    const refreshEvm = () => {
      if (CHAIN_CONFIGS[selectedChain].family !== "evm") return;
      getConnectedEvmWallet(selectedChain).then((w) => {
        setEvmAddress(w?.address ?? null);
        setEvmNativeBalance(w?.balanceTkub ?? null);
        setEvmUsdtBalance(w?.usdtBalance ?? null);
      });
    };

    eth.on("accountsChanged", refreshEvm);
    eth.on("chainChanged", refreshEvm);
    return () => {
      eth.removeListener?.("accountsChanged", refreshEvm);
      eth.removeListener?.("chainChanged", refreshEvm);
    };
  }, [selectedChain]);

  // Stop any playing voice audio cleanly
  const stopCurrentVoice = useCallback(() => {
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current.src = "";
      activeAudioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingSuspectId(null);
  }, []);

  // Show temporary mini thought bubble above a suspect
  const showMiniBubble = useCallback(
    (suspectId: SuspectId, text: string, durationMs = 1700) => {
      if (bubbleTimersRef.current[suspectId]) {
        clearTimeout(bubbleTimersRef.current[suspectId]);
      }
      setMiniBubbles((prev) => ({ ...prev, [suspectId]: text }));
      bubbleTimersRef.current[suspectId] = setTimeout(() => {
        setMiniBubbles((prev) => {
          const next = { ...prev };
          delete next[suspectId];
          return next;
        });
      }, durationMs);
    },
    []
  );

  // Voice / Text-first Playback (ElevenLabs skipped; textOnly animates mouth smoothly)
  const speakSuspectLine = useCallback(
    async (
      suspectId: SuspectId,
      text: string,
      onAudioReady?: () => void
    ): Promise<void> => {
      stopCurrentVoice();

      if (soundMutedRef.current) {
        onAudioReady?.();
        setSpeakingSuspectId(suspectId);
        setTimeout(() => {
          setSpeakingSuspectId((curr) => (curr === suspectId ? null : curr));
        }, 1600);
        return;
      }

      const playWithBrowserFallback = () => {
        onAudioReady?.();
        if (typeof window === "undefined" || !("speechSynthesis" in window)) {
          setSpeakingSuspectId(suspectId);
          setTimeout(() => setSpeakingSuspectId(null), 1800);
          return;
        }
        try {
          const profile = SUSPECT_PROFILES[suspectId];
          const utter = new SpeechSynthesisUtterance(text);
          utter.lang = "th-TH";
          utter.pitch = profile.speechPitch;
          utter.rate = profile.speechRate;
          utter.onstart = () => setSpeakingSuspectId(suspectId);
          utter.onend = () => setSpeakingSuspectId(null);
          utter.onerror = () => setSpeakingSuspectId(null);
          setSpeakingSuspectId(suspectId);
          window.speechSynthesis.speak(utter);
        } catch {
          setSpeakingSuspectId(null);
        }
      };

      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, suspectId }),
        });

        const contentType = res.headers.get("content-type") || "";
        if (res.ok && contentType.includes("audio/")) {
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          activeAudioRef.current = audio;

          audio.onended = () => {
            URL.revokeObjectURL(url);
            setSpeakingSuspectId(null);
          };
          audio.onerror = () => {
            URL.revokeObjectURL(url);
            setSpeakingSuspectId(null);
          };

          onAudioReady?.();
          setSpeakingSuspectId(suspectId);
          await audio.play().catch(() => {
            URL.revokeObjectURL(url);
            playWithBrowserFallback();
          });
          return;
        }

        const json = await res.json().catch(() => null);
        if (json?.textOnly) {
          onAudioReady?.();
          setSpeakingSuspectId(suspectId);
          setTimeout(() => {
            setSpeakingSuspectId((curr) => (curr === suspectId ? null : curr));
          }, 1900);
          return;
        }

        playWithBrowserFallback();
      } catch {
        onAudioReady?.();
        setSpeakingSuspectId(suspectId);
        setTimeout(() => {
          setSpeakingSuspectId((curr) => (curr === suspectId ? null : curr));
        }, 1600);
      }
    },
    [stopCurrentVoice]
  );

  // Lobby Welcome Animation Loop
  useEffect(() => {
    if (phase !== "LOBBY") return;
    const interval = setInterval(() => {
      const randomSuspect =
        ALL_SUSPECT_IDS[Math.floor(Math.random() * ALL_SUSPECT_IDS.length)];
      const bluff = pickAmbientBluff(
        randomSuspect,
        actionsRef.current[randomSuspect]
      );
      setSuspectActions((prev) => ({
        ...prev,
        [randomSuspect]: bluff.action,
      }));
      showMiniBubble(randomSuspect, bluff.miniBubble, 1800);
    }, 2800);
    return () => clearInterval(interval);
  }, [phase, showMiniBubble]);

  // LAYER 1 BLUFFING ENGINE: Ambient Fidget Loop every 3.5–5.0s
  useEffect(() => {
    if (phase !== "INTERROGATION") return;
    let cancelled = false;
    let timerId: ReturnType<typeof setTimeout>;

    const scheduleNextFidget = () => {
      const delayMs = 3500 + Math.floor(Math.random() * 1500);
      timerId = setTimeout(() => {
        if (cancelled) return;
        const idleSuspects = ALL_SUSPECT_IDS.filter(
          (id) => id !== speakingRef.current
        );
        if (idleSuspects.length > 0) {
          const picked =
            idleSuspects[Math.floor(Math.random() * idleSuspects.length)];
          const bluff = pickAmbientBluff(picked, actionsRef.current[picked]);
          setSuspectActions((prev) => ({ ...prev, [picked]: bluff.action }));
          showMiniBubble(picked, bluff.miniBubble, 1650);
        }
        scheduleNextFidget();
      }, delayMs);
    };

    scheduleNextFidget();
    return () => {
      cancelled = true;
      clearTimeout(timerId);
    };
  }, [phase, showMiniBubble]);

  // CASE_INTRO auto-advance after 6 seconds
  useEffect(() => {
    if (phase !== "CASE_INTRO") return;
    const timer = setTimeout(() => {
      setPhase("INTERROGATION");
    }, 6000);
    return () => clearTimeout(timer);
  }, [phase]);

  // Handle Accusation or Timeout
  const handleAccuseOrTimeout = useCallback(
    async (accusedSuspectId: SuspectId | null, isTimeout: boolean) => {
      if (!activeCase) return;
      stopCurrentVoice();
      setIsBusy(true);
      setTimerPaused(true);
      setPauseReason(
        isTimeout ? "หมดเวลา! กำลังเฉลยคนร้าย..." : "กำลังตรวจสอบสำนวนคดี..."
      );
      setPhase("ACCUSATION");

      if (!isTimeout) {
        playGotchaSfx();
        setShowGotchaStamp(true);
      } else {
        playLoseBuzzer();
      }

      try {
        const res = await fetch("/api/case/accuse", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: activeCase.sessionId,
            sessionToken: activeCase.sessionToken,
            accusedSuspectId: accusedSuspectId ?? undefined,
            isTimeout,
          }),
        });
        const data = (await res.json()) as CaseResultData & { error?: string };
        if (!res.ok) {
          throw new Error(data.error || "ไม่สามารถสรุปคดีได้");
        }

        setSuspectActions((prev) => {
          const next = { ...prev };
          if (data.won) {
            next[data.culpritId] = "PANIC_TABLE_SLAM";
          } else {
            if (accusedSuspectId && accusedSuspectId !== data.culpritId) {
              next[accusedSuspectId] = "OVERACT_SHOCK";
            }
            next[data.culpritId] = "SMUG_TEASE";
          }
          return next;
        });

        setTimeout(() => {
          setShowGotchaStamp(false);
          setResultData(data);
          setPhase("RESULT");
          setIsBusy(false);
          if (data.won) {
            playWinFanfare();
          } else {
            playLoseBuzzer();
          }
          speakSuspectLine(data.culpritId, data.culpritReply);
        }, isTimeout ? 450 : 950);
      } catch (err) {
        setShowGotchaStamp(false);
        setErrorBanner(
          err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการสรุปผลคดี"
        );
        setIsBusy(false);
        setTimerPaused(false);
        setPauseReason(null);
        setPhase("INTERROGATION");
      }
    },
    [activeCase, speakSuspectLine, stopCurrentVoice]
  );

  // Fair 90-Second Countdown Interval
  useEffect(() => {
    if (phase !== "INTERROGATION" || timerPaused) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (!timeoutTriggeredRef.current) {
            timeoutTriggeredRef.current = true;
            setTimeout(() => handleAccuseOrTimeout(null, true), 0);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, timerPaused, handleAccuseOrTimeout]);

  // Connect Active Chain's Wallet (MetaMask/EVM for KUB, Phantom/Solflare for Solana)
  const handleConnectWallet = async () => {
    if (isConnectingWallet) return;
    setErrorBanner(null);
    setIsConnectingWallet(true);
    playClickPop();

    try {
      if (chainCfg.family === "solana") {
        const res = await connectSolanaWallet(selectedChain);
        setSolanaAddress(res.address);
        setSolanaUsdtBalance(res.usdtBalance);
      } else {
        const res = await connectEvmWallet(selectedChain);
        setEvmAddress(res.address);
        setEvmNativeBalance(res.balanceTkub);
        setEvmUsdtBalance(res.usdtBalance);
        if (res.chainWarning) {
          setErrorBanner(res.chainWarning);
        }
      }
    } catch (err) {
      setErrorBanner(
        extractWalletErrorMessage(err, "ไม่สามารถเชื่อมต่อกระเป๋าเงินได้")
      );
    } finally {
      setIsConnectingWallet(false);
    }
  };

  // Claim free Test USDT on KUB Testnet (MockUSDT.faucet) or Solana Devnet (/api/faucet/solana-usdt)
  const handleClaimTestUsdt = async () => {
    if (isClaimingFaucet) return;
    setErrorBanner(null);
    setFaucetSuccessMsg(null);
    setIsClaimingFaucet(true);
    playClickPop();

    try {
      if (selectedChain === "kub-testnet") {
        let addr = evmAddress;
        if (!addr) {
          const connected = await connectEvmWallet("kub-testnet");
          addr = connected.address;
          setEvmAddress(connected.address);
          setEvmNativeBalance(connected.balanceTkub);
          setEvmUsdtBalance(connected.usdtBalance);
        }
        await claimKubTestnetUsdtFaucet(addr as Address);
        const refreshed = await getConnectedEvmWallet("kub-testnet");
        if (refreshed) {
          setEvmNativeBalance(refreshed.balanceTkub);
          setEvmUsdtBalance(refreshed.usdtBalance);
        }
        setFaucetSuccessMsg("🎉 เสก 100 Test USDT เข้ากระเป๋า MetaMask (KUB Testnet) เรียบร้อยแล้ว!");
      } else if (selectedChain === "solana-devnet") {
        let addr = solanaAddress;
        if (!addr) {
          const connected = await connectSolanaWallet("solana-devnet");
          addr = connected.address;
          setSolanaAddress(connected.address);
          setSolanaUsdtBalance(connected.usdtBalance);
        }
        const res = await fetch("/api/faucet/solana-usdt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ playerAddress: addr }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "ไม่สามารถเสก Test USDT บน Solana Devnet ได้");
        }
        const refreshed = await getConnectedSolanaWallet("solana-devnet");
        if (refreshed) setSolanaUsdtBalance(refreshed.usdtBalance);
        setFaucetSuccessMsg("🎉 เสก 20 Test USDT เข้ากระเป๋า Solana Devnet เรียบร้อยแล้ว!");
      }
    } catch (err) {
      setErrorBanner(
        extractWalletErrorMessage(err, "ไม่สามารถเสก Test USDT ได้")
      );
    } finally {
      setIsClaimingFaucet(false);
    }
  };

  // Start a new Case (Practice Mode OR On-Chain KUB/USDT on KUB OR SPL USDT on Solana)
  const handleStartCase = async () => {
    stopCurrentVoice();
    setErrorBanner(null);
    setResultData(null);
    setLogs([]);
    setLatestSpeech(null);
    setMiniBubbles({});
    setQuestionsUsed(0);
    setCurrentRewardTier(0.3);
    setTimeLeft(GAME_DURATION_SECONDS);
    setTimerPaused(false);
    setPauseReason(null);
    setPanicLevels(DEFAULT_PANIC);
    timeoutTriggeredRef.current = false;
    playClickPop();

    let playerAddress = activeWalletAddress;
    let entryTxHash: string | undefined;

    if (!isPracticeMode) {
      setPhase("PAYING_ENTRY");
      setStatusMessage(
        `กำลังเชื่อมต่อ ${chainCfg.label} และเตรียมจ่าย 0.10 ${activeCurrencySymbol}...`
      );

      try {
        if (chainCfg.family === "evm") {
          if (!playerAddress) {
            const connected = await connectEvmWallet(selectedChain);
            playerAddress = connected.address;
            setEvmAddress(connected.address);
            setEvmNativeBalance(connected.balanceTkub);
            setEvmUsdtBalance(connected.usdtBalance);
          }
          entryTxHash = await payStartCaseEvm({
            chainKey: selectedChain,
            token: selectedToken,
            playerAddress: playerAddress as Address,
            onStepMessage: (m) => setStatusMessage(m),
          });
        } else {
          if (!playerAddress) {
            const connected = await connectSolanaWallet(selectedChain);
            playerAddress = connected.address;
            setSolanaAddress(connected.address);
            setSolanaUsdtBalance(connected.usdtBalance);
          }
          entryTxHash = await payStartCaseSolana({
            chainKey: selectedChain,
            playerAddress,
            onStepMessage: (m) => setStatusMessage(m),
          });
        }
        setStatusMessage("ยืนยันธุรกรรมสำเร็จ! AI กำลังสร้างสำนวนคดีป่วน...");
      } catch (err) {
        setPhase("LOBBY");
        setStatusMessage(null);
        setErrorBanner(
          extractWalletErrorMessage(
            err,
            `การจ่ายค่าเข้าเล่น 0.10 ${activeCurrencySymbol} บน ${chainCfg.label} ไม่สำเร็จ`
          )
        );
        return;
      }
    } else {
      setPhase("PAYING_ENTRY");
      setStatusMessage("AI (gpt-6-luna) กำลังสุ่มสร้างคดีป่วนออฟฟิศ...");
    }

    try {
      let recentTitles: string[] = [];
      try {
        const stored = window.sessionStorage.getItem("kubprit_recent_cases");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            recentTitles = parsed.filter((t): t is string => typeof t === "string");
          }
        }
      } catch {
        // Ignore sessionStorage errors
      }

      const res = await fetch("/api/case/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chainKey: selectedChain,
          paymentToken: selectedToken,
          isPracticeMode,
          playerAddress: playerAddress ?? undefined,
          entryTxHash,
          avoidTitles: recentTitles,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "ไม่สามารถสร้างคดีใหม่ได้");
      }

      if (typeof data.caseTitle === "string" && data.caseTitle.trim()) {
        try {
          const nextRecent = [
            data.caseTitle.trim(),
            ...recentTitles.filter((t) => t !== data.caseTitle.trim()),
          ].slice(0, 12);
          window.sessionStorage.setItem(
            "kubprit_recent_cases",
            JSON.stringify(nextRecent)
          );
        } catch {
          // Ignore sessionStorage errors
        }
      }

      setActiveCase({
        sessionId: data.sessionId,
        sessionToken: data.sessionToken,
        chainKey: data.chainKey || selectedChain,
        paymentToken: data.paymentToken || selectedToken,
        currencySymbol: data.currencySymbol || activeCurrencySymbol,
        caseTitle: data.caseTitle,
        caseSummary: data.caseSummary,
        clues: data.clues,
        quickQuestions: data.quickQuestions,
        aiPowered: Boolean(data.aiPowered),
      });
      setSuspectActions(data.initialActions || DEFAULT_ACTIONS);
      setQuestionsUsed(data.questionsUsed ?? 0);
      setCurrentRewardTier(data.currentRewardTier ?? 0.3);
      setSelectedSuspect("pete");
      setStatusMessage(null);
      setPhase("CASE_INTRO");
    } catch (err) {
      setPhase("LOBBY");
      setStatusMessage(null);
      setErrorBanner(
        err instanceof Error ? err.message : "เปิดสำนวนคดีไม่สำเร็จ กรุณาลองใหม่"
      );
    }
  };

  // LAYER 2 BLUFFING ENGINE: Ask a suspect a question
  const handleAskQuestion = async (question: string) => {
    if (!activeCase || isBusy || questionsUsed >= 4) return;

    const targetId = selectedSuspect;
    setErrorBanner(null);
    setIsBusy(true);
    setTimerPaused(true);
    setPauseReason("gpt-6-luna กำลังคิดคำแถ...");
    stopCurrentVoice();

    try {
      const res = await fetch("/api/case/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: activeCase.sessionId,
          sessionToken: activeCase.sessionToken,
          suspectId: targetId,
          question,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "ไม่สามารถส่งคำถามได้");
      }

      const replyAction = data.action as CharacterAction;
      const bystander = data.bystanderReaction as {
        suspectId: SuspectId;
        action: CharacterAction;
        miniBubble: string;
      };

      setSuspectActions((prev) => ({
        ...prev,
        [targetId]: replyAction,
        ...(bystander ? { [bystander.suspectId]: bystander.action } : {}),
      }));

      setPanicLevels((prev) => ({
        ...prev,
        [targetId]: data.panicLevel ?? prev[targetId],
        ...(bystander
          ? {
              [bystander.suspectId]: Math.min(
                100,
                Math.max(25, prev[bystander.suspectId] + 12)
              ),
            }
          : {}),
      }));

      if (bystander) {
        showMiniBubble(bystander.suspectId, bystander.miniBubble, 2800);
      }

      if (typeof data.sessionToken === "string") {
        setActiveCase((prev) =>
          prev ? { ...prev, sessionToken: data.sessionToken } : prev
        );
      }

      playActionSfx(replyAction);
      setQuestionsUsed(data.questionsUsed);
      setCurrentRewardTier(data.currentRewardTier);
      setLatestSpeech({ suspectId: targetId, text: data.replyText });
      setLogs((prev) => [
        {
          id: `${Date.now()}-${prev.length}`,
          suspectId: targetId,
          question,
          replyText: data.replyText,
        },
        ...prev,
      ]);

      setPauseReason("กำลังแสดงคำให้การ...");
      await speakSuspectLine(targetId, data.replyText, () => {
        setTimerPaused(false);
        setPauseReason(null);
      });
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : "เกิดข้อผิดพลาดระหว่างซักฟอก"
      );
      setTimerPaused(false);
      setPauseReason(null);
    } finally {
      setIsBusy(false);
    }
  };

  const handleReturnLobby = () => {
    stopCurrentVoice();
    setPhase("LOBBY");
    setActiveCase(null);
    setResultData(null);
    setErrorBanner(null);
    setShowGotchaStamp(false);
    setIsBusy(false);
    setTimerPaused(false);
    setPauseReason(null);
  };

  const renderSuspectSvg = (id: SuspectId) => {
    const action = suspectActions[id];
    const isTalking = speakingSuspectId === id;
    const endState =
      phase === "RESULT" && resultData
        ? id === resultData.culpritId
          ? resultData.won
            ? "caught"
            : "smug_win"
          : null
        : null;

    if (id === "pete") {
      return (
        <SuspectPeteSVG
          action={action}
          isTalking={isTalking}
          endState={endState}
        />
      );
    }
    if (id === "jate") {
      return (
        <SuspectJateSVG
          action={action}
          isTalking={isTalking}
          endState={endState}
        />
      );
    }
    return (
      <SuspectBotSVG
        action={action}
        isTalking={isTalking}
        endState={endState}
      />
    );
  };

  const isSelectedChainReadyOnChain =
    chainCfg.family === "evm"
      ? isEvmContractConfigured(selectedChain)
      : isSolanaConfigured(selectedChain);

  // =========================================================================
  // VIEW 1: LOBBY & PAYING_ENTRY
  // =========================================================================
  if (phase === "LOBBY" || phase === "PAYING_ENTRY") {
    return (
      <main className="min-h-dvh flex flex-col justify-between p-3 sm:p-5">
        {/* Top Utility Strip */}
        <div className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Link
              href="/"
              className="arcade-btn bg-white hover:bg-amber-100 px-2.5 py-1 text-[11px] sm:text-xs font-extrabold inline-flex items-center gap-1 text-slate-900"
            >
              <Home className="w-3.5 h-3.5" />
              <span>หน้าหลัก</span>
            </Link>
            <div className="inline-flex items-center gap-1.5 bg-slate-900 text-amber-300 border-2 border-slate-900 rounded-full px-3 py-1 text-[11px] sm:text-xs font-extrabold">
              <Zap className="w-3.5 h-3.5" />
              <span>MULTI-CHAIN AI ARCADE</span>
            </div>
            {aiStatus && (
              <div
                className={`inline-flex items-center gap-1 border-2 border-slate-900 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                  aiStatus.configured
                    ? "bg-emerald-300 text-slate-900"
                    : "bg-amber-200 text-slate-900"
                }`}
              >
                <span>{aiStatus.configured ? "🤖" : "📦"}</span>
                <span>
                  {aiStatus.configured
                    ? `OpenAI Connected (${aiStatus.model})`
                    : `Fallback Mode (${aiStatus.model} ready)`}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isConnectingWallet}
              onClick={handleConnectWallet}
              className="arcade-btn bg-white hover:bg-sky-100 disabled:opacity-60 px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {isConnectingWallet ? (
                <Loader2 className="w-4 h-4 animate-spin text-slate-900" />
              ) : (
                <Wallet className="w-4 h-4 text-slate-900" />
              )}
              {isConnectingWallet
                ? "กำลังเชื่อมกระเป๋า..."
                : activeWalletAddress
                  ? `${activeWalletAddress.slice(0, 5)}...${activeWalletAddress.slice(-4)}${activeWalletBalanceText ? ` (${activeWalletBalanceText})` : ""}`
                  : walletConnectLabel}
            </button>
            <button
              type="button"
              onClick={() => setSoundMuted((v) => !v)}
              className="arcade-btn bg-white p-1.5 cursor-pointer"
              aria-label="เปิด/ปิดเสียง"
            >
              {soundMuted ? (
                <VolumeX className="w-4 h-4 text-rose-500" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-600" />
              )}
            </button>
          </div>
        </div>

        {/* Center Hero Arcade Cabinet */}
        <div className="max-w-5xl w-full mx-auto my-3 space-y-4">
          <div className="arcade-card-lg bg-white p-4 sm:p-6 relative overflow-hidden">
            {/* Title */}
            <div className="text-center space-y-1.5">
              <div className="inline-block bg-[#FFD166] border-3 border-slate-900 rounded-2xl px-4 py-1 shadow-[3px_3px_0px_#0f172a] font-display font-extrabold text-xs sm:text-sm text-slate-900 -rotate-1">
                🕵️‍♂️ เกมสืบสวนคดีป่วนออฟฟิศความเร็วสูง 90 วินาที!
              </div>
              <h1 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight text-slate-900">
                KUB<span className="text-[#FF595E]">prit!</span>
              </h1>
              <p className="font-display font-bold text-sm sm:text-lg text-slate-700">
                คับ-ปริต! จับโป๊ะก๊วนออฟฟิศ — เล่นได้ทั้ง KUB / USDT บน KUB &amp; Solana!
              </p>
            </div>

            {/* 3 Live Animated SVG Suspects */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-4">
              {ALL_SUSPECT_IDS.map((id) => {
                const prof = SUSPECT_PROFILES[id];
                const bubble = miniBubbles[id];
                return (
                  <div
                    key={id}
                    className={`arcade-card ${prof.bgClass} p-2 sm:p-3 flex flex-col items-center relative`}
                  >
                    {bubble && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap bg-white border-2 border-slate-900 rounded-full px-2 py-0.5 text-[10px] sm:text-xs font-extrabold shadow-[2px_2px_0px_#0f172a] anim-kub-pop">
                        {bubble}
                      </div>
                    )}
                    <div className="w-22 h-24 sm:w-32 sm:h-36">
                      {renderSuspectSvg(id)}
                    </div>
                    <div className="text-center mt-1">
                      <div
                        className={`inline-block text-[11px] sm:text-xs font-extrabold px-2 py-0.5 rounded-full border-2 border-slate-900 ${prof.badgeClass}`}
                      >
                        {prof.thaiName}
                      </div>
                      <p className="text-[10px] sm:text-xs font-semibold text-slate-700 mt-0.5 hidden sm:block">
                        {prof.role}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Multi-Chain & Token Selector Card */}
            <div className="mt-4 arcade-card bg-violet-50 p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                  <Globe className="w-4 h-4 text-violet-600" />
                  <span>เลือกเครือข่าย (Chain) &amp; เหรียญที่ใช้เล่น (Token)</span>
                </div>
                {!chainCfg.isTestnet && (
                  <span className="text-[11px] font-extrabold bg-rose-200 border-2 border-slate-900 rounded-full px-2.5 py-0.5 text-rose-900">
                    ⚠️ Mainnet — ใช้เหรียญจริงบนเชน
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
                {/* 4 Chain Buttons */}
                <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {ALL_CHAIN_KEYS.map((key) => {
                    const cfg = CHAIN_CONFIGS[key];
                    const active = selectedChain === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleSelectChain(key)}
                        className={`arcade-btn px-2 py-2 text-center cursor-pointer ${
                          active
                            ? cfg.family === "solana"
                              ? "bg-purple-400 text-slate-950"
                              : "bg-emerald-300 text-slate-950"
                            : "bg-white hover:bg-amber-50 text-slate-800"
                        }`}
                      >
                        <div className="font-display font-extrabold text-xs truncate">
                          {cfg.family === "solana" ? "⚡" : "🟢"} {cfg.label}
                        </div>
                        <div className="text-[10px] font-bold opacity-80">
                          {cfg.family === "solana"
                            ? "USDT เท่านั้น"
                            : `${cfg.nativeSymbol} / USDT`}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Token Selector (KUB vs USDT on KUB; locked USDT on Solana) */}
                <div className="md:col-span-4 flex items-center gap-1.5">
                  {chainCfg.family === "evm" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          playClickPop();
                          setSelectedToken("KUB");
                        }}
                        className={`flex-1 arcade-btn px-2.5 py-2 font-display font-extrabold text-xs cursor-pointer ${
                          selectedToken === "KUB"
                            ? "bg-[#FFD166] text-slate-950"
                            : "bg-white hover:bg-amber-50 text-slate-700"
                        }`}
                      >
                        🪙 {chainCfg.nativeSymbol}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          playClickPop();
                          setSelectedToken("USDT");
                        }}
                        className={`flex-1 arcade-btn px-2.5 py-2 font-display font-extrabold text-xs cursor-pointer ${
                          selectedToken === "USDT"
                            ? "bg-[#5CE1E6] text-slate-950"
                            : "bg-white hover:bg-cyan-50 text-slate-700"
                        }`}
                      >
                        💵 USDT
                      </button>
                    </>
                  ) : (
                    <div className="w-full arcade-btn bg-[#5CE1E6] px-3 py-2 text-xs font-extrabold text-slate-950 flex items-center justify-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>💵 USDT (SPL) เท่านั้น</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bounty Ladder + Pool Balance Bar */}
            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="arcade-card bg-amber-50 p-3 flex flex-col justify-center">
                <div className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5 mb-1.5">
                  <Coins className="w-4 h-4 text-amber-600" />
                  <span>
                    ขั้นบันไดรางวัลนำจับ (ค่าเปิดคดี 0.10 {activeCurrencySymbol})
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 text-center">
                  {[
                    { q: "0-1 คำถาม", r: "0.30", c: "bg-emerald-300" },
                    { q: "2 คำถาม", r: "0.25", c: "bg-lime-200" },
                    { q: "3 คำถาม", r: "0.20", c: "bg-amber-200" },
                    { q: "4 คำถาม", r: "0.15", c: "bg-orange-200" },
                  ].map((t) => (
                    <div
                      key={t.q}
                      className={`${t.c} border-2 border-slate-900 rounded-xl py-1 px-1`}
                    >
                      <div className="text-[10px] font-bold text-slate-800">
                        {t.q}
                      </div>
                      <div className="font-display font-extrabold text-xs sm:text-sm text-slate-950">
                        {t.r} {activeCurrencySymbol}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="arcade-card bg-sky-50 p-3 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>กองกลาง ({chainCfg.label})</span>
                  </div>
                  <div className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 mt-0.5">
                    {poolBalance !== null
                      ? `${poolBalance} ${activeCurrencySymbol}`
                      : isSelectedChainReadyOnChain
                        ? `พร้อมเล่น (${activeCurrencySymbol})`
                        : "พร้อมซ้อมมือฟรี!"}
                  </div>
                  {chainCfg.faucetUrl ? (
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <a
                        href={chainCfg.faucetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 hover:underline"
                      >
                        <span>
                          ขอ {chainCfg.nativeSymbol} ฟรี
                        </span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      {selectedToken === "USDT" &&
                        (selectedChain === "kub-testnet" ||
                          selectedChain === "solana-devnet") && (
                          <button
                            type="button"
                            disabled={isClaimingFaucet}
                            onClick={handleClaimTestUsdt}
                            className="arcade-btn bg-emerald-200 hover:bg-emerald-300 disabled:opacity-60 px-2 py-0.5 text-[10px] font-extrabold text-slate-900 cursor-pointer"
                          >
                            {isClaimingFaucet
                              ? "กำลังเสก USDT..."
                              : selectedChain === "kub-testnet"
                                ? "🚰 เสก 100 Test USDT"
                                : "🚰 เสก 20 Test USDT"}
                          </button>
                        )}
                    </div>
                  ) : (
                    <div className="text-[11px] font-semibold text-slate-600 mt-0.5">
                      {chainCfg.family === "solana"
                        ? "ใช้ Phantom / Solflare (SPL USDT)"
                        : "ใช้ MetaMask / EVM Wallet"}
                    </div>
                  )}
                </div>

                {/* Practice Mode vs On-Chain Switch */}
                <label className="flex flex-col items-end gap-1 cursor-pointer select-none">
                  <span className="text-[11px] font-extrabold text-slate-700">
                    โหมดซ้อมมือฟรี
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isPracticeMode}
                    onClick={() => {
                      playClickPop();
                      setIsPracticeMode((v) => !v);
                    }}
                    className={`w-14 h-8 rounded-full border-3 border-slate-900 p-0.5 transition-colors cursor-pointer ${
                      isPracticeMode ? "bg-violet-400" : "bg-emerald-400"
                    }`}
                  >
                    <div
                      className={`w-5.5 h-5.5 rounded-full bg-white border-2 border-slate-900 transition-transform ${
                        isPracticeMode ? "translate-x-6" : "translate-x-0"
                      }`}
                    />
                  </button>
                  <span className="text-[10px] font-bold text-slate-600">
                    {isPracticeMode
                      ? "Practice (ฟรี)"
                      : `On-Chain (0.10 ${activeCurrencySymbol})`}
                  </span>
                </label>
              </div>
            </div>

            {faucetSuccessMsg && (
              <div className="mt-3 bg-emerald-100 border-3 border-slate-900 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold text-emerald-900">
                {faucetSuccessMsg}
              </div>
            )}

            {errorBanner && (
              <div className="mt-3 bg-rose-100 border-3 border-slate-900 rounded-xl px-3.5 py-2.5 flex items-center gap-2 text-xs sm:text-sm font-bold text-rose-800">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{errorBanner}</span>
              </div>
            )}

            {/* Primary CTA Buttons */}
            <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
              <button
                type="button"
                disabled={phase === "PAYING_ENTRY"}
                onClick={handleStartCase}
                className="flex-1 sm:flex-none arcade-btn bg-[#FF595E] hover:bg-rose-500 disabled:opacity-60 text-white px-7 py-3 font-display font-extrabold text-base sm:text-xl inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {phase === "PAYING_ENTRY" ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>{statusMessage || "กำลังเปิดสำนวนคดี..."}</span>
                  </>
                ) : isPracticeMode ? (
                  <>
                    <Play className="w-5 h-5 fill-current" />
                    <span>
                      เริ่มสืบสวนคดี! (ซ้อมมือ — {activeCurrencySymbol})
                    </span>
                  </>
                ) : (
                  <>
                    <Coins className="w-5 h-5" />
                    <span>
                      หยอดเหรียญเปิดคดี (0.10 {activeCurrencySymbol})
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  playClickPop();
                  setShowcaseOpen(true);
                }}
                className="arcade-btn bg-[#FFD166] hover:bg-amber-300 text-slate-900 px-5 py-3 font-display font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-5 h-5" />
                <span>ดูท่าทางผู้ต้องสงสัย (12 แอ็กชัน)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="max-w-5xl w-full mx-auto text-center text-[11px] font-semibold text-slate-600">
          KUBprit! Powered by OpenAI (gpt-6-luna) · KUB Chain (Testnet &amp; Mainnet: KUB/USDT) · Solana (Devnet &amp; Mainnet: USDT)
        </footer>

        <ActionShowcaseDrawer
          open={showcaseOpen}
          onClose={() => setShowcaseOpen(false)}
        />
      </main>
    );
  }

  // =========================================================================
  // VIEW 2: CASE_INTRO, INTERROGATION, ACCUSATION, RESULT
  // Strictly locked to 100dvh (zero outer page scroll):
  // - Frame 1 (Left on Desktop): Scrollable Case Dossier + Testimony Log
  // - Frame 2 (Right on Desktop): Fixed Non-Scrolling Interrogation Arena
  // =========================================================================
  const playCurrencySymbol = activeCase?.currencySymbol || activeCurrencySymbol;
  const playChainCfg = CHAIN_CONFIGS[activeCase?.chainKey || selectedChain];

  return (
    <div className="h-dvh w-full flex flex-col overflow-hidden">
      {/* Sticky Top Header + 90s Fair Timer + Bounty Ladder */}
      <HeaderBountyBar
        timeLeft={timeLeft}
        timerPaused={timerPaused}
        pauseReason={pauseReason}
        questionsUsed={questionsUsed}
        currentRewardTier={currentRewardTier}
        currencySymbol={playCurrencySymbol}
        chainLabel={playChainCfg.shortLabel}
        isMainnet={!playChainCfg.isTestnet}
        isPracticeMode={isPracticeMode}
        walletAddress={activeWalletAddress}
        walletBalanceText={activeWalletBalanceText}
        walletConnectLabel={walletConnectLabel}
        soundMuted={soundMuted}
        onToggleSound={() => setSoundMuted((v) => !v)}
        onConnectWallet={handleConnectWallet}
        onReturnLobby={handleReturnLobby}
      />

      {/* Mobile Collapsible Case File + Log Banner */}
      {activeCase && (
        <div className="lg:hidden shrink-0">
          <CaseFileCard
            caseTitle={activeCase.caseTitle}
            caseSummary={activeCase.caseSummary}
            clues={activeCase.clues}
            questionsUsed={questionsUsed}
            logs={logs}
          />
        </div>
      )}

      {/* Main Two-Frame Arena (Locked inside remaining viewport height, zero outer scroll) */}
      <main className="flex-1 min-h-0 overflow-hidden max-w-7xl w-full mx-auto px-2.5 sm:px-4 py-2 lg:py-3 flex flex-col lg:grid lg:grid-cols-12 lg:gap-3.5">
        {/* FRAME 1 (Desktop Left): Independently Scrollable Case File & Testimony Log */}
        {activeCase && (
          <div className="hidden lg:flex lg:col-span-4 h-full min-h-0 overflow-hidden">
            <CaseFileCard
              caseTitle={activeCase.caseTitle}
              caseSummary={activeCase.caseSummary}
              clues={activeCase.clues}
              questionsUsed={questionsUsed}
              logs={logs}
            />
          </div>
        )}

        {/* FRAME 2 (Desktop Right / Mobile Center): Fixed Non-Scrolling Interrogation Stage */}
        <section className="flex-1 min-h-0 h-full overflow-hidden lg:col-span-8 flex flex-col justify-between gap-2">
          {errorBanner && (
            <div className="bg-rose-100 border-2 border-slate-900 rounded-xl px-3 py-1.5 text-xs font-bold text-rose-800 flex items-center justify-between gap-2 shrink-0">
              <span>{errorBanner}</span>
              <button
                type="button"
                onClick={() => setErrorBanner(null)}
                className="underline cursor-pointer"
              >
                ปิด
              </button>
            </div>
          )}

          {/* Manga Speech Bubble (Latest Testimony) */}
          <div className="arcade-card bg-white px-3 py-2 sm:px-4 sm:py-2.5 shrink-0 min-h-[52px] max-h-[86px] overflow-y-auto flex items-center justify-between gap-2">
            {latestSpeech ? (
              <div className="flex items-start gap-2 w-full">
                <span
                  className={`shrink-0 text-[11px] sm:text-xs font-extrabold px-2 py-0.5 rounded-full border-2 border-slate-900 ${
                    SUSPECT_PROFILES[latestSpeech.suspectId].badgeClass
                  }`}
                >
                  {SUSPECT_PROFILES[latestSpeech.suspectId].thaiName}
                </span>
                <p className="font-display font-bold text-xs sm:text-sm lg:text-base text-slate-900 leading-snug">
                  &ldquo;{latestSpeech.text}&rdquo;
                </p>
              </div>
            ) : (
              <p className="text-xs sm:text-sm font-semibold text-slate-600 text-center w-full">
                👆 แตะเลือกผู้ต้องสงสัยด้านล่าง แล้วพิมพ์ ถามด่วน หรือกดไมค์ซักฟอกจับโป๊ะได้เลย!
              </p>
            )}
          </div>

          {/* 3-Suspect Stage (Fits 100% inside Frame 2 with zero scroll!) */}
          <div className="flex-1 min-h-0 grid grid-cols-3 gap-2 sm:gap-3 items-stretch pt-3 pb-1 overflow-visible">
            {ALL_SUSPECT_IDS.map((id) => {
              const prof = SUSPECT_PROFILES[id];
              const isSelected = selectedSuspect === id;
              const action = suspectActions[id];
              const actionMeta = ACTION_META[action];
              const panic = panicLevels[id];
              const miniBubble = miniBubbles[id];

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    playClickPop();
                    setSelectedSuspect(id);
                  }}
                  className={`arcade-card ${prof.bgClass} h-full min-h-0 p-1.5 sm:p-2.5 flex flex-col items-center justify-between relative transition-all cursor-pointer text-left ${
                    isSelected
                      ? "ring-4 ring-[#FF595E] scale-[1.02] z-10 shadow-[5px_5px_0px_#0f172a]"
                      : "opacity-92 hover:opacity-100"
                  }`}
                >
                  {miniBubble && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 max-w-[130px] sm:max-w-[190px] truncate bg-white border-2 border-slate-900 rounded-full px-2 py-0.5 text-[10px] sm:text-xs font-extrabold text-slate-900 shadow-[2px_2px_0px_#0f172a] anim-kub-pop">
                      {miniBubble}
                    </div>
                  )}

                  <div className="w-full flex items-center justify-between gap-1 shrink-0">
                    <span
                      className={`text-[10px] sm:text-xs font-extrabold px-1.5 sm:px-2 py-0.5 rounded-full border-2 border-slate-900 truncate ${prof.badgeClass}`}
                    >
                      {prof.thaiName}
                    </span>
                    {isSelected && (
                      <span className="hidden sm:inline text-[10px] font-extrabold bg-rose-500 text-white border border-slate-900 rounded-full px-1.5 py-0.5">
                        กำลังเพ่ง
                      </span>
                    )}
                  </div>

                  <div className="w-full flex-1 min-h-0 flex items-center justify-center my-0.5 overflow-hidden">
                    <div className="h-full max-h-[125px] sm:max-h-[180px] lg:max-h-[240px] aspect-[220/240] max-w-full">
                      {renderSuspectSvg(id)}
                    </div>
                  </div>

                  <div className="w-full space-y-1 shrink-0">
                    <div className="flex items-center justify-center gap-1 bg-white/90 border-2 border-slate-900 rounded-lg px-1.5 py-0.5 text-[9px] sm:text-[11px] font-bold text-slate-800 truncate">
                      <span>{actionMeta.emoji}</span>
                      <span className="truncate">{actionMeta.thaiName}</span>
                    </div>

                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-extrabold text-slate-700 px-0.5">
                        <span>พิรุธ</span>
                        <span className="tabular-nums">{panic}%</span>
                      </div>
                      <div className="w-full h-2 sm:h-2.5 bg-white border-2 border-slate-900 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${
                            panic >= 75
                              ? "bg-rose-500"
                              : panic >= 50
                                ? "bg-amber-400"
                                : "bg-emerald-400"
                          }`}
                          style={{ width: `${Math.min(100, Math.max(8, panic))}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Desktop Interrogation Controls embedded at bottom of Frame 2 */}
          {activeCase && (
            <div className="hidden lg:block shrink-0">
              <InterrogationControl
                selectedSuspect={selectedSuspect}
                quickQuestions={activeCase.quickQuestions}
                questionsUsed={questionsUsed}
                isBusy={isBusy || phase !== "INTERROGATION"}
                onAskQuestion={handleAskQuestion}
                onAccuse={(suspectId) => handleAccuseOrTimeout(suspectId, false)}
              />
            </div>
          )}
        </section>
      </main>

      {/* Mobile Bottom Interrogation Control Bar */}
      {activeCase && (
        <div className="lg:hidden shrink-0">
          <InterrogationControl
            selectedSuspect={selectedSuspect}
            quickQuestions={activeCase.quickQuestions}
            questionsUsed={questionsUsed}
            isBusy={isBusy || phase !== "INTERROGATION"}
            onAskQuestion={handleAskQuestion}
            onAccuse={(suspectId) => handleAccuseOrTimeout(suspectId, false)}
          />
        </div>
      )}

      {/* CASE_INTRO Modal Overlay */}
      {phase === "CASE_INTRO" && activeCase && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4">
          <div className="arcade-card-lg bg-[#FEF6E4] max-w-lg w-full overflow-hidden anim-kub-pop">
            <div className="bg-[#FF6B9D] border-b-4 border-slate-900 px-5 py-3 text-center">
              <div className="text-xs font-extrabold uppercase tracking-widest text-slate-900">
                🚨 เปิดแฟ้มคดีด่วน! ({playChainCfg.label} · {playCurrencySymbol}) 🚨
              </div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-slate-950 mt-0.5">
                {activeCase.caseTitle}
              </h2>
            </div>
            <div className="p-5 space-y-3">
              <p className="text-sm sm:text-base font-semibold text-slate-800 text-center">
                {activeCase.caseSummary}
              </p>
              <div className="space-y-2">
                {activeCase.clues.map((clue, idx) => (
                  <div
                    key={idx}
                    className="bg-white border-3 border-slate-900 rounded-xl p-2.5 shadow-[3px_3px_0px_#0f172a] flex items-start gap-2 text-xs sm:text-sm font-bold"
                  >
                    <span className="bg-[#FFD166] border-2 border-slate-900 rounded-lg px-2 py-0.5 text-xs shrink-0">
                      เบาะแส #{idx + 1}
                    </span>
                    <span>{clue}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  playClickPop();
                  setPhase("INTERROGATION");
                }}
                className="w-full arcade-btn bg-[#5CE1E6] hover:bg-cyan-300 py-3 font-display font-extrabold text-base sm:text-lg text-slate-900 cursor-pointer"
              >
                เริ่มซักฟอกทันที! (จับเวลา 90 วินาที)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manga GOTCHA! Stamp Flash */}
      {showGotchaStamp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none bg-slate-950/35">
          <div className="arcade-card-lg bg-[#FFD166] px-8 py-5 -rotate-6 anim-kub-pop">
            <div className="font-display font-extrabold text-4xl sm:text-6xl text-[#FF595E] drop-shadow-[3px_3px_0px_#0f172a]">
              จับโป๊ะ! GOTCHA!
            </div>
          </div>
        </div>
      )}

      {/* RESULT Modal */}
      {phase === "RESULT" && (
        <ResultModal
          result={resultData}
          isPracticeMode={isPracticeMode}
          isTalking={speakingSuspectId === resultData?.culpritId}
          onPlayAgain={handleStartCase}
          onBackToLobby={handleReturnLobby}
        />
      )}
    </div>
  );
}
