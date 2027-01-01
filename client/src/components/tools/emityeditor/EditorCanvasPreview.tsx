'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Columns,
  Download,
  Loader2,
  RotateCcw,
  Volume2,
  Sparkles,
  Camera,
  Shield,
} from 'lucide-react';
import {
  AspectRatio,
  COLOR_PRESETS,
  ColorGradeSettings,
  EditorSettings,
  VideoTemplate,
} from './types';

interface EditorCanvasPreviewProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  demoCanvasRef: React.RefObject<HTMLCanvasElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  template: VideoTemplate;
  settings: EditorSettings;
  colorGrade: ColorGradeSettings;
  duration: number;
  currentTime: number;
  isPlaying: boolean;
  showBeforeAfter: boolean;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onToggleBeforeAfter: () => void;
  onUpdateColor: (next: ColorGradeSettings) => void;
  onExportSuccess: (msg: string) => void;
}

function getDimensions(ratio: AspectRatio): { w: number; h: number } {
  switch (ratio) {
    case '16:9':
      return { w: 1280, h: 720 };
    case '1:1':
      return { w: 1080, h: 1080 };
    case '4:5':
      return { w: 864, h: 1080 };
    case '9:16':
    default:
      return { w: 720, h: 1280 };
  }
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 3
): number {
  const words = text.split(' ');
  let line = '';
  let currY = y;
  let linesDrawn = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currY);
      line = words[i];
      currY += lineHeight;
      linesDrawn++;
      if (linesDrawn >= maxLines - 1) break;
    } else {
      line = testLine;
    }
  }
  if (line && linesDrawn < maxLines) {
    ctx.fillText(line, x, currY);
    currY += lineHeight;
  }
  return currY;
}

