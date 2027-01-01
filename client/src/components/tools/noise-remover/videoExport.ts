import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { encodeWavBlob } from './noiseEngine';

let ffmpegInstance: FFmpeg | null = null;
let ffmpegLoaded = false;

/**
 * Lazy-load single-threaded FFmpeg.wasm so it works across all browsers
 * without requiring Cross-Origin-Opener-Policy / COEP headers.
 */
async function getFFmpeg(onStatus?: (msg: string) => void): Promise<FFmpeg> {
  if (!ffmpegInstance) {
    ffmpegInstance = new FFmpeg();
  }
  if (!ffmpegLoaded) {
    onStatus?.('Loading client-side FFmpeg video muxer (~25 MB, cached)...');
    const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';
    await ffmpegInstance.load({
      coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
    });
    ffmpegLoaded = true;
  }
  return ffmpegInstance;
}

/**
 * Replace the audio track of an uploaded video with the cleaned AudioBuffer
 * using zero-loss video stream copy (-c:v copy).
 */
export async function exportCleanedVideoMp4(
  originalVideoFile: File,
  cleanedAudioBuffer: AudioBuffer,
  onProgress?: (pct: number) => void,
  onStatus?: (msg: string) => void
): Promise<Blob> {
  const ffmpeg = await getFFmpeg(onStatus);

  const progressHandler = ({ progress }: { progress: number }) => {
    if (progress >= 0 && progress <= 1) {
      onProgress?.(Math.round(progress * 100));
    }
  };
  ffmpeg.on('progress', progressHandler);

  try {
    onStatus?.('Encoding cleaned studio audio...');
    const wavBlob = encodeWavBlob(cleanedAudioBuffer);

    const extMatch = originalVideoFile.name.match(/\.([a-zA-Z0-9]+)$/);
    const inputExt = extMatch ? extMatch[1].toLowerCase() : 'mp4';
    const inputVideoName = `input_video.${inputExt}`;

    onStatus?.('Writing video & cleaned audio to memory...');
    await ffmpeg.writeFile(inputVideoName, await fetchFile(originalVideoFile));
    await ffmpeg.writeFile('clean_audio.wav', await fetchFile(wavBlob));

    onStatus?.('Muxing cleaned audio into video (zero video quality loss)...');
    onProgress?.(15);

    // Copy original video track untouched, encode cleaned audio to AAC 192k
    await ffmpeg.exec([
      '-i',
      inputVideoName,
      '-i',
      'clean_audio.wav',
      '-c:v',
      'copy',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
      '-shortest',
      '-movflags',
      '+faststart',
      'output_clean.mp4',
    ]);

    const data = await ffmpeg.readFile('output_clean.mp4');
    onProgress?.(100);

    // Cleanup virtual FS
    try {
      await ffmpeg.deleteFile(inputVideoName);
      await ffmpeg.deleteFile('clean_audio.wav');
      await ffmpeg.deleteFile('output_clean.mp4');
    } catch {}

    const uint8 = data instanceof Uint8Array ? new Uint8Array(data) : new Uint8Array();
    return new Blob([uint8], { type: 'video/mp4' });
  } finally {
    ffmpeg.off('progress', progressHandler);
  }
}

