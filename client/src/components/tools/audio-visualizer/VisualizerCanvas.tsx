'use client';

import React, { useEffect, useRef } from 'react';
import { VisualizerConfig, TrackMeta, ThemeColors } from './types';
import { THEME_PRESETS, ASPECT_RATIOS } from './themePresets';

interface VisualizerCanvasProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  analyser: AnalyserNode | null;
  audioRef: React.RefObject<HTMLAudioElement>;
  config: VisualizerConfig;
  trackMeta: TrackMeta;
  coverImage: HTMLImageElement | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

export const VisualizerCanvas: React.FC<VisualizerCanvasProps> = ({
  canvasRef,
  analyser,
  audioRef,
  config,
  trackMeta,
  coverImage,
  isPlaying,
  currentTime,
  duration,
}) => {
  const rotationRef = useRef<number>(0);
  const peakCapsRef = useRef<number[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number>(0);

  // Initialize particles once
  useEffect(() => {
    const pts: Particle[] = [];
    for (let i = 0; i < 90; i++) {
      pts.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.0008,
        vy: (Math.random() - 0.5) * 0.0008 - 0.0003,
        size: 1 + Math.random() * 2.5,
        alpha: 0.15 + Math.random() * 0.45,
        color: '#FFFFFF',
      });
    }
    particlesRef.current = pts;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const ratioMeta = ASPECT_RATIOS.find((r) => r.id === config.aspectRatio) || ASPECT_RATIOS[0];
    const targetWidth = ratioMeta.width;
    const targetHeight = ratioMeta.height;

    // Ensure canvas internal resolution matches target output
    if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
      canvas.width = targetWidth;
      canvas.height = targetHeight;
    }

    const bufferLength = analyser ? analyser.frequencyBinCount : 256;
    const freqData = new Uint8Array(bufferLength);
    const timeData = new Uint8Array(bufferLength);

    const theme: ThemeColors =
      config.themePreset === 'custom'
        ? {
            primary: config.customPrimary,
            secondary: config.customSecondary,
            glow: config.customPrimary + '88',
            background: '#080808',
          }
        : THEME_PRESETS[config.themePreset];

    let idlePhase = 0;

    const render = () => {
      idlePhase += 0.03;

      if (analyser && isPlaying) {
        analyser.getByteFrequencyData(freqData);
        analyser.getByteTimeDomainData(timeData);
      } else {
        // Subtle simulated rhythmic breathing when idle/paused
        for (let i = 0; i < bufferLength; i++) {
          const wave = Math.sin(idlePhase + i * 0.12) * 18 + Math.cos(idlePhase * 0.8 + i * 0.05) * 12;
          freqData[i] = Math.max(10, Math.min(255, 30 + wave));
          timeData[i] = 128 + Math.sin(idlePhase + i * 0.1) * 15;
        }
      }

      // Compute bass energy for beat reactive pulsing
      let bassSum = 0;
      const bassBins = 8;
      for (let i = 0; i < bassBins; i++) {
        bassSum += freqData[i];
      }
      const bassAvg = bassSum / bassBins / 255; // 0..1
      const bassPulse = 1 + bassAvg * 0.12 * config.pulseIntensity;

      // Update rotation if playing
      if (isPlaying) {
        rotationRef.current += 0.015 * config.spinSpeed;
      }

      const W = canvas.width;
      const H = canvas.height;
      const minDim = Math.min(W, H);

      ctx.save();
      ctx.clearRect(0, 0, W, H);

      // ==========================================
      // 1. BACKGROUND RENDERING
      // ==========================================
      // Base luxury dark background
      ctx.fillStyle = theme.background;
      ctx.fillRect(0, 0, W, H);

      // Blurred cover art atmospheric glow
      if (coverImage) {
        ctx.save();
        ctx.globalAlpha = 0.22;
        ctx.filter = `blur(${Math.max(20, config.backgroundBlur * 4)}px)`;
        // Draw centered and cropped
        const coverAspect = coverImage.width / coverImage.height;
        const canvasAspect = W / H;
        let drawW = W;
        let drawH = H;
        if (canvasAspect > coverAspect) {
          drawH = W / coverAspect;
        } else {
          drawW = H * coverAspect;
        }
        ctx.drawImage(coverImage, (W - drawW) / 2, (H - drawH) / 2, drawW, drawH);
        ctx.restore();
      }

      // Vignette & dark radial shade
      const vignette = ctx.createRadialGradient(W / 2, H / 2, minDim * 0.2, W / 2, H / 2, minDim * 0.85);
      vignette.addColorStop(0, 'rgba(8, 8, 8, 0)');
      vignette.addColorStop(0.7, 'rgba(8, 8, 8, 0.6)');
      vignette.addColorStop(1, 'rgba(8, 8, 8, 0.95)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, W, H);

      // Ambient bass reactive center glow
      const centerGlow = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, minDim * 0.45 * bassPulse);
      centerGlow.addColorStop(0, theme.glow);
      centerGlow.addColorStop(0.5, 'rgba(0,0,0,0.05)');
      centerGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = centerGlow;
      ctx.fillRect(0, 0, W, H);

      // ==========================================
      // 2. FLOATING STARDUST PARTICLES
      // ==========================================
      ctx.save();
      particlesRef.current.forEach((p) => {
        p.x += p.vx * (1 + bassAvg * 1.5);
        p.y += p.vy * (1 + bassAvg * 1.5);
        if (p.x < 0) p.x = 1;
        if (p.x > 1) p.x = 0;
        if (p.y < 0) p.y = 1;
        if (p.y > 1) p.y = 0;

        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha * (0.8 + bassAvg * 0.6);
        ctx.beginPath();
        ctx.arc(p.x * W, p.y * H, p.size * (0.8 + bassAvg * 0.5), 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // ==========================================
      // 3. VISUALIZER ENGINE SELECTION
      // ==========================================
      const centerX = W / 2;
      const centerY = config.aspectRatio === '9:16' ? H * 0.42 : H * 0.46;
      const coverRadius = minDim * (config.aspectRatio === '9:16' ? 0.24 : 0.22);

      if (config.preset === 'radial-halo') {
        renderRadialHalo(ctx, centerX, centerY, coverRadius, freqData, config, theme, bassPulse);
      } else if (config.preset === 'linear-bars') {
        renderLinearBars(ctx, W, H, freqData, config, theme, peakCapsRef);
      } else if (config.preset === 'neon-oscilloscope') {
        renderNeonOscilloscope(ctx, W, H, centerY, timeData, config, theme);
      } else if (config.preset === 'cosmic-particles') {
        renderCosmicField(ctx, centerX, centerY, coverRadius, freqData, config, theme, bassAvg);
      } else if (config.preset === 'vinyl-turntable') {
        renderVinylTurntable(ctx, centerX, centerY, coverRadius * 1.35, freqData, config, theme, rotationRef.current, coverImage);
      } else if (config.preset === 'matrix-dots') {
        renderMatrixDots(ctx, W, H, centerY, freqData, config, theme);
      }

      // ==========================================
      // 4. COVER ART RENDERING (for non-vinyl presets)
      // ==========================================
      if (config.preset !== 'vinyl-turntable' && config.coverMode !== 'backdrop') {
        renderCoverArt(ctx, centerX, centerY, coverRadius, coverImage, config, theme, rotationRef.current, bassPulse);
      }

      // ==========================================
      // 5. TRACK METADATA & TYPOGRAPHY
      // ==========================================
      renderTrackTypography(ctx, W, H, config, trackMeta, theme, currentTime, duration);

      ctx.restore();

      animFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [analyser, audioRef, config, trackMeta, coverImage, isPlaying, currentTime, duration]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-auto max-h-[72vh] rounded-2xl shadow-2xl border border-white/10 bg-[#080808] object-contain transition-all"
      style={{
        aspectRatio:
          config.aspectRatio === '16:9' ? '16 / 9' : config.aspectRatio === '9:16' ? '9 / 16' : '1 / 1',
      }}
    />
  );
};

// =========================================================================
// HELPER RENDERERS
// =========================================================================

function renderRadialHalo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  freqData: Uint8Array,
  config: VisualizerConfig,
  theme: ThemeColors,
  bassPulse: number
) {
  const bars = Math.min(128, Math.max(32, config.barCount));
  const step = (Math.PI * 2) / bars;
  const baseRadius = radius * 1.05 * bassPulse;
  const maxBarLength = radius * 0.7 * config.sensitivity;

  ctx.save();
  ctx.lineCap = 'round';

  for (let i = 0; i < bars; i++) {
    // Symmetrical frequency index: lowest at bottom, highest at sides
    const half = bars / 2;
    const mappedIndex = Math.floor(Math.abs(i - half) * (freqData.length / half) * 0.45);
    const rawVal = freqData[mappedIndex] || 0;
    const barHeight = Math.max(6, (rawVal / 255) * maxBarLength);

    const angle = i * step - Math.PI / 2;
    const x1 = cx + Math.cos(angle) * baseRadius;
    const y1 = cy + Math.sin(angle) * baseRadius;
    const x2 = cx + Math.cos(angle) * (baseRadius + barHeight);
    const y2 = cy + Math.sin(angle) * (baseRadius + barHeight);

    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    grad.addColorStop(0, theme.primary);
    grad.addColorStop(1, theme.secondary);

    ctx.strokeStyle = grad;
    ctx.lineWidth = Math.max(2, (Math.PI * 2 * baseRadius) / (bars * 1.8));
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Outer glowing ring
  ctx.beginPath();
  ctx.arc(cx, cy, baseRadius, 0, Math.PI * 2);
  ctx.strokeStyle = theme.glow;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.restore();
}

function renderLinearBars(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  freqData: Uint8Array,
  config: VisualizerConfig,
  theme: ThemeColors,
  peakCapsRef: React.MutableRefObject<number[]>
) {
  const bars = Math.min(64, Math.max(24, config.barCount));
  const baseY = H * (config.aspectRatio === '9:16' ? 0.74 : 0.78);
  const totalWidth = W * 0.85;
  const startX = (W - totalWidth) / 2;
  const barWidth = totalWidth / bars;
  const gap = barWidth * 0.28;
  const actualBarW = barWidth - gap;
  const maxHeight = H * 0.28 * config.sensitivity;

  if (peakCapsRef.current.length !== bars) {
    peakCapsRef.current = new Array(bars).fill(0);
  }

  ctx.save();

  for (let i = 0; i < bars; i++) {
    // Symmetrical spectrum layout from center outward
    const centerDist = Math.abs(i - bars / 2);
    const sampleIdx = Math.floor(centerDist * (freqData.length / bars) * 0.7);
    const val = (freqData[sampleIdx] || 0) / 255;
    const barHeight = Math.max(8, val * maxHeight);

    // Peak cap physics (gravity drop)
    if (barHeight > peakCapsRef.current[i]) {
      peakCapsRef.current[i] = barHeight;
    } else {
      peakCapsRef.current[i] = Math.max(8, peakCapsRef.current[i] - 2.5);
    }

    const x = startX + i * barWidth;
    const y = baseY - barHeight;

    const grad = ctx.createLinearGradient(x, baseY, x, y);
    grad.addColorStop(0, theme.primary);
    grad.addColorStop(0.7, theme.secondary);
    grad.addColorStop(1, '#FFFFFF');

    ctx.fillStyle = grad;

    // Rounded top bar
    ctx.beginPath();
    ctx.roundRect(x, y, actualBarW, barHeight, [actualBarW / 2, actualBarW / 2, 0, 0]);
    ctx.fill();

    // Mirrored bottom bar (subtle)
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.roundRect(x, baseY + 6, actualBarW, barHeight * 0.35, [0, 0, actualBarW / 2, actualBarW / 2]);
    ctx.fill();
    ctx.globalAlpha = 1.0;

    // Floating Peak Cap
    const capY = baseY - peakCapsRef.current[i] - 5;
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = theme.primary;
    ctx.shadowBlur = 8;
    ctx.fillRect(x, capY, actualBarW, 3);
    ctx.shadowBlur = 0;
  }

  ctx.restore();
}

function renderNeonOscilloscope(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  cy: number,
  timeData: Uint8Array,
  config: VisualizerConfig,
  theme: ThemeColors
) {
  const waveY = config.aspectRatio === '9:16' ? H * 0.72 : H * 0.75;
  const startX = W * 0.08;
  const waveW = W * 0.84;
  const sliceW = waveW / timeData.length;

  ctx.save();

  // Multi-pass neon bloom (draw 3 times with descending blur)
  const passes = [
    { width: 8, blur: 24, alpha: 0.4 },
    { width: 4, blur: 12, alpha: 0.7 },
    { width: 2, blur: 4, alpha: 1.0 },
  ];

  passes.forEach((pass) => {
    ctx.lineWidth = pass.width;
    ctx.shadowColor = theme.primary;
    ctx.shadowBlur = pass.blur;
    ctx.strokeStyle = theme.primary;
    ctx.globalAlpha = pass.alpha;
    ctx.beginPath();

    for (let i = 0; i < timeData.length; i++) {
      const v = (timeData[i] - 128) / 128; // -1 .. 1
      const x = startX + i * sliceW;
      const y = waveY + v * 90 * config.sensitivity;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  });

  ctx.restore();
}

function renderCosmicField(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  freqData: Uint8Array,
  config: VisualizerConfig,
  theme: ThemeColors,
  bassAvg: number
) {
  const count = 48;
  const step = (Math.PI * 2) / count;

  ctx.save();
  for (let i = 0; i < count; i++) {
    const freq = (freqData[i % freqData.length] || 0) / 255;
    const dist = radius * (1.1 + freq * 0.9 * config.sensitivity);
    const angle = i * step;
    const x = cx + Math.cos(angle) * dist;
    const y = cy + Math.sin(angle) * dist;

    ctx.fillStyle = i % 2 === 0 ? theme.primary : theme.secondary;
    ctx.shadowColor = theme.glow;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(x, y, 3 + freq * 8 * bassAvg, 0, Math.PI * 2);
    ctx.fill();

    // Connecting filament to center
    if (freq > 0.4) {
      ctx.strokeStyle = theme.primary;
      ctx.globalAlpha = 0.25 * freq;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function renderVinylTurntable(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  vinylRadius: number,
  freqData: Uint8Array,
  config: VisualizerConfig,
  theme: ThemeColors,
  rotation: number,
  coverImage: HTMLImageElement | null
) {
  ctx.save();

  // 1. Shadow beneath vinyl disc
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 45;
  ctx.beginPath();
  ctx.arc(cx, cy, vinylRadius, 0, Math.PI * 2);
  ctx.fillStyle = '#0a0a0a';
  ctx.fill();
  ctx.shadowBlur = 0;

  // 2. Vinyl disc base
  ctx.fillStyle = '#0d0d0d';
  ctx.beginPath();
  ctx.arc(cx, cy, vinylRadius, 0, Math.PI * 2);
  ctx.fill();

  // 3. Realistic concentric sound grooves
  const grooveCount = 14;
  for (let i = 0; i < grooveCount; i++) {
    const r = vinylRadius * (0.42 + (i / grooveCount) * 0.55);
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 4. Anisotropic light reflection (vinyl sheen)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  const sheen = ctx.createConicGradient(0, 0, 0);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(0.2, 'rgba(255, 255, 255, 0.12)');
  sheen.addColorStop(0.3, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(0.7, 'rgba(255, 255, 255, 0.12)');
  sheen.addColorStop(0.8, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.beginPath();
  ctx.arc(0, 0, vinylRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 5. Center Label with Cover Art
  const labelRadius = vinylRadius * 0.38;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);

  ctx.beginPath();
  ctx.arc(0, 0, labelRadius, 0, Math.PI * 2);
  ctx.clip();

  if (coverImage) {
    ctx.drawImage(coverImage, -labelRadius, -labelRadius, labelRadius * 2, labelRadius * 2);
  } else {
    // Default luxury label
    ctx.fillStyle = '#171717';
    ctx.fillRect(-labelRadius, -labelRadius, labelRadius * 2, labelRadius * 2);
    ctx.fillStyle = theme.primary;
    ctx.font = `bold ${labelRadius * 0.28}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('EMITY', 0, -labelRadius * 0.15);
    ctx.fillStyle = '#A1A1AA';
    ctx.font = `${labelRadius * 0.15}px monospace`;
    ctx.fillText('33⅓ RPM', 0, labelRadius * 0.25);
  }

  // Spindle hole
  ctx.fillStyle = '#050505';
  ctx.beginPath();
  ctx.arc(0, 0, labelRadius * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();

  // 6. Audio Reactive Outer Groove Glow
  const freqAvg = (freqData[4] || 0) / 255;
  ctx.strokeStyle = theme.primary;
  ctx.shadowColor = theme.primary;
  ctx.shadowBlur = 15;
  ctx.globalAlpha = 0.4 + freqAvg * 0.5;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, vinylRadius + 2, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function renderMatrixDots(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  cy: number,
  freqData: Uint8Array,
  config: VisualizerConfig,
  theme: ThemeColors
) {
  const cols = 28;
  const rows = 16;
  const totalW = W * 0.8;
  const startX = (W - totalW) / 2;
  const colW = totalW / cols;
  const dotSize = Math.min(colW * 0.65, 14);
  const totalH = rows * (dotSize + 6);
  const startY = (config.aspectRatio === '9:16' ? H * 0.72 : H * 0.76) - totalH;

  ctx.save();

  for (let c = 0; c < cols; c++) {
    const val = (freqData[Math.floor(c * (freqData.length / cols) * 0.7)] || 0) / 255;
    const activeRows = Math.floor(val * rows * config.sensitivity);

    for (let r = 0; r < rows; r++) {
      // Invert row index so bottom row is 0
      const invR = rows - 1 - r;
      const x = startX + c * colW + colW / 2;
      const y = startY + r * (dotSize + 6);

      ctx.beginPath();
      ctx.arc(x, y, dotSize / 2, 0, Math.PI * 2);

      if (invR <= activeRows) {
        ctx.fillStyle = invR > rows * 0.8 ? '#FFFFFF' : invR > rows * 0.5 ? theme.secondary : theme.primary;
        ctx.shadowColor = theme.primary;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.fill();
      }
    }
  }

  ctx.restore();
}

function renderCoverArt(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  coverImage: HTMLImageElement | null,
  config: VisualizerConfig,
  theme: ThemeColors,
  rotation: number,
  bassPulse: number
) {
  const size = radius * 2 * bassPulse;
  ctx.save();

  if (config.coverMode === 'circle') {
    ctx.translate(cx, cy);
    if (config.spinSpeed > 0) ctx.rotate(rotation);

    ctx.beginPath();
    ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
    ctx.clip();

    if (coverImage) {
      ctx.drawImage(coverImage, -size / 2, -size / 2, size, size);
    } else {
      drawFallbackCover(ctx, size);
    }

    // Specular border ring
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  } else {
    // Mode: 'card' (Rounded Glass Card)
    const cardW = size * 0.95;
    const cardH = size * 0.95;
    const x = cx - cardW / 2;
    const y = cy - cardH / 2;
    const corner = 24;

    // Card drop shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 35;
    ctx.shadowOffsetY = 15;

    ctx.beginPath();
    ctx.roundRect(x, y, cardW, cardH, corner);
    ctx.fillStyle = '#111111';
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, cardW, cardH, corner);
    ctx.clip();

    if (coverImage) {
      ctx.drawImage(coverImage, x, y, cardW, cardH);
    } else {
      ctx.translate(x + cardW / 2, y + cardH / 2);
      drawFallbackCover(ctx, cardW);
      ctx.translate(-(x + cardW / 2), -(y + cardH / 2));
    }
    ctx.restore();

    // Specular glass border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, cardW, cardH, corner);
    ctx.stroke();

    ctx.restore();
  }
}

function drawFallbackCover(ctx: CanvasRenderingContext2D, size: number) {
  ctx.fillStyle = '#141414';
  ctx.fillRect(-size / 2, -size / 2, size, size);

  // Gradient emblem
  const grad = ctx.createLinearGradient(-size / 3, -size / 3, size / 3, size / 3);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(1, '#71717A');

  ctx.fillStyle = grad;
  ctx.font = `900 ${size * 0.35}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('E', 0, -size * 0.04);

  ctx.fillStyle = '#A1A1AA';
  ctx.font = `600 ${size * 0.08}px monospace`;
  ctx.fillText('EMITYWAVE', 0, size * 0.28);
}

function renderTrackTypography(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  config: VisualizerConfig,
  trackMeta: TrackMeta,
  theme: ThemeColors,
  currentTime: number,
  duration: number
) {
  ctx.save();

  const isVertical = config.aspectRatio === '9:16';
  const isSquare = config.aspectRatio === '1:1';

  // Base Y positioning based on aspect ratio
  const infoY = isVertical ? H * 0.82 : isSquare ? H * 0.84 : H * 0.86;

  const fontFam =
    trackMeta.fontFamily === 'mono'
      ? 'JetBrains Mono, monospace'
      : trackMeta.fontFamily === 'serif'
      ? 'Georgia, serif'
      : 'Inter, sans-serif';

  // 1. Song Title
  const titleSize = isVertical ? Math.min(W * 0.065, 56) : Math.min(W * 0.034, 48);
  ctx.font = `800 ${titleSize}px ${fontFam}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 14;

  const titleText = trackMeta.title || 'Untitled Track';
  ctx.fillText(titleText, W / 2, infoY);

  // 2. Artist & Album Subtitle
  const subSize = titleSize * 0.44;
  ctx.font = `500 ${subSize}px ${fontFam}`;
  ctx.fillStyle = theme.secondary;
  const artistText = trackMeta.artist ? trackMeta.artist + (trackMeta.album ? ` • ${trackMeta.album}` : '') : 'EmityTools Studio';
  ctx.fillText(artistText, W / 2, infoY + subSize * 1.5);

  ctx.shadowBlur = 0;

  // 3. Audio Progress Bar & Timestamp
  if (trackMeta.showProgressBar && duration > 0) {
    const barW = isVertical ? W * 0.82 : W * 0.6;
    const barX = (W - barW) / 2;
    const barY = infoY + subSize * 2.8;
    const progress = Math.min(1, Math.max(0, currentTime / duration));

    // Background track line
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, 4, 2);
    ctx.fill();

    // Active progress line
    ctx.fillStyle = theme.primary;
    ctx.shadowColor = theme.primary;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW * progress, 4, 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Head circle
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(barX + barW * progress, barY + 2, 5, 0, Math.PI * 2);
    ctx.fill();

    // Timestamps
    if (trackMeta.showTimestamp) {
      ctx.font = `500 ${Math.max(12, subSize * 0.75)}px monospace`;
      ctx.fillStyle = '#A1A1AA';
      ctx.textAlign = 'left';
      ctx.fillText(formatTime(currentTime), barX, barY + 20);
      ctx.textAlign = 'right';
      ctx.fillText(formatTime(duration), barX + barW, barY + 20);
    }
  }

  // 4. Watermark (if enabled)
  if (trackMeta.showWatermark) {
    ctx.font = `500 ${Math.max(11, W * 0.012)}px monospace`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.textAlign = 'right';
    ctx.fillText(trackMeta.watermarkText || 'EmityWave • EmityGate', W - 32, H - 24);
  }

  ctx.restore();
}

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}
