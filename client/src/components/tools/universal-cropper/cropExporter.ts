import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import {
  CropRectPct,
  CropShape,
  ExportSettings,
  TransformSettings,
} from './types';

let ffmpegInstance: FFmpeg | null = null;
let ffmpegLoaded = false;

async function getFFmpeg(onStatus?: (msg: string) => void): Promise<FFmpeg> {
  if (!ffmpegInstance) {
    ffmpegInstance = new FFmpeg();
  }
  if (!ffmpegLoaded) {
    onStatus?.('Loading client-side FFmpeg crop engine (~25 MB, cached)...');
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
 * Draw a shape clipping path onto a 2D canvas context
 */
export function applyShapeClip(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  shape: CropShape,
  cornerRadiusPct: number
) {
  ctx.beginPath();
  if (shape === 'circle') {
    const r = Math.min(w, h) / 2;
    ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
  } else if (shape === 'ellipse') {
    ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  } else if (shape === 'rounded') {
    const rad = (Math.min(w, h) / 2) * (Math.max(0, Math.min(100, cornerRadiusPct)) / 100);
    ctx.roundRect(0, 0, w, h, rad);
  } else if (shape === 'squircle') {
    // Superellipse-inspired smooth squircle
    const k = 0.24;
    ctx.moveTo(w / 2, 0);
    ctx.bezierCurveTo(w * (1 - k), 0, w, h * k, w, h / 2);
    ctx.bezierCurveTo(w, h * (1 - k), w * (1 - k), h, w / 2, h);
    ctx.bezierCurveTo(w * k, h, 0, h * (1 - k), 0, h / 2);
    ctx.bezierCurveTo(0, h * k, w * k, 0, w / 2, 0);
  } else {
    ctx.rect(0, 0, w, h);
  }
  ctx.closePath();
  ctx.clip();
}

/**
 * Render an image (or single video/GIF frame) into a cropped Blob with full transform & shape mask support
 */
export async function exportCroppedImageBlob(
  source: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement,
  naturalW: number,
  naturalH: number,
  crop: CropRectPct,
  transform: TransformSettings,
  shape: CropShape,
  cornerRadiusPct: number,
  settings: ExportSettings
): Promise<Blob> {
  // 1. Compute transformed full-size canvas first
  const rad = (transform.rotation * Math.PI) / 180;
  const absCos = Math.abs(Math.cos(rad));
  const absSin = Math.abs(Math.sin(rad));
  const rotW = Math.round(naturalW * absCos + naturalH * absSin);
  const rotH = Math.round(naturalW * absSin + naturalH * absCos);

  const stageCanvas = document.createElement('canvas');
  stageCanvas.width = rotW;
  stageCanvas.height = rotH;
  const sCtx = stageCanvas.getContext('2d')!;

  if (settings.imageFormat === 'jpeg' || settings.backgroundColor !== 'transparent') {
    sCtx.fillStyle =
      settings.backgroundColor === 'transparent' ? '#080808' : settings.backgroundColor;
    sCtx.fillRect(0, 0, rotW, rotH);
  }

  sCtx.save();
  sCtx.translate(rotW / 2, rotH / 2);
  sCtx.rotate(rad);
  sCtx.scale(transform.flipH ? -1 : 1, transform.flipV ? -1 : 1);
  sCtx.drawImage(source, -naturalW / 2, -naturalH / 2, naturalW, naturalH);
  sCtx.restore();

  // 2. Crop rectangle in pixels
  const sx = Math.max(0, Math.round((crop.x / 100) * rotW));
  const sy = Math.max(0, Math.round((crop.y / 100) * rotH));
  const sw = Math.max(1, Math.min(rotW - sx, Math.round((crop.width / 100) * rotW)));
  const sh = Math.max(1, Math.min(rotH - sy, Math.round((crop.height / 100) * rotH)));

  const outW = Math.max(1, Math.round(sw * settings.scale));
  const outH = Math.max(1, Math.round(sh * settings.scale));

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const oCtx = outCanvas.getContext('2d')!;

  oCtx.imageSmoothingEnabled = true;
  oCtx.imageSmoothingQuality = 'high';

  const supportsAlpha = settings.imageFormat === 'png' || settings.imageFormat === 'webp';
  if (!supportsAlpha || settings.backgroundColor !== 'transparent') {
    oCtx.fillStyle =
      settings.backgroundColor === 'transparent' ? '#080808' : settings.backgroundColor;
    oCtx.fillRect(0, 0, outW, outH);
  }

  oCtx.save();
  applyShapeClip(oCtx, outW, outH, shape, cornerRadiusPct);
  oCtx.drawImage(stageCanvas, sx, sy, sw, sh, 0, 0, outW, outH);
  oCtx.restore();

  const mime =
    settings.imageFormat === 'jpeg'
      ? 'image/jpeg'
      : settings.imageFormat === 'webp'
      ? 'image/webp'
      : 'image/png';
  const quality = Math.max(0.1, Math.min(1, settings.quality / 100));

  return new Promise<Blob>((resolve, reject) => {
    outCanvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode cropped image'));
      },
      mime,
      mime === 'image/png' ? undefined : quality
    );
  });
}

/**
 * Make a number even (required by H.264/yuv420p encoders)
 */
function even(n: number): number {
  const r = Math.max(2, Math.round(n));
  return r % 2 === 0 ? r : r - 1;
}

