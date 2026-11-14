/**
 * Generates an in-memory 30-second rhythmic demo electronic track
 * using the browser's OfflineAudioContext. Zero external downloads needed!
 */
export async function generateDemoBeat(): Promise<{ audioUrl: string; duration: number }> {
  const sampleRate = 44100;
  const duration = 24; // 24 seconds loopable demo
  const offlineCtx = new OfflineAudioContext(2, sampleRate * duration, sampleRate);

  const bpm = 118;
  const beatDuration = 60 / bpm;
  const totalBeats = Math.floor(duration / beatDuration);

  // Reverb impulse
  const convolver = offlineCtx.createConvolver();
  convolver.buffer = createReverbBuffer(offlineCtx);

  const masterGain = offlineCtx.createGain();
  masterGain.gain.setValueAtTime(0.85, 0);
  masterGain.connect(offlineCtx.destination);

  // 1. Drum machine (808 Kick on beats 0, 1, 2, 3; Hi-hat on 8th notes)
  for (let i = 0; i < totalBeats; i++) {
    const time = i * beatDuration;

    // Kick on every beat
    createKick(offlineCtx, masterGain, time);

    // Snare / Clap on beat 2 and 4 (0-indexed: 1, 3)
    if (i % 2 === 1) {
      createSnare(offlineCtx, masterGain, time);
    }

    // Hi-hat on 8th notes
    createHiHat(offlineCtx, masterGain, time);
    createHiHat(offlineCtx, masterGain, time + beatDuration / 2);
  }

  // 2. Synth Arpeggios (Minor 9th chord progression: Dm9 -> Bbmaj7 -> Fmaj7 -> C)
  const chords = [
    [146.83, 174.61, 220.0, 261.63, 329.63], // Dm9
    [116.54, 146.83, 174.61, 220.0, 261.63], // Bbmaj7
    [174.61, 220.0, 261.63, 329.63, 392.0],  // Fmaj7
    [130.81, 164.81, 196.0, 246.94, 293.66], // C
  ];

  const noteStep = beatDuration / 2; // 8th note arps
  const totalNotes = Math.floor(duration / noteStep);

  for (let n = 0; n < totalNotes; n++) {
    const time = n * noteStep;
    const chordIndex = Math.floor(n / 8) % chords.length;
    const chord = chords[chordIndex];
    const freq = chord[n % chord.length];

    createSynthNote(offlineCtx, masterGain, freq, time, noteStep * 0.9);
  }

  // Render audio buffer
  const renderedBuffer = await offlineCtx.startRendering();

  // Convert rendered AudioBuffer to WAV Blob
  const wavBlob = audioBufferToWav(renderedBuffer);
  const audioUrl = URL.createObjectURL(wavBlob);

  return { audioUrl, duration };
}

function createKick(ctx: OfflineAudioContext, dest: GainNode, time: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(140, time);
  osc.frequency.exponentialRampToValueAtTime(38, time + 0.12);

  gain.gain.setValueAtTime(1.0, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);

  osc.connect(gain);
  gain.connect(dest);

  osc.start(time);
  osc.stop(time + 0.36);
}

function createSnare(ctx: OfflineAudioContext, dest: GainNode, time: number) {
  // Noise buffer for snare snap
  const bufferSize = ctx.sampleRate * 0.18;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1;
  }

  const whiteNoise = ctx.createBufferSource();
  whiteNoise.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(1000, time);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.4, time);
  gain.gain.exponentialRampToValueAtTime(0.01, time + 0.15);

  whiteNoise.connect(filter);
  filter.connect(gain);
  gain.connect(dest);

  whiteNoise.start(time);
  whiteNoise.stop(time + 0.16);
}

function createHiHat(ctx: OfflineAudioContext, dest: GainNode, time: number) {
  const bufferSize = ctx.sampleRate * 0.05;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(7000, time);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.18, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(dest);

  noise.start(time);
  noise.stop(time + 0.05);
}

function createSynthNote(
  ctx: OfflineAudioContext,
  dest: GainNode,
  freq: number,
  time: number,
  dur: number
) {
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(freq, time);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(400, time);
  filter.frequency.exponentialRampToValueAtTime(2600, time + dur * 0.3);
  filter.frequency.exponentialRampToValueAtTime(600, time + dur);

  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(0.18, time + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(dest);

  osc.start(time);
  osc.stop(time + dur);
}

function createReverbBuffer(ctx: OfflineAudioContext): AudioBuffer {
  const length = ctx.sampleRate * 1.5;
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const data = buffer.getChannelData(c);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.5);
    }
  }
  return buffer;
}

function audioBufferToWav(buffer: AudioBuffer): Blob {
  const numOfChan = buffer.numberOfChannels;
  const length = buffer.length * numOfChan * 2 + 44;
  const out = new DataView(new ArrayBuffer(length));
  const channels: Float32Array[] = [];
  let offset = 0;
  let pos = 0;

  function setUint16(data: number) {
    out.setUint16(pos, data, true);
    pos += 2;
  }
  function setUint32(data: number) {
    out.setUint32(pos, data, true);
    pos += 4;
  }

  // RIFF identifier
  setUint32(0x46464952); // "RIFF"
  setUint32(length - 8);
  setUint32(0x45564157); // "WAVE"

  // fmt chunk
  setUint32(0x20746d66); // "fmt "
  setUint32(16); // subchunk1size (16 for PCM)
  setUint16(1); // audio format (1 = PCM)
  setUint16(numOfChan);
  setUint32(buffer.sampleRate);
  setUint32(buffer.sampleRate * 2 * numOfChan); // byte rate
  setUint16(numOfChan * 2); // block align
  setUint16(16); // bits per sample

  // data chunk
  setUint32(0x61746164); // "data"
  setUint32(length - pos - 4);

  for (let i = 0; i < buffer.numberOfChannels; i++) {
    channels.push(buffer.getChannelData(i));
  }

  while (offset < buffer.length) {
    for (let i = 0; i < numOfChan; i++) {
      let sample = Math.max(-1, Math.min(1, channels[i][offset]));
      sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767) | 0;
      out.setInt16(pos, sample, true);
      pos += 2;
    }
    offset++;
  }

  return new Blob([out.buffer], { type: 'audio/wav' });
}

