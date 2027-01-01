// Web Audio API synthesizer for tactile mechanical desk lamp switch click
// Zero external assets, works offline, 100% reliable across browsers

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Plays a realistic mechanical pull-chain switch click sound.
 * @param toState true when switching lamp ON, false when switching lamp OFF
 */
export function playLampClick(toState: boolean): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Primary mechanical snap (high-frequency transient impulse)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    const filter1 = ctx.createBiquadFilter();

    filter1.type = 'highpass';
    filter1.frequency.setValueAtTime(toState ? 1400 : 900, now);

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(toState ? 2600 : 1900, now);
    osc1.frequency.exponentialRampToValueAtTime(140, now + 0.04);

    gain1.gain.setValueAtTime(0.35, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc1.connect(filter1);
    filter1.connect(gain1);
    gain1.connect(ctx.destination);

    osc1.start(now);
    osc1.stop(now + 0.05);

    // Secondary metallic spring recoil click (25ms later)
    setTimeout(() => {
      try {
        if (!ctx || ctx.state === 'closed') return;
        const now2 = ctx.currentTime;
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();

        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(toState ? 1100 : 750, now2);
        osc2.frequency.exponentialRampToValueAtTime(90, now2 + 0.035);

        gain2.gain.setValueAtTime(0.2, now2);
        gain2.gain.exponentialRampToValueAtTime(0.001, now2 + 0.035);

        osc2.connect(gain2);
        gain2.connect(ctx.destination);

        osc2.start(now2);
        osc2.stop(now2 + 0.04);
      } catch {
        // Ignore audio errors
      }
    }, 28);
  } catch {
    // Gracefully ignore audio errors if blocked by browser policy
  }
}

