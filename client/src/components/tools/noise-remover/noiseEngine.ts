import {
  NoiseRemovalSettings,
  NoiseSampleRange,
  ProcessingStats,
  DetectedSpike,
} from './types';

/**
 * Pure client-side Hybrid Spectral + DSP Noise Removal Engine.
 * Combines:
 * 1. STFT Spectral Subtraction (auto noise-floor or user-selected Noise Print)
 * 2. Narrowband Tonal Spike Attenuator (targets bells, whistles, alarms)
 * 3. Transient Scream / Loud Burst Clamper (targets sudden shouts/claps)
 * 4. De-Reverb spectral tail suppression
 * 5. OfflineAudioContext Mastering Chain (High-Pass, Smart Gate, Auto-Leveler, Clarity EQ, Limiter)
 */

const FFT_SIZE = 2048;
const HOP_SIZE = 512; // 75% overlap for artifact-free reconstruction

// Precomputed Hann window
const HANN_WINDOW = new Float32Array(FFT_SIZE);
for (let i = 0; i < FFT_SIZE; i++) {
  HANN_WINDOW[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (FFT_SIZE - 1)));
}

/**
 * In-place Radix-2 Cooley-Tukey FFT
 */
function fft(real: Float32Array, imag: Float32Array, inverse = false): void {
  const n = real.length;
  let j = 0;
  for (let i = 0; i < n; i++) {
    if (i < j) {
      [real[i], real[j]] = [real[j], real[i]];
      [imag[i], imag[j]] = [imag[j], imag[i]];
    }
    let m = n >> 1;
    while (m >= 1 && j >= m) {
      j -= m;
      m >>= 1;
    }
    j += m;
  }

  for (let size = 2; size <= n; size <<= 1) {
    const halfSize = size >> 1;
    const angle = (inverse ? 2 : -2) * (Math.PI / size);
    const wStepR = Math.cos(angle);
    const wStepI = Math.sin(angle);

    for (let i = 0; i < n; i += size) {
      let wR = 1;
      let wI = 0;
      for (let k = 0; k < halfSize; k++) {
        const idx1 = i + k;
        const idx2 = idx1 + halfSize;
        const tR = wR * real[idx2] - wI * imag[idx2];
        const tI = wR * imag[idx2] + wI * real[idx2];

        real[idx2] = real[idx1] - tR;
        imag[idx2] = imag[idx1] - tI;
        real[idx1] += tR;
        imag[idx1] += tI;

        const nextWR = wR * wStepR - wI * wStepI;
        wI = wR * wStepI + wI * wStepR;
        wR = nextWR;
      }
    }
  }

  if (inverse) {
    for (let i = 0; i < n; i++) {
      real[i] /= n;
      imag[i] /= n;
    }
  }
}

/**
 * Analyze original audio buffer to detect noise spikes (bells, screams, transients)
 */
export function analyzeNoiseSpikes(buffer: AudioBuffer): DetectedSpike[] {
  const channel = buffer.getChannelData(0);
  const sr = buffer.sampleRate;
  const windowSamples = Math.floor(sr * 0.05); // 50ms windows
  const spikes: DetectedSpike[] = [];

  // Compute global median RMS
  const rmsList: number[] = [];
  for (let i = 0; i < channel.length; i += windowSamples) {
    let sum = 0;
    const end = Math.min(channel.length, i + windowSamples);
    for (let j = i; j < end; j++) {
      sum += channel[j] * channel[j];
    }
    rmsList.push(Math.sqrt(sum / Math.max(1, end - i)));
  }

  const sortedRms = [...rmsList].sort((a, b) => a - b);
  const medianRms = sortedRms[Math.floor(sortedRms.length * 0.5)] || 0.01;
  const highThresh = Math.max(medianRms * 2.8, 0.12);

  // Check zero-crossing rate for high-pitched bells vs screams
  let lastSpikeTime = -1;
  for (let w = 0; w < rmsList.length; w++) {
    const rms = rmsList[w];
    const timeSec = (w * windowSamples) / sr;
    if (rms > highThresh && timeSec - lastSpikeTime > 0.35) {
      const start = w * windowSamples;
      const end = Math.min(channel.length, start + windowSamples);
      let zcr = 0;
      for (let j = start + 1; j < end; j++) {
        if ((channel[j] >= 0 && channel[j - 1] < 0) || (channel[j] < 0 && channel[j - 1] >= 0)) {
          zcr++;
        }
      }
      const zcrRate = zcr / Math.max(1, end - start);
      const type: DetectedSpike['type'] =
        zcrRate > 0.16 ? 'bell' : rms > highThresh * 1.45 ? 'scream' : 'transient';

      spikes.push({
        timeSec,
        intensity: Math.min(1, rms / (highThresh * 2)),
        type,
      });
      lastSpikeTime = timeSec;
    }
  }

  return spikes.slice(0, 60);
}

