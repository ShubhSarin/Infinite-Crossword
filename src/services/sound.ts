let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function playTone(freq: number, duration: number, type: OscillatorType, gainPeak: number, delay = 0) {
  const audio = getCtx();
  if (!audio) return;
  const now = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playKeyClick(enabled: boolean): void {
  if (!enabled) return;
  playTone(520, 0.045, 'triangle', 0.045);
}

export function playWordSolveChime(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.16, 'sine', 0.08, 0);
  playTone(659.25, 0.22, 'sine', 0.08, 0.08);
}

export function playStarExpandArpeggio(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.16, 'sine', 0.09, 0);
  playTone(659.25, 0.16, 'sine', 0.09, 0.07);
  playTone(783.99, 0.2, 'sine', 0.09, 0.14);
  playTone(1046.5, 0.3, 'sine', 0.1, 0.21);
}
