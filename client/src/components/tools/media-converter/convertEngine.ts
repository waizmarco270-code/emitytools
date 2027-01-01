import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { BitrateEstimate, ConvertSettings, OutputFormat, isAudioFormat } from './types';

let ffmpegInstance: FFmpeg | null = null;
let ffmpegLoaded = false;

async function getFFmpeg(onStatus?: (msg: string) => void): Promise<FFmpeg> {
  if (!ffmpegInstance) {
    ffmpegInstance = new FFmpeg();
  }
  if (!ffmpegLoaded) {
    onStatus?.('Loading local FFmpeg engine (~25 MB, cached for offline use)...');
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
 * Smart bitrate calculator to hit a target file size (e.g., 20 MB Discord limit)
 * with maximum possible visual fidelity. Uses a 92% safety factor so output
 * reliably stays under the cap.
 */
export function calculateTargetBitrate(
  originalBytes: number,
  targetSizeMB: number,
  durationSec: number,
  requestedAudioKbps: number,
  muteAudio: boolean
): BitrateEstimate {
  const safeDuration = Math.max(1, durationSec);
  const targetBytes = targetSizeMB * 1024 * 1024;
  const alreadyFits = originalBytes > 0 && originalBytes <= targetBytes;

  // 92% safety headroom for container overhead (moov/headers/audio mux)
  const totalBitrateKbps = Math.floor((targetSizeMB * 8 * 1024 * 0.92) / safeDuration);

  // Reserve sensible audio bitrate without starving video
  let audioKbps = muteAudio ? 0 : Math.min(requestedAudioKbps, 128);
  if (!muteAudio && totalBitrateKbps < 500) {
    audioKbps = 64;
  } else if (!muteAudio && totalBitrateKbps < 900) {
    audioKbps = 96;
  }

  const videoBitrateKbps = Math.max(120, totalBitrateKbps - audioKbps);

  let qualityRating: BitrateEstimate['qualityRating'] = 'Balanced';
  let ratingColor = 'text-amber-300';
  if (videoBitrateKbps >= 3500) {
    qualityRating = 'Near Lossless';
    ratingColor = 'text-emerald-400';
  } else if (videoBitrateKbps >= 1600) {
    qualityRating = 'High Quality';
    ratingColor = 'text-sky-400';
  } else if (videoBitrateKbps < 650) {
    qualityRating = 'Aggressive';
    ratingColor = 'text-rose-400';
  }

  return {
    totalBitrateKbps,
    videoBitrateKbps,
    audioBitrateKbps: audioKbps,
    qualityRating,
    ratingColor,
    alreadyFits,
  };
}

function getMimeType(format: OutputFormat): string {
  switch (format) {
    case 'mp4': return 'video/mp4';
    case 'webm': return 'video/webm';
    case 'mov': return 'video/quicktime';
    case 'gif': return 'image/gif';
    case 'mp3': return 'audio/mpeg';
    case 'wav': return 'audio/wav';
    case 'm4a': return 'audio/mp4';
    case 'ogg': return 'audio/ogg';
  }
}

export async function runMediaConversion(
  file: File,
  durationSec: number,
  settings: ConvertSettings,
  onProgress?: (pct: number) => void,
  onStatus?: (msg: string) => void
): Promise<{ blob: Blob; format: OutputFormat; mime: string }> {
  const ffmpeg = await getFFmpeg(onStatus);

  const progressHandler = ({ progress }: { progress: number }) => {
    if (progress >= 0 && progress <= 1) {
      onProgress?.(Math.min(99, Math.round(progress * 100)));
    }
  };
  ffmpeg.on('progress', progressHandler);

  const extMatch = file.name.match(/\.([a-zA-Z0-9]+)$/);
  const inExt = extMatch ? extMatch[1].toLowerCase() : 'mp4';
  const inputName = `input_src.${inExt}`;
  const outFmt: OutputFormat =
    settings.mode === 'compress'
      ? settings.outputFormat === 'webm'
        ? 'webm'
        : 'mp4'
      : settings.mode === 'extract' && !isAudioFormat(settings.outputFormat)
      ? 'mp3'
      : settings.outputFormat;

  const outputName = `output_media.${outFmt}`;

  try {
    onStatus?.('Loading file into local browser memory...');
    await ffmpeg.writeFile(inputName, await fetchFile(file));

    const args: string[] = [];

    // Trim support
    const trimStart = Math.max(0, settings.trimStart || 0);
    const hasTrimEnd = settings.trimEnd > trimStart && settings.trimEnd > 0;
    const effectiveDuration = hasTrimEnd
      ? settings.trimEnd - trimStart
      : Math.max(1, durationSec - trimStart);

    if (trimStart > 0) {
      args.push('-ss', trimStart.toFixed(2));
    }
    args.push('-i', inputName);
    if (hasTrimEnd) {
      args.push('-t', effectiveDuration.toFixed(2));
    }

    // Audio-only conversion or extraction
    if (isAudioFormat(outFmt)) {
      args.push('-vn');
      if (settings.volumePercent !== 100) {
        args.push('-af', `volume=${(settings.volumePercent / 100).toFixed(2)}`);
      }
      onStatus?.(`Extracting & encoding crisp ${outFmt.toUpperCase()} audio...`);

      if (outFmt === 'mp3') {
        args.push('-c:a', 'libmp3lame', '-b:a', `${settings.audioBitrateKbps}k`, outputName);
      } else if (outFmt === 'wav') {
        args.push('-c:a', 'pcm_s16le', outputName);
      } else if (outFmt === 'm4a') {
        args.push('-c:a', 'aac', '-b:a', `${settings.audioBitrateKbps}k`, outputName);
      } else {
        args.push('-c:a', 'libvorbis', '-b:a', `${settings.audioBitrateKbps}k`, outputName);
      }
    } else if (outFmt === 'gif') {
      // High-quality 2-pass GIF palette
      const scaleW = settings.resolution === 'original' ? 480 : Math.min(720, Number(settings.resolution));
      const fps = Math.max(8, Math.min(20, settings.gifFps || 12));
      const vf = `fps=${fps},scale=${scaleW}:-1:flags=lanczos,split[s0][s1];[s0]palettegen=stats_mode=diff[p];[s1][p]paletteuse=dither=bayer`;
      onStatus?.('Generating crisp animated GIF palette...');
      args.push('-vf', vf, '-loop', '0', outputName);
    } else {
      // Video conversion or Smart Target-Size Compression
      const vfParts: string[] = [];
      if (settings.resolution !== 'original') {
        // Keep aspect ratio and ensure even height/width for yuv420p
        vfParts.push(`scale=-2:${settings.resolution}`);
      }
      if (settings.fps !== 'original') {
        vfParts.push(`fps=${settings.fps}`);
      }
      if (vfParts.length > 0) {
        args.push('-vf', vfParts.join(','));
      }

      if (settings.mode === 'compress') {
        const est = calculateTargetBitrate(
          file.size,
          settings.targetSizeMB,
          effectiveDuration,
          settings.audioBitrateKbps,
          settings.muteAudio
        );
        onStatus?.(
          `Smart-compressing to ~${settings.targetSizeMB} MB (${est.videoBitrateKbps} kbps)...`
        );

        if (outFmt === 'webm') {
          args.push(
            '-c:v', 'libvpx',
            '-b:v', `${est.videoBitrateKbps}k`,
            '-maxrate', `${Math.round(est.videoBitrateKbps * 1.1)}k`,
            '-bufsize', `${Math.round(est.videoBitrateKbps * 2)}k`
          );
        } else {
          args.push(
            '-c:v', 'libx264',
            '-preset', 'fast',
            '-b:v', `${est.videoBitrateKbps}k`,
            '-maxrate', `${Math.round(est.videoBitrateKbps * 1.15)}k`,
            '-bufsize', `${Math.round(est.videoBitrateKbps * 2)}k`,
            '-pix_fmt', 'yuv420p',
            '-movflags', '+faststart'
          );
        }

        if (settings.muteAudio) {
          args.push('-an');
        } else if (outFmt === 'webm') {
          args.push('-c:a', 'libvorbis', '-b:a', `${est.audioBitrateKbps}k`);
        } else {
          args.push('-c:a', 'aac', '-b:a', `${est.audioBitrateKbps}k`);
        }
        args.push(outputName);
      } else {
        // High-quality format conversion
        onStatus?.(`Converting to high-quality ${outFmt.toUpperCase()}...`);
        if (outFmt === 'webm') {
          args.push(
            '-c:v', 'libvpx',
            '-crf', String(Math.max(18, Math.min(36, settings.videoQualityCrf + 4))),
            '-b:v', '2500k'
          );
        } else {
          args.push(
            '-c:v', 'libx264',
            '-preset', 'fast',
            '-crf', String(settings.videoQualityCrf),
            '-pix_fmt', 'yuv420p',
            '-movflags', '+faststart'
          );
        }

        if (settings.muteAudio) {
          args.push('-an');
        } else {
          if (settings.volumePercent !== 100) {
            args.push('-af', `volume=${(settings.volumePercent / 100).toFixed(2)}`);
          }
          if (outFmt === 'webm') {
            args.push('-c:a', 'libvorbis', '-b:a', `${Math.min(192, settings.audioBitrateKbps)}k`);
          } else {
            args.push('-c:a', 'aac', '-b:a', `${Math.min(256, settings.audioBitrateKbps)}k`);
          }
        }
        args.push(outputName);
      }
    }

    await ffmpeg.exec(args);

    const data = await ffmpeg.readFile(outputName);
    onProgress?.(100);

    const uint8 = data instanceof Uint8Array ? new Uint8Array(data) : new Uint8Array();
    const mime = getMimeType(outFmt);
    return { blob: new Blob([uint8], { type: mime }), format: outFmt, mime };
  } finally {
    try {
      await ffmpeg.deleteFile(inputName);
      await ffmpeg.deleteFile(outputName);
    } catch {}
    ffmpeg.off('progress', progressHandler);
  }
}
