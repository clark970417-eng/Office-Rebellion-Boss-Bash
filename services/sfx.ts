type SfxName = 'attack' | 'ultimate' | 'knockback' | 'dodge' | 'gameOver' | 'reset' | 'join';

type Tone = {
  freq: number;
  duration: number;
  type?: OscillatorType;
  gain?: number;
  offset?: number;
};

type SfxConfig = {
  tones: Tone[];
  minInterval: number;
};

const SFX_CONFIG: Record<SfxName, SfxConfig> = {
  attack: {
    minInterval: 80,
    tones: [
      { freq: 220, duration: 0.06, type: 'square', gain: 0.2 },
      { freq: 140, duration: 0.05, type: 'square', gain: 0.16, offset: 0.03 },
      { freq: 80, duration: 0.04, type: 'sawtooth', gain: 0.12, offset: 0.02 }
    ]
  },
  ultimate: {
    minInterval: 3000,
    tones: [
      { freq: 160, duration: 3.0, type: 'sawtooth', gain: 0.22 },
      { freq: 320, duration: 3.0, type: 'sawtooth', gain: 0.2, offset: 0.08 },
      { freq: 640, duration: 3.0, type: 'square', gain: 0.16, offset: 0.12 }
    ]
  },
  knockback: {
    minInterval: 250,
    tones: [
      { freq: 120, duration: 0.12, type: 'square', gain: 0.18 },
      { freq: 70, duration: 0.14, type: 'square', gain: 0.14, offset: 0.04 }
    ]
  },
  dodge: {
    minInterval: 250,
    tones: [
      { freq: 800, duration: 0.05, type: 'triangle', gain: 0.14 },
      { freq: 1200, duration: 0.07, type: 'triangle', gain: 0.12, offset: 0.03 }
    ]
  },
  gameOver: {
    minInterval: 800,
    tones: [
      { freq: 330, duration: 0.2, type: 'sawtooth', gain: 0.14 },
      { freq: 165, duration: 0.24, type: 'sawtooth', gain: 0.12, offset: 0.08 },
      { freq: 90, duration: 0.26, type: 'square', gain: 0.1, offset: 0.16 }
    ]
  },
  reset: {
    minInterval: 500,
    tones: [
      { freq: 240, duration: 0.08, type: 'sine', gain: 0.12 },
      { freq: 520, duration: 0.1, type: 'sine', gain: 0.12, offset: 0.05 },
      { freq: 720, duration: 0.12, type: 'sine', gain: 0.12, offset: 0.1 }
    ]
  },
  join: {
    minInterval: 500,
    tones: [
      { freq: 523.25, duration: 0.08, type: 'triangle', gain: 0.12 },
      { freq: 659.25, duration: 0.1, type: 'triangle', gain: 0.12, offset: 0.05 }
    ]
  }
};

let audioContext: AudioContext | null = null;
let masterGain: GainNode | null = null;
let isUnlocked = false;
const lastPlayed: Partial<Record<SfxName, number>> = {};

const ensureContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;
  if (audioContext) return audioContext;
  const AudioContextImpl = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioContextImpl) return null;
  audioContext = new AudioContextImpl();
  masterGain = audioContext.createGain();
  masterGain.gain.value = 1;
  masterGain.connect(audioContext.destination);
  return audioContext;
};

export const unlockAudio = () => {
  const ctx = ensureContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => undefined);
  }
  isUnlocked = true;
};

const playTone = (ctx: AudioContext, output: GainNode, tone: Tone) => {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + (tone.offset ?? 0);
  const duration = Math.max(0.02, tone.duration);
  const volume = tone.gain ?? 0.12;

  osc.type = tone.type ?? 'sine';
  osc.frequency.setValueAtTime(tone.freq, start);
  osc.connect(gain);
  gain.connect(output);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.start(start);
  osc.stop(start + duration + 0.02);
};

export const playSfx = (name: SfxName) => {
  const ctx = ensureContext();
  if (!ctx || !masterGain || !isUnlocked) return;
  const now = performance.now();
  const config = SFX_CONFIG[name];
  const lastTime = lastPlayed[name] ?? 0;
  if (now - lastTime < config.minInterval) return;
  lastPlayed[name] = now;
  config.tones.forEach((tone) => playTone(ctx, masterGain, tone));
};
