export type SoundEvent = "click" | "hover" | "success" | "coin" | "error";
export type SoundPack = "arcade" | "cascade" | "soft";

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let enabled = true;
let volume = 0.35;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = (window.AudioContext || (window as any).webkitAudioContext) as typeof AudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    masterGain = ctx.createGain();
    masterGain.gain.value = volume;
    masterGain.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(opts: {
  freq: number;
  type?: OscillatorType;
  duration: number;
  attack?: number;
  decay?: number;
  gain?: number;
  delay?: number;
  endFreq?: number;
}) {
  const c = getCtx();
  if (!c || !masterGain) return;
  const { freq, type = "sine", duration, attack = 0.005, decay = duration, gain = 0.6, delay = 0, endFreq } = opts;
  const start = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), start + duration);
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(gain, start + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);
  osc.connect(g).connect(masterGain);
  osc.start(start);
  osc.stop(start + attack + decay + 0.05);
}

function noiseBurst(opts: { duration: number; gain?: number; delay?: number; highpass?: number; lowpass?: number }) {
  const c = getCtx();
  if (!c || !masterGain) return;
  const { duration, gain = 0.3, delay = 0, highpass, lowpass } = opts;
  const start = c.currentTime + delay;
  const buf = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * duration)), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const g = c.createGain();
  g.gain.setValueAtTime(gain, start);
  g.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  let node: AudioNode = src;
  if (highpass) {
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = highpass;
    node.connect(hp);
    node = hp;
  }
  if (lowpass) {
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = lowpass;
    node.connect(lp);
    node = lp;
  }
  node.connect(g).connect(masterGain);
  src.start(start);
  src.stop(start + duration + 0.05);
}

const packs: Record<SoundPack, Record<SoundEvent, () => void>> = {
  arcade: {
    click: () => tone({ freq: 660, endFreq: 990, type: "square", duration: 0.06, gain: 0.18 }),
    hover: () => tone({ freq: 880, type: "square", duration: 0.03, gain: 0.07 }),
    success: () => {
      tone({ freq: 523, type: "square", duration: 0.09, gain: 0.18 });
      tone({ freq: 659, type: "square", duration: 0.09, gain: 0.18, delay: 0.09 });
      tone({ freq: 784, type: "square", duration: 0.14, gain: 0.2, delay: 0.18 });
    },
    coin: () => {
      tone({ freq: 988, type: "square", duration: 0.06, gain: 0.2 });
      tone({ freq: 1318, type: "square", duration: 0.18, gain: 0.22, delay: 0.06 });
    },
    error: () => {
      tone({ freq: 311, type: "square", duration: 0.1, gain: 0.18 });
      tone({ freq: 233, type: "square", duration: 0.18, gain: 0.18, delay: 0.1 });
    },
  },
  cascade: {
    click: () => tone({ freq: 1200, type: "sine", duration: 0.12, gain: 0.22 }),
    hover: () => tone({ freq: 1600, type: "sine", duration: 0.05, gain: 0.06 }),
    success: () => {
      tone({ freq: 880, type: "sine", duration: 0.5, gain: 0.18 });
      tone({ freq: 1109, type: "sine", duration: 0.5, gain: 0.15, delay: 0.05 });
      tone({ freq: 1318, type: "sine", duration: 0.6, gain: 0.18, delay: 0.1 });
    },
    coin: () => {
      const notes = [1568, 1397, 1760, 2093, 1865];
      notes.forEach((f, i) => tone({ freq: f, type: "sine", duration: 0.22, gain: 0.18, delay: i * 0.06 }));
    },
    error: () => {
      tone({ freq: 220, type: "sine", duration: 0.5, gain: 0.22 });
      tone({ freq: 165, type: "sine", duration: 0.6, gain: 0.18, delay: 0.05 });
    },
  },
  soft: {
    click: () => noiseBurst({ duration: 0.04, gain: 0.18, highpass: 4000 }),
    hover: () => noiseBurst({ duration: 0.02, gain: 0.06, highpass: 6000 }),
    success: () => {
      tone({ freq: 660, type: "sine", duration: 0.18, gain: 0.18 });
      tone({ freq: 990, type: "sine", duration: 0.28, gain: 0.18, delay: 0.09 });
    },
    coin: () => {
      noiseBurst({ duration: 0.05, gain: 0.12, highpass: 5000 });
      tone({ freq: 1200, type: "sine", duration: 0.18, gain: 0.16, delay: 0.02 });
      tone({ freq: 1500, type: "sine", duration: 0.22, gain: 0.14, delay: 0.07 });
    },
    error: () => {
      tone({ freq: 180, type: "sine", duration: 0.18, gain: 0.22 });
      noiseBurst({ duration: 0.12, gain: 0.08, lowpass: 800, delay: 0.02 });
    },
  },
};

const STORAGE_KEY = "mastercashu_sound_pack";
const ENABLED_KEY = "mastercashu_sound_enabled";

let activePack: SoundPack = "arcade";

if (typeof window !== "undefined") {
  const saved = window.localStorage.getItem(STORAGE_KEY) as SoundPack | null;
  if (saved && saved in packs) activePack = saved;
  const savedEnabled = window.localStorage.getItem(ENABLED_KEY);
  if (savedEnabled !== null) enabled = savedEnabled === "1";
}

export function setSoundPack(pack: SoundPack) {
  activePack = pack;
  if (typeof window !== "undefined") window.localStorage.setItem(STORAGE_KEY, pack);
}

export function getSoundPack(): SoundPack {
  return activePack;
}

export function setSoundEnabled(v: boolean) {
  enabled = v;
  if (typeof window !== "undefined") window.localStorage.setItem(ENABLED_KEY, v ? "1" : "0");
}

export function isSoundEnabled() {
  return enabled;
}

export function setVolume(v: number) {
  volume = Math.max(0, Math.min(1, v));
  if (masterGain) masterGain.gain.value = volume;
}

export function play(event: SoundEvent, packOverride?: SoundPack) {
  if (!enabled && !packOverride) return;
  const p = packOverride ?? activePack;
  try {
    packs[p][event]();
  } catch {
    /* ignore */
  }
}

export function previewPack(pack: SoundPack, event: SoundEvent = "coin") {
  play(event, pack);
}