export const EditorCanvasPreview: React.FC<EditorCanvasPreviewProps> = ({
  videoRef,
  demoCanvasRef,
  canvasRef,
  template,
  settings,
  colorGrade,
  duration,
  currentTime,
  isPlaying,
  showBeforeAfter,
  onTogglePlay,
  onSeek,
  onToggleBeforeAfter,
  onUpdateColor,
  onExportSuccess,
}) => {
  const [splitPct, setSplitPct] = useState(50);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);
  const [showSafeZones, setShowSafeZones] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const avatarImgRef = useRef<HTMLImageElement | null>(null);

  // Cache uploaded DP image element
  useEffect(() => {
    if (!settings.avatarDataUrl) {
      avatarImgRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      avatarImgRef.current = img;
    };
    img.src = settings.avatarDataUrl;
  }, [settings.avatarDataUrl]);

  // Sync video playback speed & volume
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.playbackRate = settings.speed;
    vid.volume = Math.min(1, settings.volumeBoost / 100);
  }, [settings.speed, settings.volumeBoost, videoRef]);

  // Enforce trim loop during playback
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || duration <= 0) return;
    const endLimit = Math.min(duration, settings.trimEnd || duration);
    if (currentTime >= endLimit && endLimit > settings.trimStart + 0.3) {
      onSeek(settings.trimStart);
    }
  }, [currentTime, duration, settings.trimStart, settings.trimEnd, videoRef, onSeek]);

  // 60 FPS Canvas Compositor Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const render = () => {
      const { w, h } = getDimensions(settings.aspectRatio);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const vid = videoRef.current;
      const demo = demoCanvasRef.current;
      const hasVideo = vid && vid.readyState >= 2 && vid.videoWidth > 0;
      const media: CanvasImageSource | null = hasVideo
        ? vid
        : demo && demo.width > 0
        ? demo
        : null;

      const mW =
        (media as HTMLVideoElement)?.videoWidth ||
        (media as HTMLCanvasElement)?.width ||
        1280;
      const mH =
        (media as HTMLVideoElement)?.videoHeight ||
        (media as HTMLCanvasElement)?.height ||
        720;

      const drawStyledMedia = (
        dx: number,
        dy: number,
        dw: number,
        dh: number,
        radius: number,
        applyGrade: boolean,
        cropRect?: { x: number; y: number; w: number; h: number }
      ) => {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(dx, dy, dw, dh, radius);
        ctx.clip();

        if (applyGrade) {
          const clarityBoost = 1 + (colorGrade.sharpness / 100) * 0.14;
          const b = colorGrade.brightness;
          const c = Math.round(colorGrade.contrast * clarityBoost);
          const s = colorGrade.saturation;
          ctx.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%)`;
        } else {
          ctx.filter = 'none';
        }

        if (media) {
          const sx = cropRect ? (cropRect.x / 100) * mW : 0;
          const sy = cropRect ? (cropRect.y / 100) * mH : 0;
          const sw = cropRect ? Math.max(20, (cropRect.w / 100) * mW) : mW;
          const sh = cropRect ? Math.max(20, (cropRect.h / 100) * mH) : mH;

          const baseZoom = (settings.videoZoom || 100) / 100;
          const pulse =
            applyGrade && settings.zoomPunch
              ? 1 + Math.abs(Math.sin(performance.now() * 0.0025)) * 0.06
              : 1;
          const zoomFactor = baseZoom * pulse;

          const srcAspect = sw / sh;
          const dstAspect = dw / dh;
          let drawW = dw * zoomFactor;
          let drawH = dh * zoomFactor;
          if (srcAspect > dstAspect) {
            drawW = drawH * srcAspect;
          } else {
            drawH = drawW / srcAspect;
          }

          ctx.save();
          if (settings.flipHorizontal) {
            ctx.translate(dx + dw / 2, dy + dh / 2);
            ctx.scale(-1, 1);
            ctx.drawImage(media, sx, sy, sw, sh, -drawW / 2, -drawH / 2, drawW, drawH);
          } else {
            const drawX = dx + (dw - drawW) / 2;
            const drawY = dy + (dh - drawH) / 2;
            ctx.drawImage(media, sx, sy, sw, sh, drawX, drawY, drawW, drawH);
          }
          ctx.restore();
        } else {
          ctx.fillStyle = '#0c0d12';
          ctx.fillRect(dx, dy, dw, dh);
        }

        ctx.filter = 'none';

        if (applyGrade && colorGrade.warmth !== 0) {
          const alpha = Math.min(0.28, (Math.abs(colorGrade.warmth) / 40) * 0.22);
          ctx.fillStyle =
            colorGrade.warmth > 0
              ? `rgba(255, 165, 60, ${alpha})`
              : `rgba(56, 189, 248, ${alpha})`;
          ctx.fillRect(dx, dy, dw, dh);
        }

        if (applyGrade && colorGrade.vignette > 0) {
          const vg = ctx.createRadialGradient(
            dx + dw / 2,
            dy + dh / 2,
            Math.min(dw, dh) * 0.28,
            dx + dw / 2,
            dy + dh / 2,
            Math.max(dw, dh) * 0.72
          );
          vg.addColorStop(0, 'rgba(0,0,0,0)');
          vg.addColorStop(1, `rgba(0,0,0,${(colorGrade.vignette / 100) * 0.85})`);
          ctx.fillStyle = vg;
          ctx.fillRect(dx, dy, dw, dh);
        }

        ctx.restore();
      };

      const drawAvatarCircle = (cx: number, cy: number, r: number) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.clip();
        if (avatarImgRef.current) {
          ctx.drawImage(avatarImgRef.current, cx - r, cy - r, r * 2, r * 2);
        } else {
          ctx.fillStyle = settings.accentColor || '#0ea5e9';
          ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
          ctx.fillStyle = '#ffffff';
          ctx.font = `bold ${Math.round(r * 0.9)}px Inter, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const initial = (settings.handle || 'E').replace('@', '').charAt(0).toUpperCase();
          ctx.fillText(initial, cx, cy + 1);
        }
        ctx.restore();
      };

      const drawEnhancedFrame = () => {
        const style = template.cardStyle;
        const autoLight = style === 'twitter-light' || style === 'linkedin-pro';
        const isLight =
          settings.cardTheme === 'light'
            ? true
            : settings.cardTheme === 'oled' ||
              settings.cardTheme === 'glass' ||
              settings.cardTheme === 'neon'
            ? false
            : autoLight;

        // 1. Background Theme
        if ((style === 'ambient-blur' || settings.cardTheme === 'glass') && media) {
          ctx.save();
          ctx.filter = 'blur(26px) brightness(55%) saturate(130%)';
          ctx.drawImage(media, -40, -40, w + 80, h + 80);
          ctx.restore();
          ctx.filter = 'none';
        } else if (settings.cardTheme === 'neon') {
          const ng = ctx.createLinearGradient(0, 0, w, h);
          ng.addColorStop(0, '#090514');
          ng.addColorStop(0.5, '#130b24');
          ng.addColorStop(1, '#07141e');
          ctx.fillStyle = ng;
          ctx.fillRect(0, 0, w, h);
        } else {
          ctx.fillStyle = isLight ? '#f4f5f7' : '#08090c';
          ctx.fillRect(0, 0, w, h);
        }

        const pad = Math.round(w * 0.06);
        const rad = settings.cornerRadius ?? 22;
        const accent = settings.accentColor || '#a3e635';

        // 2. Layout Templates
        if (style === 'split-cam') {
          const topH = Math.round(h * 0.34);
          drawStyledMedia(pad / 2, pad / 2, w - pad, topH - pad / 2, rad, true, settings.facecamCrop);
          ctx.strokeStyle = accent;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.roundRect(pad / 2, pad / 2, w - pad, topH - pad / 2, rad);
          ctx.stroke();

          const botY = topH + 14;
          drawStyledMedia(pad / 2, botY, w - pad, h - botY - pad / 2, rad, true, settings.gameplayCrop);
        } else if (
          style === 'twitter-light' ||
          style === 'twitter-dark' ||
          style === 'linkedin-pro'
        ) {
          const headerY = pad + 26;
          drawAvatarCircle(pad + 26, headerY + 12, 26);

          ctx.fillStyle = isLight ? '#0f172a' : '#ffffff';
          ctx.font = `bold ${Math.round(w * 0.036)}px Inter, sans-serif`;
          ctx.textAlign = 'left';
          ctx.fillText(settings.handle || '@EmityCreator', pad + 64, headerY + 8);

          if (settings.verified) {
            const nameW = ctx.measureText(settings.handle || '@EmityCreator').width;
            ctx.fillStyle = style === 'linkedin-pro' ? '#0a66c2' : '#1d9bf0';
            ctx.beginPath();
            ctx.arc(pad + 78 + nameW, headerY + 1, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 12px sans-serif';
            ctx.fillText('✓', pad + 74 + nameW, headerY + 5);
          }

          ctx.fillStyle = isLight ? '#64748b' : '#94a3b8';
          ctx.font = `${Math.round(w * 0.025)}px Inter, sans-serif`;
          ctx.fillText(settings.authorTitle || 'Creator', pad + 64, headerY + 34);

          ctx.fillStyle = isLight ? '#111827' : '#f8fafc';
          ctx.font = `700 ${Math.round(w * 0.038)}px Inter, sans-serif`;
          const afterTextY = wrapText(
            ctx,
            settings.hookText || '',
            pad,
            headerY + 84,
            w - pad * 2,
            Math.round(w * 0.05),
            3
          );

          const vidTop = Math.max(afterTextY + 16, Math.round(h * 0.27));
          const vidH = Math.min(h - vidTop - pad * 2.4, Math.round((w - pad * 2) * 0.7));
          drawStyledMedia(pad, vidTop, w - pad * 2, vidH, rad, true);

          if (settings.showEngagementBar) {
            const engY = vidTop + vidH + 34;
            ctx.fillStyle = isLight ? '#475569' : '#94a3b8';
            ctx.font = `600 ${Math.round(w * 0.026)}px Inter, sans-serif`;
            ctx.fillText(
              settings.engagementText || '♥ 14.2K     💬 842     ↻ 3.1K     🔖 Save',
              pad,
              engY
            );
          }
        } else if (style === 'cinematic') {
          const barH = Math.round(h * 0.13);
          drawStyledMedia(0, barH, w, h - barH * 2, 0, true);
          ctx.fillStyle = '#000000';
          ctx.fillRect(0, 0, w, barH);
          ctx.fillRect(0, h - barH, w, barH);
          if (settings.hookText) {
            ctx.fillStyle = 'rgba(255,255,255,0.85)';
            ctx.font = `600 ${Math.round(w * 0.024)}px Inter, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(settings.hookText.toUpperCase(), w / 2, barH * 0.6);
          }
        } else {
          const topPad = Math.round(h * 0.15);
          const vidH = Math.round(h * 0.65);
          drawStyledMedia(pad, topPad, w - pad * 2, vidH, rad, true);

          if (settings.badgeText) {
            ctx.font = `900 ${Math.round(w * 0.028)}px Inter, sans-serif`;
            const bw = ctx.measureText(settings.badgeText).width + 28;
            ctx.fillStyle = template.badgeColor || accent;
            ctx.beginPath();
            ctx.roundRect(pad, pad * 0.65, bw, 34, 8);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'left';
            ctx.fillText(settings.badgeText, pad + 14, pad * 0.65 + 23);
          }

          if (settings.hookText) {
            ctx.fillStyle = '#ffffff';
            ctx.font = `800 ${Math.round(w * 0.037)}px Inter, sans-serif`;
            ctx.textAlign = 'left';
            wrapText(
              ctx,
              settings.hookText,
              pad,
              pad * 0.65 + (settings.badgeText ? 68 : 26),
              w - pad * 2,
              Math.round(w * 0.047),
              2
            );
          }
        }

        // 3. Timed Subtitle Cues OR Kinetic Fallback
        let activeLine = '';
        if (settings.subtitleCues.length > 0) {
          const cue = settings.subtitleCues.find(
            (c) => currentTime >= c.startSec && currentTime <= c.endSec
          );
          activeLine = cue?.text || '';
        } else if (settings.subtitleText.trim()) {
          const words = settings.subtitleText.trim().split(/\s+/);
          const wordIdx = Math.floor((currentTime || 0) * 2.5) % words.length;
          activeLine =
            settings.subtitleStyle === 'mrbeast'
              ? words[wordIdx]
              : words.slice(Math.max(0, wordIdx - 1), wordIdx + 2).join(' ');
        }

        if (settings.subtitleStyle !== 'none' && activeLine) {
          const scale = (settings.subtitleScale || 100) / 100;
          const subY =
            settings.subtitlePosition === 'top'
              ? Math.round(h * 0.18)
              : settings.subtitlePosition === 'center'
              ? Math.round(h * 0.52)
              : h - Math.round(h * 0.1);
          ctx.textAlign = 'center';

          if (settings.subtitleStyle === 'hormozi') {
            ctx.font = `900 ${Math.round(w * 0.052 * scale)}px Inter, sans-serif`;
            const tw = ctx.measureText(activeLine.toUpperCase()).width + 34;
            ctx.fillStyle = 'rgba(0,0,0,0.86)';
            ctx.beginPath();
            ctx.roundRect(w / 2 - tw / 2, subY - 38 * scale, tw, 52 * scale, 12);
            ctx.fill();
            ctx.fillStyle = '#fbbf24';
            ctx.fillText(activeLine.toUpperCase(), w / 2, subY);
          } else if (settings.subtitleStyle === 'mrbeast') {
            ctx.font = `900 ${Math.round(w * 0.06 * scale)}px Inter, sans-serif`;
            const tw = ctx.measureText(activeLine.toUpperCase()).width + 38;
            ctx.fillStyle = accent;
            ctx.beginPath();
            ctx.roundRect(w / 2 - tw / 2, subY - 44 * scale, tw, 58 * scale, 14);
            ctx.fill();
            ctx.fillStyle = '#000000';
            ctx.fillText(activeLine.toUpperCase(), w / 2, subY);
          } else if (settings.subtitleStyle === 'cyberpunk') {
            ctx.font = `700 ${Math.round(w * 0.04 * scale)}px monospace`;
            const tw = ctx.measureText(activeLine).width + 30;
            ctx.fillStyle = 'rgba(0,0,0,0.9)';
            ctx.beginPath();
            ctx.roundRect(w / 2 - tw / 2, subY - 32 * scale, tw, 44 * scale, 8);
            ctx.fill();
            ctx.strokeStyle = '#22d3ee';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#67e8f9';
            ctx.fillText(activeLine, w / 2, subY);
          } else {
            ctx.font = `700 ${Math.round(w * 0.038 * scale)}px Inter, sans-serif`;
            const tw = ctx.measureText(activeLine).width + 28;
            ctx.fillStyle = 'rgba(0,0,0,0.75)';
            ctx.beginPath();
            ctx.roundRect(w / 2 - tw / 2, subY - 30 * scale, tw, 42 * scale, 10);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.fillText(activeLine, w / 2, subY);
          }
        }

        // 4. Optional Bottom Footer / Watermark Tag
        if (settings.footerTag?.trim()) {
          ctx.fillStyle = isLight ? 'rgba(15,23,42,0.55)' : 'rgba(255,255,255,0.55)';
          ctx.font = `600 ${Math.round(w * 0.022)}px Inter, sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText(settings.footerTag.trim(), w / 2, h - 18);
        }

        // 5. Retention Progress Bar
        if (settings.showProgressBar && duration > 0) {
          const pct = Math.max(0, Math.min(1, currentTime / duration));
          ctx.fillStyle = 'rgba(255,255,255,0.2)';
          ctx.fillRect(0, 0, w, 6);
          ctx.fillStyle = accent;
          ctx.fillRect(0, 0, w * pct, 6);
        }
      };

      if (showBeforeAfter) {
        const splitX = Math.round((splitPct / 100) * w);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, splitX, h);
        ctx.clip();
        ctx.fillStyle = '#050507';
        ctx.fillRect(0, 0, w, h);
        drawStyledMedia(0, 0, w, h, 0, false);
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(16, 16, 110, 30);
        ctx.fillStyle = '#f43f5e';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('ORIGINAL', 28, 36);
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.rect(splitX, 0, w - splitX, h);
        ctx.clip();
        drawEnhancedFrame();
        ctx.fillStyle = 'rgba(0,0,0,0.75)';
        ctx.fillRect(w - 134, 16, 118, 30);
        ctx.fillStyle = '#a3e635';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('ENHANCED', w - 28, 36);
        ctx.restore();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(splitX, 0);
        ctx.lineTo(splitX, h);
        ctx.stroke();
      } else {
        drawEnhancedFrame();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [
    canvasRef,
    videoRef,
    demoCanvasRef,
    template,
    settings,
    colorGrade,
    duration,
    currentTime,
    showBeforeAfter,
    splitPct,
  ]);

  const handleSplitPointerMove = (e: React.PointerEvent) => {
    if (!isDraggingSplit || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const pct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    setSplitPct(Math.round(pct));
  };

  const handleSaveSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `emityeditor_frame_${Math.floor(currentTime)}s.png`;
    a.click();
    onExportSuccess('Saved crisp PNG frame snapshot!');
  };

  const handleExportVideo = async () => {
    const canvas = canvasRef.current;
    const vid = videoRef.current;
    if (!canvas) return;

    setIsExporting(true);
    setExportProgress(5);

    try {
      const canvasStream = canvas.captureStream(30);
      if (vid && 'captureStream' in vid) {
        try {
          const vidStream = (vid as unknown as { captureStream: () => MediaStream }).captureStream();
          vidStream.getAudioTracks().forEach((t) => canvasStream.addTrack(t));
        } catch {}
      }

      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(canvasStream, { mimeType: mime });
      const chunks: Blob[] = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `emityeditor_${template.id}.webm`;
        a.click();
        URL.revokeObjectURL(url);
        setIsExporting(false);
        setExportProgress(0);
        onExportSuccess(`Exported HD video using "${template.name}" template!`);
      };

      const startSec = settings.trimStart || 0;
      const endSec = Math.min(duration || 10, settings.trimEnd || duration || 10);
      const exportLenMs = Math.max(
        2000,
        Math.min(30000, ((endSec - startSec) / settings.speed) * 1000)
      );

      onSeek(startSec);
      if (vid && vid.paused) {
        vid.play().catch(() => {});
      }

      recorder.start();
      const startTs = performance.now();
      const timer = setInterval(() => {
        const elapsed = performance.now() - startTs;
        const pct = Math.min(99, Math.round((elapsed / exportLenMs) * 100));
        setExportProgress(pct);
        if (elapsed >= exportLenMs) {
          clearInterval(timer);
          recorder.stop();
        }
      }, 150);
    } catch {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  return (
    <div className="flex flex-col gap-3.5 w-full">
      {/* Top Live Preview Toolbar */}
      <div className="p-2.5 sm:p-3 rounded-2xl bg-[#111214] border border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <Sparkles className="w-4 h-4 text-lime-400" />
          <span className="font-bold text-white">{template.name}</span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-text-secondary">
            {settings.aspectRatio}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setShowSafeZones((p) => !p)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border flex items-center gap-1 transition-all ${
              showSafeZones
                ? 'bg-sky-500/20 text-sky-300 border-sky-400/40'
                : 'bg-surface text-text-muted hover:text-white border-white/10'
            }`}
            title="Show Reels/Shorts/TikTok UI safe zones"
          >
            <Shield className="w-3 h-3" />
            <span>Safe Zones</span>
          </button>

          <button
            type="button"
            onClick={handleSaveSnapshot}
            className="px-2.5 py-1 rounded-lg bg-surface hover:bg-white/10 text-text-secondary hover:text-white border border-white/10 text-[11px] font-semibold flex items-center gap-1"
            title="Save current frame as PNG"
          >
            <Camera className="w-3 h-3" />
            <span>Snapshot</span>
          </button>

          <button
            type="button"
            onClick={onToggleBeforeAfter}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border flex items-center gap-1 transition-all ${
              showBeforeAfter
                ? 'bg-lime-400 text-black border-lime-300'
                : 'bg-surface text-text-secondary hover:text-white border-white/10'
            }`}
          >
            <Columns className="w-3 h-3" />
            <span>{showBeforeAfter ? 'Split ON' : 'Before / After'}</span>
          </button>
        </div>
      </div>

      {/* Live Canvas Stage */}
      <div
        ref={stageRef}
        onPointerMove={handleSplitPointerMove}
        onPointerUp={() => setIsDraggingSplit(false)}
        className="relative w-full max-h-[580px] rounded-3xl bg-black border border-white/10 overflow-hidden flex items-center justify-center shadow-2xl select-none"
      >
        <canvas ref={canvasRef} className="max-w-full max-h-[560px] object-contain" />

        {/* Safe Zones Overlay (Preview-only, not burned into export) */}
        {showSafeZones && (
          <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 border-2 border-dashed border-sky-400/40">
            <div className="text-[10px] font-mono text-sky-300 bg-black/60 px-2 py-0.5 rounded w-fit">
              TOP SAFE ZONE
            </div>
            <div className="self-end w-12 h-40 rounded-xl border border-dashed border-rose-400/50 bg-rose-500/10 flex items-center justify-center text-[9px] font-mono text-rose-300 text-center">
              UI ICONS
            </div>
            <div className="h-14 rounded-xl border border-dashed border-amber-400/50 bg-amber-500/10 flex items-center px-3 text-[10px] font-mono text-amber-300">
              CAPTION / DESCRIPTION SAFE AREA
            </div>
          </div>
        )}

        {showBeforeAfter && (
          <div
            onPointerDown={() => setIsDraggingSplit(true)}
            style={{ left: `${splitPct}%` }}
            className="absolute inset-y-0 -ml-3 w-6 cursor-ew-resize flex items-center justify-center z-20"
            title="Drag to compare Original vs Enhanced"
          >
            <div className="w-6 h-10 rounded-full bg-white text-black font-black text-[10px] flex items-center justify-center shadow-xl">
              ⇄
            </div>
          </div>
        )}
      </div>

      {/* Quick Live Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
        {Object.entries(COLOR_PRESETS).map(([key, p]) => {
          const active = colorGrade.preset === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onUpdateColor({ preset: key, ...p.settings })}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap border transition-all ${
                active
                  ? 'bg-lime-400 text-black border-lime-300 font-bold'
                  : 'bg-[#111214] text-text-muted hover:text-white border-white/10'
              }`}
            >
              {p.name}
            </button>
          );
        })}
      </div>

      {/* Playback Scrubber & Export Bar */}
      <div className="p-3.5 rounded-2xl bg-[#111214] border border-white/10 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onTogglePlay}
            className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center hover:bg-neutral-200 transition-colors flex-shrink-0"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-black" />
            ) : (
              <Play className="w-4 h-4 fill-black ml-0.5" />
            )}
          </button>

          <input
            type="range"
            min={0}
            max={Math.max(1, duration)}
            step={0.1}
            value={currentTime}
            onChange={(e) => onSeek(Number(e.target.value))}
            className="flex-1 h-1.5 bg-white/15 rounded-lg appearance-none cursor-pointer accent-lime-400"
          />

          <span className="text-xs font-mono text-text-secondary flex-shrink-0">
            {currentTime.toFixed(1)}s / {(duration || 0).toFixed(1)}s
          </span>

          <button
            type="button"
            onClick={() => onSeek(settings.trimStart)}
            className="p-1.5 rounded-lg bg-surface hover:bg-white/10 text-text-muted hover:text-white border border-white/10"
            title="Restart from trim start"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.06]">
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <Volume2 className="w-3.5 h-3.5 text-lime-400" />
            <span>
              Speed: {settings.speed}x • Zoom: {settings.videoZoom}%
            </span>
          </div>

          <button
            type="button"
            onClick={handleExportVideo}
            disabled={isExporting}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-lime-400 to-emerald-400 hover:from-lime-300 hover:to-emerald-300 text-black font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-lg disabled:opacity-50 transition-all"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Rendering HD ({exportProgress}%)...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Export HD Video (Free)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
