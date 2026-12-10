// Small interface sounds, generated in the browser so no audio files are needed.
// Sound is a nice-to-have: any failure is ignored so it never breaks the action itself.

let audioContext: AudioContext | null = null;

const getAudioContext = (): AudioContext | null => {
  if (typeof window === "undefined") return null;

  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;

  audioContext ??= new AudioContextClass();
  if (audioContext.state === "suspended") void audioContext.resume();
  return audioContext;
};

interface ToneOptions {
  type: OscillatorType;
  fromHz: number;
  toHz: number;
  volume: number;
  durationS: number;
  delayS?: number;
}

// One tone with a quick fade in and out, so it sounds soft rather than like a beep
const playTone = (ctx: AudioContext, { type, fromHz, toHz, volume, durationS, delayS = 0 }: ToneOptions) => {
  const start = ctx.currentTime + delayS;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(fromHz, start);
  oscillator.frequency.exponentialRampToValueAtTime(toHz, start + durationS * 0.65);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationS);

  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + durationS + 0.02);
};

/** Short click when the theme changes: a falling tone for dark, a rising one for light. */
export function playThemeSwitchSound(toDark: boolean) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playTone(ctx, {
      type: "triangle",
      fromHz: toDark ? 560 : 760,
      toHz: toDark ? 360 : 1040,
      volume: 0.07,
      durationS: 0.12,
    });
  } catch {
    // ignore
  }
}

/** Light tick for switching tabs; slightly higher for the second tab. */
export function playTabSwitchSound(toSecondTab: boolean) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const pitch = toSecondTab ? 880 : 700;
    playTone(ctx, { type: "sine", fromHz: pitch, toHz: pitch * 1.06, volume: 0.06, durationS: 0.07 });
  } catch {
    // ignore
  }
}

/** Soft bubbly pop for opening the "book a call" calendar. */
export function playBookCallSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playTone(ctx, { type: "sine", fromHz: 420, toHz: 900, volume: 0.09, durationS: 0.14 });
  } catch {
    // ignore
  }
}

/** Quick upward whoosh for sending the contact form. */
export function playSendMessageSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playTone(ctx, { type: "triangle", fromHz: 280, toHz: 1300, volume: 0.06, durationS: 0.22 });
  } catch {
    // ignore
  }
}

/** Friendly two-note rising chime for the "Say hi!" button. */
export function playSayHiSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playTone(ctx, { type: "sine", fromHz: 660, toHz: 680, volume: 0.09, durationS: 0.16 });
    playTone(ctx, { type: "sine", fromHz: 990, toHz: 1010, volume: 0.08, durationS: 0.28, delayS: 0.1 });
  } catch {
    // ignore
  }
}
