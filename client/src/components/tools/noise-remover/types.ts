export type NoisePresetId = 'conversation' | 'extreme' | 'fan-hum' | 'podcast' | 'custom';

export interface NoiseRemovalSettings {
  preset: NoisePresetId;
  /** 0 to 100: Spectral voice isolation & background subtraction strength */
  voiceIsolation: number;
  /** 0 to 100: Suppresses sudden piercing transients like bells, screams, horns */
  transientSuppressor: number;
  /** 0 to 100: Reduces hollow room echo / reverb tail */
  deReverb: number;
  /** 20 to 250 Hz: High-pass rumble & AC hum cutoff frequency */
  lowCutHz: number;
  /** -70 to -20 dB: Smart noise gate threshold for silences between words */
  gateThresholdDb: number;
  /** 0 to 100: Vocal presence & warmth enhancement */
  voiceClarity: number;
  /** 0 to 100: Balances loud and quiet speakers in a conversation */
  autoLeveler: number;
  /** 0 to 100: Wet (cleaned) vs Dry (original) blend; 92-100% sounds natural */
  wetMix: number;
}

export interface NoiseSampleRange {
  startSec: number;
  endSec: number;
}

export interface ProcessingStats {
  durationSec: number;
  sampleRate: number;
  estimatedNoiseFloorDb: number;
  spikesSuppressed: number;
  noiseReductionDb: number;
  processingTimeMs: number;
}

export interface DetectedSpike {
  timeSec: number;
  intensity: number; // 0 to 1
  type: 'bell' | 'scream' | 'transient';
}

export const NOISE_PRESETS: Record<
  Exclude<NoisePresetId, 'custom'>,
  {
    name: string;
    subtitle: string;
    badge: string;
    settings: Omit<NoiseRemovalSettings, 'preset'>;
  }
> = {
  conversation: {
    name: 'Conversation / Interview',
    subtitle: 'Balances two voices & removes street, room, and chatter noise',
    badge: 'Balanced',
    settings: {
      voiceIsolation: 78,
      transientSuppressor: 72,
      deReverb: 45,
      lowCutHz: 95,
      gateThresholdDb: -46,
      voiceClarity: 60,
      autoLeveler: 70,
      wetMix: 95,
    },
  },
  extreme: {
    name: 'Extreme (Bells & Screams)',
    subtitle: 'Maximum AI isolation + aggressive bell, siren & scream clamping',
    badge: 'Max Power',
    settings: {
      voiceIsolation: 94,
      transientSuppressor: 95,
      deReverb: 65,
      lowCutHz: 120,
      gateThresholdDb: -38,
      voiceClarity: 70,
      autoLeveler: 85,
      wetMix: 100,
    },
  },
  'fan-hum': {
    name: 'Fan / AC / Mic Hum',
    subtitle: 'Surgical low-cut & spectral subtraction for constant background hum',
    badge: 'Smooth',
    settings: {
      voiceIsolation: 72,
      transientSuppressor: 35,
      deReverb: 30,
      lowCutHz: 130,
      gateThresholdDb: -50,
      voiceClarity: 45,
      autoLeveler: 40,
      wetMix: 94,
    },
  },
  podcast: {
    name: 'Studio Broadcast',
    subtitle: 'Clean voice isolation with rich vocal warmth & -14 LUFS leveling',
    badge: 'Pro Voice',
    settings: {
      voiceIsolation: 70,
      transientSuppressor: 60,
      deReverb: 55,
      lowCutHz: 85,
      gateThresholdDb: -48,
      voiceClarity: 85,
      autoLeveler: 90,
      wetMix: 96,
    },
  },
};