/**
 * Export true cropped Animated GIF or Video (MP4/WebM) 100% client-side using FFmpeg.wasm
 */
export async function exportCroppedAnimatedFFmpeg(
  file: File,
  naturalW: number,
  naturalH: number,
  crop: CropRectPct,
  transform: TransformSettings,
  settings: ExportSettings,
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

  const extMatch = file.name.match(/\.([a-zA-Z0-9]+)$/);
  const inExt = extMatch ? extMatch[1].toLowerCase() : 'mp4';
  const inputName = `input_media.${inExt}`;
  const outFormat = settings.animatedFormat;
  const outputName = `cropped_output.${outFormat}`;

  try {
    onStatus?.('Loading media into local FFmpeg memory...');
    await ffmpeg.writeFile(inputName, await fetchFile(file));

    // Calculate crop coordinates
    const cw = even((crop.width / 100) * naturalW);
    const ch = even((crop.height / 100) * naturalH);
    const cx = Math.max(0, Math.min(naturalW - cw, Math.round((crop.x / 100) * naturalW)));
    const cy = Math.max(0, Math.min(naturalH - ch, Math.round((crop.y / 100) * naturalH)));

    const filters: string[] = [];

    // Flip
    if (transform.flipH) filters.push('hflip');
    if (transform.flipV) filters.push('vflip');

    // Exact 90° rotations
    const normRot = ((Math.round(transform.rotation) % 360) + 360) % 360;
    if (normRot === 90) filters.push('transpose=1');
    else if (normRot === 180) filters.push('transpose=2,transpose=2');
    else if (normRot === 270) filters.push('transpose=2');

    filters.push(`crop=${cw}:${ch}:${cx}:${cy}`);

    const args: string[] = [];
    if (settings.trimStart > 0) {
      args.push('-ss', settings.trimStart.toFixed(2));
    }
    args.push('-i', inputName);
    if (settings.trimEnd > settings.trimStart && settings.trimEnd > 0) {
      args.push('-t', (settings.trimEnd - settings.trimStart).toFixed(2));
    }

    onStatus?.(
      outFormat === 'gif'
        ? 'Rendering crisp animated GIF palette...'
        : `Cropping & encoding ${outFormat.toUpperCase()} locally...`
    );

    if (outFormat === 'gif') {
      const scaledW = Math.min(cw, Math.round(cw * settings.scale));
      const fps = Math.max(8, Math.min(20, settings.gifFps || 12));
      const vf = `${filters.join(',')},fps=${fps},scale=${scaledW}:-1:flags=lanczos,split[s0][s1];[s0]palettegen=stats_mode=diff[p];[s1][p]paletteuse=dither=bayer`;
      args.push('-vf', vf, '-loop', '0', outputName);
    } else if (outFormat === 'webm') {
      args.push(
        '-vf',
        filters.join(','),
        '-c:v',
        'libvpx',
        '-crf',
        '28',
        '-b:v',
        '1800k',
        '-c:a',
        'libvorbis',
        outputName
      );
    } else {
      // MP4 (H.264 + AAC)
      const crf = Math.max(16, Math.min(32, Math.round(34 - (settings.quality / 100) * 16)));
      args.push(
        '-vf',
        filters.join(','),
        '-c:v',
        'libx264',
        '-preset',
        'ultrafast',
        '-crf',
        String(crf),
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-b:a',
        '160k',
        '-movflags',
        '+faststart',
        outputName
      );
    }

    await ffmpeg.exec(args);

    const data = await ffmpeg.readFile(outputName);
    onProgress?.(100);

    const mime =
      outFormat === 'gif'
        ? 'image/gif'
        : outFormat === 'webm'
        ? 'video/webm'
        : 'video/mp4';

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

/**
 * Generate a vibrant demo image canvas (1280×800) so users can test Universal Cropper in 1 click
 */
export function generateSampleCropImageDataUrl(): string {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 800;
  const ctx = canvas.getContext('2d')!;

  // Rich sunset-to-cyber gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, 1280, 800);
  bg.addColorStop(0, '#09090f');
  bg.addColorStop(0.45, '#1e1b4b');
  bg.addColorStop(0.75, '#6d28d9');
  bg.addColorStop(1, '#f59e0b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 800);

  // Subtle grid
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1280; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 800);
    ctx.stroke();
  }
  for (let y = 0; y <= 800; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }

  // Focal glowing sun orb (great for circle/1:1 crop testing)
  const orb = ctx.createRadialGradient(640, 390, 20, 640, 390, 260);
  orb.addColorStop(0, '#fef08a');
  orb.addColorStop(0.4, '#f97316');
  orb.addColorStop(0.8, '#ec4899');
  orb.addColorStop(1, 'rgba(236,72,153,0)');
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(640, 390, 260, 0, Math.PI * 2);
  ctx.fill();

  // Sharp center badge
  ctx.fillStyle = '#09090f';
  ctx.beginPath();
  ctx.arc(640, 390, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 44px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EMITY', 640, 372);
  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 22px monospace';
  ctx.fillText('CROP STUDIO', 640, 418);

  // Corner markers
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = '600 18px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('1280 × 800 SAMPLE', 40, 48);
  ctx.textAlign = 'right';
  ctx.fillText('TRY 1:1 / CIRCLE / 16:9', 1240, 48);

  return canvas.toDataURL('image/png');
}
