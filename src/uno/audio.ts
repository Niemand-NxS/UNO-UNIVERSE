// Lightweight procedural Web Audio synthesizer for UNO UNIVERSE
let ctx: AudioContext | null = null;
let masterVolume = 0.7;
let sfxVolume = 0.8;
let sfxEnabled = true;

function getCtx(): AudioContext | null {
  if (!sfxEnabled) return null;
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function updateAudioSettings(master: number, sfx: number, enabled: boolean) {
  masterVolume = Math.max(0, Math.min(1, master));
  sfxVolume = Math.max(0, Math.min(1, sfx));
  sfxEnabled = enabled;
}

function gainLevel(base = 0.2): number {
  return base * masterVolume * sfxVolume;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.15,
  delay = 0,
  endFreq?: number
) {
  const audio = getCtx();
  if (!audio) return;
  const now = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainLevel(volume)), now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const sound = {
  click() {
    playTone(580, 0.06, 'triangle', 0.08, 0, 420);
  },
  cardPlay() {
    playTone(300, 0.08, 'triangle', 0.16, 0, 140);
    playTone(620, 0.05, 'sine', 0.09, 0.01, 480);
  },
  cardDraw() {
    playTone(220, 0.09, 'sine', 0.1, 0, 380);
  },
  skip() {
    playTone(440, 0.12, 'square', 0.08, 0, 220);
    playTone(220, 0.16, 'square', 0.07, 0.08, 150);
  },
  reverse() {
    playTone(320, 0.18, 'triangle', 0.13, 0, 660);
    playTone(660, 0.18, 'triangle', 0.11, 0.1, 320);
  },
  colorChange() {
    playTone(440, 0.12, 'sine', 0.11, 0);
    playTone(554, 0.12, 'sine', 0.11, 0.05);
    playTone(659, 0.18, 'sine', 0.13, 0.1);
  },
  flip() {
    playTone(260, 0.22, 'sawtooth', 0.09, 0, 780);
    playTone(780, 0.26, 'triangle', 0.1, 0.12, 340);
  },
  penalty(amount = 2) {
    const intensity = Math.min(1, amount / 10);
    playTone(160 - intensity * 40, 0.28, 'sawtooth', 0.12 + intensity * 0.08, 0, 60);
    playTone(240, 0.18, 'square', 0.08, 0.06, 90);
    if (amount >= 6) {
      playTone(110, 0.4, 'sawtooth', 0.14, 0.12, 42);
    }
  },
  uno() {
    playTone(523.25, 0.14, 'triangle', 0.16, 0);
    playTone(659.25, 0.14, 'triangle', 0.16, 0.08);
    playTone(783.99, 0.28, 'triangle', 0.18, 0.16);
    playTone(1046.5, 0.35, 'sine', 0.16, 0.24);
  },
  chaos() {
    playTone(300, 0.14, 'sawtooth', 0.1, 0, 720);
    playTone(620, 0.14, 'sawtooth', 0.1, 0.1, 220);
    playTone(480, 0.25, 'triangle', 0.12, 0.2, 920);
  },
  eliminate() {
    playTone(180, 0.5, 'sawtooth', 0.14, 0, 55);
    playTone(140, 0.55, 'triangle', 0.12, 0.08, 45);
  },
  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => playTone(n, 0.28 + (i === 3 ? 0.3 : 0), 'triangle', 0.16, i * 0.11));
  },
  defeat() {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((n, i) => playTone(n, 0.28, 'sine', 0.13, i * 0.13));
  },
  timerTick() {
    playTone(880, 0.04, 'square', 0.04, 0, 720);
  },
  challengeComplete() {
    playTone(587.33, 0.12, 'sine', 0.14, 0);
    playTone(880, 0.22, 'sine', 0.16, 0.09);
  },
};