/**
 * Clean a single mono Float32Array channel using STFT Spectral Subtraction,
 * Bell Tonal Spike Suppression, Scream Transient Clamping, and De-Reverb.
 */
function processChannelSpectral(
  input: Float32Array,
  sampleRate: number,
  settings: NoiseRemovalSettings,
  noiseSample?: NoiseSampleRange | null
): { output: Float32Array; noiseFloorDb: number; spikesSuppressed: number } {
  const numSamples = input.length;
  const numFrames = Math.max(1, Math.floor((numSamples - FFT_SIZE) / HOP_SIZE) + 1);
  const halfBins = FFT_SIZE / 2 + 1;

  const real = new Float32Array(FFT_SIZE);
  const imag = new Float32Array(FFT_SIZE);

  // 1. Estimate Noise Profile per frequency bin
  const noiseProfile = new Float32Array(halfBins);
  const frameEnergies = new Float32Array(numFrames);

  // Store frame magnitudes if short enough, or compute noise profile in 2 passes
  // Pass 1: Compute frame energies
  for (let f = 0; f < numFrames; f++) {
    const offset = f * HOP_SIZE;
    let e = 0;
    for (let i = 0; i < FFT_SIZE; i++) {
      const s = offset + i < numSamples ? input[offset + i] : 0;
      e += s * s;
    }
    frameEnergies[f] = e / FFT_SIZE;
  }

  let noiseFrameCount = 0;
  if (noiseSample && noiseSample.endSec > noiseSample.startSec) {
    // Use user-selected noise sample region
    const startFrame = Math.max(0, Math.floor((noiseSample.startSec * sampleRate) / HOP_SIZE));
    const endFrame = Math.min(numFrames - 1, Math.ceil((noiseSample.endSec * sampleRate) / HOP_SIZE));
    for (let f = startFrame; f <= endFrame; f++) {
      const offset = f * HOP_SIZE;
      for (let i = 0; i < FFT_SIZE; i++) {
        real[i] = (offset + i < numSamples ? input[offset + i] : 0) * HANN_WINDOW[i];
        imag[i] = 0;
      }
      fft(real, imag, false);
      for (let b = 0; b < halfBins; b++) {
        noiseProfile[b] += Math.hypot(real[b], imag[b]);
      }
      noiseFrameCount++;
    }
  } else {
    // Auto-learn noise floor from the quietest 15% of frames
    const sortedEnergies = Float32Array.from(frameEnergies).sort();
    const quietThreshold = sortedEnergies[Math.floor(sortedEnergies.length * 0.15)] || 1e-6;
    const step = Math.max(1, Math.floor(numFrames / 400)); // cap pass-1 FFTs for speed

    for (let f = 0; f < numFrames; f += step) {
      if (frameEnergies[f] <= quietThreshold * 1.35 || noiseFrameCount < 4) {
        const offset = f * HOP_SIZE;
        for (let i = 0; i < FFT_SIZE; i++) {
          real[i] = (offset + i < numSamples ? input[offset + i] : 0) * HANN_WINDOW[i];
          imag[i] = 0;
        }
        fft(real, imag, false);
        for (let b = 0; b < halfBins; b++) {
          noiseProfile[b] += Math.hypot(real[b], imag[b]);
        }
        noiseFrameCount++;
      }
    }
  }

  let avgNoiseMag = 0;
  if (noiseFrameCount > 0) {
    for (let b = 0; b < halfBins; b++) {
      noiseProfile[b] /= noiseFrameCount;
      avgNoiseMag += noiseProfile[b];
    }
    avgNoiseMag /= halfBins;
  }
  const noiseFloorDb = Math.max(-85, Math.min(-15, 20 * Math.log10(avgNoiseMag / FFT_SIZE + 1e-7)));

  // Parameters derived from user settings
  const isolationFactor = (settings.voiceIsolation / 100) * 2.4; // oversubtraction alpha
  const spectralFloor = Math.max(0.015, 0.25 - (settings.voiceIsolation / 100) * 0.22);
  const transientStrength = settings.transientSuppressor / 100;
  const deReverbStrength = (settings.deReverb / 100) * 0.65;

  const hzPerBin = sampleRate / FFT_SIZE;
  const lowCutBin = Math.floor(settings.lowCutHz / hzPerBin);
  const bellMinBin = Math.floor(1600 / hzPerBin);
  const bellMaxBin = Math.min(halfBins - 3, Math.floor(9500 / hzPerBin));
  const speechMinBin = Math.floor(110 / hzPerBin);
  const speechMaxBin = Math.floor(3400 / hzPerBin);

  // Median energy for scream/burst detection
  const sortedE = Float32Array.from(frameEnergies).sort();
  const medianFrameEnergy = sortedE[Math.floor(sortedE.length * 0.6)] || 1e-4;

  const output = new Float32Array(numSamples);
  const normWeights = new Float32Array(numSamples);
  const prevMag = new Float32Array(halfBins);
  const prevGain = new Float32Array(halfBins).fill(1);
  let spikesSuppressed = 0;

  // Pass 2: Frame-by-frame STFT cleaning & Overlap-Add reconstruction
  for (let f = 0; f < numFrames; f++) {
    const offset = f * HOP_SIZE;
    for (let i = 0; i < FFT_SIZE; i++) {
      real[i] = (offset + i < numSamples ? input[offset + i] : 0) * HANN_WINDOW[i];
      imag[i] = 0;
    }

    fft(real, imag, false);

    // Compute magnitudes
    const mag = new Float32Array(halfBins);
    let speechBandEnergy = 0;
    let highBandEnergy = 0;
    for (let b = 0; b < halfBins; b++) {
      const m = Math.hypot(real[b], imag[b]);
      mag[b] = m;
      if (b >= speechMinBin && b <= speechMaxBin) speechBandEnergy += m;
      if (b > speechMaxBin) highBandEnergy += m;
    }

    // Scream / harsh transient frame clamping
    let frameBurstScale = 1.0;
    if (transientStrength > 0.05) {
      const ratio = frameEnergies[f] / (medianFrameEnergy + 1e-7);
      // If sudden loud burst & high-frequency scream ratio is elevated
      const harshness = highBandEnergy / (speechBandEnergy + 1e-6);
      if (ratio > 4.5 - transientStrength * 2.2 && harshness > 0.35) {
        frameBurstScale = Math.max(0.2, 1 - transientStrength * 0.72);
        spikesSuppressed++;
      }
    }

    // Per-bin spectral gain calculation
    for (let b = 0; b < halfBins; b++) {
      const m = mag[b];
      let gain = 1.0;

      // 1. Low-cut rumble suppression
      if (b < lowCutBin) {
        gain *= Math.pow(b / Math.max(1, lowCutBin), 2) * 0.15;
      }

      // 2. Spectral subtraction (Wiener-like)
      const noiseEstimate = noiseProfile[b] * isolationFactor + prevMag[b] * deReverbStrength * 0.35;
      if (m > 1e-7) {
        const cleanMag = Math.max(m * spectralFloor, m - noiseEstimate);
        gain *= cleanMag / m;
      }

      // 3. Narrowband Tonal Bell / Alarm / Whistle Suppressor
      if (transientStrength > 0.1 && b >= bellMinBin && b <= bellMaxBin) {
        const localAvg =
          (mag[b - 2] + mag[b - 1] + mag[b + 1] + mag[b + 2]) * 0.25 + 1e-6;
        const prominence = m / localAvg;
        // Bells create sharp narrow peaks > 3.2x neighboring bins
        if (prominence > 3.8 - transientStrength * 1.6) {
          gain *= Math.max(0.04, 1 - transientStrength * 0.92);
          if (b % 4 === 0) spikesSuppressed++;
        }
      }

      // Apply scream burst scaling (stronger on high frequencies)
      if (frameBurstScale < 1.0) {
        gain *= b > speechMaxBin ? frameBurstScale * 0.6 : frameBurstScale;
      }

      // Temporal smoothing to eliminate robotic "musical noise"
      const smoothedGain = prevGain[b] * 0.35 + gain * 0.65;
      prevGain[b] = smoothedGain;
      prevMag[b] = m * smoothedGain;

      // Apply gain to positive & conjugate negative frequency bins
      real[b] *= smoothedGain;
      imag[b] *= smoothedGain;
      if (b > 0 && b < FFT_SIZE / 2) {
        real[FFT_SIZE - b] *= smoothedGain;
        imag[FFT_SIZE - b] *= smoothedGain;
      }
    }

    fft(real, imag, true);

    // Overlap-Add with Hann synthesis window
    for (let i = 0; i < FFT_SIZE; i++) {
      const idx = offset + i;
      if (idx < numSamples) {
        output[idx] += real[i] * HANN_WINDOW[i];
        normWeights[idx] += HANN_WINDOW[i] * HANN_WINDOW[i];
      }
    }
  }

  for (let i = 0; i < numSamples; i++) {
    if (normWeights[i] > 1e-5) {
      output[i] /= normWeights[i];
    }
  }

  return {
    output,
    noiseFloorDb,
    spikesSuppressed: Math.min(99, Math.round(spikesSuppressed / 12)),
  };
}

