/**
 * Lightweight synthesized audio cues for the playable demonstration games.
 * Uses Web Audio API on web/preview; safe no-op when audio context is unavailable.
 */

let sharedCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!sharedCtx) sharedCtx = new AudioCtor();
    if (sharedCtx.state === 'suspended') {
      sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

function playTone(freq: number, duration = 0.09, type: OscillatorType = 'sine', volume = 0.06, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + delay + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration + 0.02);
  } catch {
    // Audio feedback is non-critical
  }
}

export const soundFx = {
  tap: () => playTone(420, 0.05, 'triangle', 0.045),
  flip: () => playTone(520, 0.06, 'sine', 0.04),
  match: () => {
    playTone(523.25, 0.09, 'triangle', 0.06, 0);
    playTone(659.25, 0.12, 'triangle', 0.06, 0.07);
  },
  mismatch: () => playTone(220, 0.12, 'sine', 0.04),
  goSignal: () => playTone(740, 0.14, 'triangle', 0.065),
  falseStart: () => playTone(165, 0.18, 'sawtooth', 0.045),
  win: () => {
    playTone(523.25, 0.11, 'triangle', 0.06, 0);
    playTone(659.25, 0.11, 'triangle', 0.06, 0.09);
    playTone(783.99, 0.14, 'triangle', 0.06, 0.18);
    playTone(1046.5, 0.24, 'triangle', 0.065, 0.27);
  },
};
