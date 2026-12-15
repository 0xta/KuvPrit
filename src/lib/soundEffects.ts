import type { CharacterAction } from "@/components/characters/characterActions";

let audioCtx: AudioContext | null = null;
let sfxMuted = false;

export function setSfxMuted(muted: boolean) {
  sfxMuted = muted;
}

export function isSfxMuted(): boolean {
  return sfxMuted;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined" || sfxMuted) return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  opts: {
    type?: OscillatorType;
    startFreq: number;
    endFreq?: number;
    duration: number;
    delay?: number;
    gain?: number;
  }
) {
  const now = ctx.currentTime + (opts.delay ?? 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = opts.type ?? "sine";
  osc.frequency.setValueAtTime(opts.startFreq, now);
  if (opts.endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, opts.endFreq),
      now + opts.duration
    );
  }
  gain.gain.setValueAtTime(opts.gain ?? 0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + opts.duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + opts.duration + 0.02);
}

function playNoiseBurst(ctx: AudioContext, duration = 0.12, gainVal = 0.16) {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * duration);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainVal, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  src.connect(gain);
  gain.connect(ctx.destination);
  src.start();
}

export function playActionSfx(action: CharacterAction): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  switch (action) {
    case "FAKE_WHISTLE":
      playTone(ctx, { type: "sine", startFreq: 980, endFreq: 1320, duration: 0.14, gain: 0.1 });
      playTone(ctx, { type: "sine", startFreq: 1180, endFreq: 1560, duration: 0.2, delay: 0.15, gain: 0.1 });
      break;
    case "SYSTEM_GLITCH":
      playTone(ctx, { type: "sawtooth", startFreq: 180, endFreq: 860, duration: 0.08, gain: 0.1 });
      playTone(ctx, { type: "square", startFreq: 620, endFreq: 95, duration: 0.12, delay: 0.08, gain: 0.1 });
      playNoiseBurst(ctx, 0.1, 0.08);
      break;
    case "PANIC_TABLE_SLAM":
      playTone(ctx, { type: "triangle", startFreq: 150, endFreq: 38, duration: 0.18, gain: 0.24 });
      playNoiseBurst(ctx, 0.14, 0.22);
      break;
    case "SWEAT_WATERFALL":
      playTone(ctx, { type: "sine", startFreq: 520, endFreq: 840, duration: 0.07, gain: 0.08 });
      playTone(ctx, { type: "sine", startFreq: 580, endFreq: 920, duration: 0.07, delay: 0.09, gain: 0.08 });
      break;
    case "SHIFTY_EYES":
      playTone(ctx, { type: "triangle", startFreq: 420, endFreq: 480, duration: 0.06, gain: 0.07 });
      playTone(ctx, { type: "triangle", startFreq: 480, endFreq: 420, duration: 0.06, delay: 0.12, gain: 0.07 });
      break;
    case "HIDE_BEHIND_BACK":
      playTone(ctx, { type: "sine", startFreq: 600, endFreq: 260, duration: 0.12, gain: 0.09 });
      break;
    case "CHUG_DRINK_SHAKE":
      playTone(ctx, { type: "sine", startFreq: 260, endFreq: 420, duration: 0.07, gain: 0.1 });
      playTone(ctx, { type: "sine", startFreq: 280, endFreq: 450, duration: 0.07, delay: 0.09, gain: 0.1 });
      playTone(ctx, { type: "sine", startFreq: 300, endFreq: 480, duration: 0.07, delay: 0.18, gain: 0.1 });
      break;
    case "POINT_BLAME":
      playTone(ctx, { type: "square", startFreq: 440, endFreq: 880, duration: 0.1, gain: 0.09 });
      break;
    case "FAKE_SLEEP_PEEK":
      playTone(ctx, { type: "sine", startFreq: 170, endFreq: 120, duration: 0.24, gain: 0.08 });
      break;
    case "OVERACT_SHOCK":
      playTone(ctx, { type: "sawtooth", startFreq: 760, endFreq: 220, duration: 0.22, gain: 0.11 });
      break;
    case "SMUG_TEASE":
      playTone(ctx, { type: "triangle", startFreq: 660, endFreq: 990, duration: 0.12, gain: 0.09 });
      break;
    case "PUPPY_PLEAD":
      playTone(ctx, { type: "sine", startFreq: 784, endFreq: 1046, duration: 0.14, gain: 0.08 });
      playTone(ctx, { type: "sine", startFreq: 1046, endFreq: 1318, duration: 0.18, delay: 0.12, gain: 0.08 });
      break;
  }
}

export function playGotchaSfx(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, { type: "square", startFreq: 330, endFreq: 660, duration: 0.12, gain: 0.13 });
  playTone(ctx, { type: "square", startFreq: 440, endFreq: 880, duration: 0.16, delay: 0.1, gain: 0.14 });
  playNoiseBurst(ctx, 0.12, 0.14);
}

export function playWinFanfare(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone(ctx, {
      type: "triangle",
      startFreq: freq,
      duration: idx === notes.length - 1 ? 0.35 : 0.12,
      delay: idx * 0.11,
      gain: 0.14,
    });
  });
}

export function playLoseBuzzer(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, { type: "sawtooth", startFreq: 280, endFreq: 220, duration: 0.18, gain: 0.12 });
  playTone(ctx, { type: "sawtooth", startFreq: 210, endFreq: 130, duration: 0.32, delay: 0.18, gain: 0.12 });
}

export function playClickPop(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, { type: "sine", startFreq: 540, endFreq: 720, duration: 0.05, gain: 0.07 });
}