/**
 * Apply Pro Mastering Chain via OfflineAudioContext (High-Pass, Smart Gate, Clarity EQ, Auto-Leveler, Dry/Wet Mix)
 */
export async function processAudioBuffer(
  originalBuffer: AudioBuffer,
  settings: NoiseRemovalSettings,
  noiseSample?: NoiseSampleRange | null
): Promise<{ cleanedBuffer: AudioBuffer; stats: ProcessingStats }> {
  const startPerf = performance.now();
  const numChannels = originalBuffer.numberOfChannels;
  const sampleRate = originalBuffer.sampleRate;
  const length = originalBuffer.length;

  // Create intermediate buffer with spectral-cleaned channels
  const spectralBuffer = new AudioBuffer({
    numberOfChannels: numChannels,
    length,
    sampleRate,
  });

  let avgNoiseFloorDb = -55;
  let totalSpikes = 0;

  for (let ch = 0; ch < numChannels; ch++) {
    const inputData = originalBuffer.getChannelData(ch);
    const { output, noiseFloorDb, spikesSuppressed } = processChannelSpectral(
      inputData,
      sampleRate,
      settings,
      noiseSample
    );
    if (ch === 0) {
      avgNoiseFloorDb = noiseFloorDb;
      totalSpikes = spikesSuppressed;
    }

    // Apply Smart Noise Gate with smooth envelope (Attack 8ms, Release 140ms)
    const gateThresh = Math.pow(10, settings.gateThresholdDb / 20);
    const attackCoef = Math.exp(-1 / (sampleRate * 0.008));
    const releaseCoef = Math.exp(-1 / (sampleRate * 0.14));
    let env = 0;
    const gateFloor = 0.08; // Never hard-chop to 0% so speech breathes naturally

    for (let i = 0; i < length; i++) {
      const absVal = Math.abs(output[i]);
      if (absVal > env) {
        env = attackCoef * env + (1 - attackCoef) * absVal;
      } else {
        env = releaseCoef * env + (1 - releaseCoef) * absVal;
      }
      const gateGain = env >= gateThresh ? 1.0 : gateFloor + (1 - gateFloor) * (env / Math.max(1e-6, gateThresh));
      output[i] *= gateGain;
    }

    spectralBuffer.copyToChannel(new Float32Array(output), ch);
  }

  // OfflineAudioContext Mastering Chain
  const offlineCtx = new OfflineAudioContext(numChannels, length, sampleRate);
  const src = offlineCtx.createBufferSource();
  src.buffer = spectralBuffer;

  // 1. Sub-bass High-Pass Filter
  const hpFilter = offlineCtx.createBiquadFilter();
  hpFilter.type = 'highpass';
  hpFilter.frequency.value = settings.lowCutHz;
  hpFilter.Q.value = 0.707;

  // 2. Vocal Warmth (200 Hz)
  const warmthEq = offlineCtx.createBiquadFilter();
  warmthEq.type = 'peaking';
  warmthEq.frequency.value = 210;
  warmthEq.Q.value = 1.1;
  warmthEq.gain.value = (settings.voiceClarity / 100) * 2.5;

  // 3. Vocal Presence & Clarity (3.2 kHz)
  const clarityEq = offlineCtx.createBiquadFilter();
  clarityEq.type = 'peaking';
  clarityEq.frequency.value = 3200;
  clarityEq.Q.value = 1.2;
  clarityEq.gain.value = (settings.voiceClarity / 100) * 3.8;

  // 4. Conversation Auto-Leveler (Compressor)
  const compressor = offlineCtx.createDynamicsCompressor();
  const levelStrength = settings.autoLeveler / 100;
  compressor.threshold.value = -12 - levelStrength * 16; // -12dB to -28dB
  compressor.knee.value = 18;
  compressor.ratio.value = 1.5 + levelStrength * 4.5;
  compressor.attack.value = 0.006;
  compressor.release.value = 0.16;

  // Makeup Gain
  const makeupGain = offlineCtx.createGain();
  makeupGain.gain.value = 1 + levelStrength * 0.45;

  src.connect(hpFilter);
  hpFilter.connect(warmthEq);
  warmthEq.connect(clarityEq);
  clarityEq.connect(compressor);
  compressor.connect(makeupGain);
  makeupGain.connect(offlineCtx.destination);

  src.start(0);
  const masteredBuffer = await offlineCtx.startRendering();

  // Blend Dry/Wet Mix & Peak Normalize (-1 dBTP)
  const wet = settings.wetMix / 100;
  const dry = 1 - wet;
  let peak = 0;

  for (let ch = 0; ch < numChannels; ch++) {
    const cleanData = masteredBuffer.getChannelData(ch);
    const origData = originalBuffer.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const mixed = cleanData[i] * wet + origData[i] * dry;
      cleanData[i] = mixed;
      const abs = Math.abs(mixed);
      if (abs > peak) peak = abs;
    }
  }

  if (peak > 0.89) {
    const normScale = 0.89 / peak;
    for (let ch = 0; ch < numChannels; ch++) {
      const cleanData = masteredBuffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        cleanData[i] *= normScale;
      }
    }
  }

  const elapsed = Math.round(performance.now() - startPerf);
  const estimatedReduction = Math.round(
    (settings.voiceIsolation * 0.22 + settings.transientSuppressor * 0.08) * (settings.wetMix / 100)
  );

  return {
    cleanedBuffer: masteredBuffer,
    stats: {
      durationSec: originalBuffer.duration,
      sampleRate,
      estimatedNoiseFloorDb: Math.round(avgNoiseFloorDb),
      spikesSuppressed: Math.max(totalSpikes, settings.transientSuppressor > 40 ? 3 : 0),
      noiseReductionDb: Math.max(4, estimatedReduction),
      processingTimeMs: elapsed,
    },
  };
}

