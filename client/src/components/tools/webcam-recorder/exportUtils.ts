import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';

let ffmpegInstance: FFmpeg | null = null;
let ffmpegLoaded = false;

async function getFFmpeg(onStatus?: (msg: string) => void): Promise<FFmpeg> {
  if (!ffmpegInstance) {
    ffmpegInstance = new FFmpeg();
  }
  if (!ffmpegLoaded) {
    onStatus?.('Loading local FFmpeg converter (~25 MB, cached)...');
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
 * Convert recorded WebM blob to MP4, MP3 (320k audio-only), or WAV (lossless audio-only)
 */
export async function exportRecordedMedia(
  recordedBlob: Blob,
  format: 'mp4' | 'mp3' | 'wav',
  onProgress?: (pct: number) => void,
  onStatus?: (msg: string) => void
): Promise<Blob> {
  const ffmpeg = await getFFmpeg(onStatus);

  const progressHandler = ({ progress }: { progress: number }) => {
    if (progress >= 0 && progress <= 1) {
      onProgress?.(Math.min(99, Math.round(progress * 100)));
    }
  };
  ffmpeg.on('progress', progressHandler);

  const inputName = 'recorded_input.webm';
  const outputName = `emitycam_out.${format}`;

  try {
    onStatus?.('Preparing recorded clip...');
    await ffmpeg.writeFile(inputName, await fetchFile(recordedBlob));

    if (format === 'mp3') {
      onStatus?.('Extracting studio MP3 (320 kbps)...');
      await ffmpeg.exec(['-i', inputName, '-vn', '-c:a', 'libmp3lame', '-b:a', '320k', outputName]);
    } else if (format === 'wav') {
      onStatus?.('Extracting lossless WAV audio...');
      await ffmpeg.exec(['-i', inputName, '-vn', '-c:a', 'pcm_s16le', outputName]);
    } else {
      onStatus?.('Converting to universal MP4...');
      await ffmpeg.exec([
        '-i', inputName,
        '-c:v', 'libx264',
        '-preset', 'ultrafast',
        '-crf', '22',
        '-pix_fmt', 'yuv420p',
        '-c:a', 'aac',
        '-b:a', '192k',
        '-movflags', '+faststart',
        outputName,
      ]);
    }

    const data = await ffmpeg.readFile(outputName);
    onProgress?.(100);
    const mime =
      format === 'mp3' ? 'audio/mpeg' : format === 'wav' ? 'audio/wav' : 'video/mp4';
    const uint8 = data instanceof Uint8Array ? new Uint8Array(data) : new Uint8Array();
    return new Blob([uint8], { type: mime });
  } finally {
    try {
      await ffmpeg.deleteFile(inputName);
      await ffmpeg.deleteFile(outputName);
    } catch {}
    ffmpeg.off('progress', progressHandler);
  }
}