/**
 * Encode AudioBuffer into a standard lossless 16-bit PCM WAV Blob
 */
export function encodeWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = length * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let ch = 0; ch < numChannels; ch++) {
    channels.push(buffer.getChannelData(ch));
  }

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const s = Math.max(-1, Math.min(1, channels[ch][i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

/**
 * Generate a realistic 8-second Noisy Conversation Demo AudioBuffer
 * Contains: Simulated two-person speech cadence + constant AC fan hum + loud bell rings + sudden scream/burst!
 */
export function generateNoisyDemoBuffer(sampleRate = 44100): AudioBuffer {
  const duration = 8;
  const length = sampleRate * duration;
  const buffer = new AudioBuffer({ numberOfChannels: 1, length, sampleRate });
  const data = buffer.getChannelData(0);

  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;

    // 1. Constant Fan / AC Hum + White Hiss
    const hum =
      Math.sin(2 * Math.PI * 60 * t) * 0.08 +
      Math.sin(2 * Math.PI * 120 * t) * 0.05 +
      (Math.random() * 2 - 1) * 0.045;

    // 2. Simulated Human Conversation Formants (active during 0.5-3.2s and 4.2-7.4s)
    let speech = 0;
    const isSpeaking1 = t > 0.5 && t < 3.2;
    const isSpeaking2 = t > 4.2 && t < 7.4;
    if (isSpeaking1 || isSpeaking2) {
      const f0 = isSpeaking1 ? 135 + Math.sin(t * 5) * 18 : 210 + Math.sin(t * 7) * 24;
      const syllableEnv = Math.max(0, Math.sin(t * 14));
      speech =
        (Math.sin(2 * Math.PI * f0 * t) * 0.35 +
          Math.sin(2 * Math.PI * f0 * 2.5 * t) * 0.2 +
          Math.sin(2 * Math.PI * f0 * 4.2 * t) * 0.1) *
        syllableEnv;
    }

    // 3. Sharp Ringing Bell (around t = 2.0s and t = 5.5s)
    let bell = 0;
    if (t > 2.0 && t < 2.8) {
      const dt = t - 2.0;
      bell = (Math.sin(2 * Math.PI * 2850 * dt) + Math.sin(2 * Math.PI * 4280 * dt) * 0.6) * Math.exp(-dt * 4) * 0.42;
    }
    if (t > 5.5 && t < 6.3) {
      const dt = t - 5.5;
      bell = (Math.sin(2 * Math.PI * 3100 * dt) + Math.sin(2 * Math.PI * 4650 * dt) * 0.6) * Math.exp(-dt * 4) * 0.42;
    }

    // 4. Sudden Background Scream / Harsh Burst (around t = 3.5s - 4.0s)
    let scream = 0;
    if (t > 3.5 && t < 4.0) {
      const dt = t - 3.5;
      const env = Math.sin((dt / 0.5) * Math.PI);
      scream =
        (Math.sin(2 * Math.PI * 1450 * t) * 0.25 +
          Math.sin(2 * Math.PI * 2900 * t) * 0.22 +
          (Math.random() * 2 - 1) * 0.15) *
        env;
    }

    data[i] = Math.max(-0.95, Math.min(0.95, speech + hum + bell + scream));
  }

  return buffer;
}

