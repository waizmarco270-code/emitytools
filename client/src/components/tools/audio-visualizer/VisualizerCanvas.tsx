'use client';

import React, { useEffect, useRef } from 'react';
import { VisualizerConfig, TrackMeta, ThemeColors, LyricLine } from './types';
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
  const gridOffsetRef = useRef<number>(0);
  const peakCapsRef = useRef<number[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number>(0);

  // Initialize particles
  useEffect(() => {
    const pts: Particle[] = [];
    for (let i = 0; i < 90; i++) {
      pts.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.0008,
        vy: (Math.random() - 0.5) * 0.0008 - 0.0003,
        size: 1 + Math.random() * 3,
        alpha: 0.15 + Math.random() * 0.5,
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
        // Idle rhythmic breathing
        for (let i = 0; i < bufferLength; i++) {
          const wave = Math.sin(idlePhase + i * 0.12) * 18 + Math.cos(idlePhase * 0.8 + i * 0.05) * 12;
          freqData[i] = Math.max(10, Math.min(255, 30 + wave));
          timeData[i] = 128 + Math.sin(idlePhase + i * 0.1) * 15;
        }
      }

      // Bass calculation (first 8 bins)
      let bassSum = 0;
      const bassBins = 8;
      for (let i = 0; i < bassBins; i++) {
        bassSum += freqData[i];
      }
      const bassAvg = bassSum / bassBins / 255; // 0..1
      const bassPulse = 1 + bassAvg * 0.14 * config.pulseIntensity;

      // Treble calculation (bins 60..120)
      let trebleSum = 0;
      for (let i = 60; i < 110; i++) {
        trebleSum += freqData[i] || 0;
      }
      const trebleAvg = trebleSum / 50 / 255; // 0..1

      if (isPlaying) {
        rotationRef.current += 0.015 * config.spinSpeed;
        gridOffsetRef.current = (gridOffsetRef.current + 2 + bassAvg * 6) % 60;
      }

      const W = canvas.width;
      const H = canvas.height;
      const minDim = Math.min(W, H);

      ctx.save();
      ctx.clearRect(0, 0, W, H);

      // ==========================================
      // CINEMATIC CAMERA SHAKE (BASS PUNCH)
      // ==========================================
      if (config.bassShake && bassAvg > 0.45 && isPlaying) {
        const shakeIntensity = (bassAvg - 0.45) * 18 * config.pulseIntensity;
        const shakeX = (Math.random() - 0.5) * shakeIntensity;
        const shakeY = (Math.random() - 0.5) * shakeIntensity;
        const zoom = 1 + (bassAvg - 0.45) * 0.06;

        ctx.translate(W / 2 + shakeX, H / 2 + shakeY);
        ctx.scale(zoom, zoom);
        ctx.translate(-W / 2, -H / 2);
      }

      // ==========================================
      // 1. ANIMATED BACKGROUND STYLES
      // ==========================================
      renderAnimatedBackground(ctx, W, H, config.backgroundStyle, theme, idlePhase, gridOffsetRef.current, particlesRef.current, bassAvg, coverImage, config.backgroundBlur);

      // Center ambient reactive aura glow
      const centerGlow = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, minDim * 0.48 * bassPulse);
      centerGlow.addColorStop(0, theme.glow);
      centerGlow.addColorStop(0.5, 'rgba(0,0,0,0.05)');
      centerGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = centerGlow;
      ctx.fillRect(0, 0, W, H);

      // ==========================================
      // 2. VISUALIZER ENGINE SELECTION
      // ==========================================
      const centerX = W / 2;
      const isVertical = config.aspectRatio === '9:16';
      const centerY = isVertical ? H * 0.40 : H * 0.45;
      const coverRadius = minDim * (isVertical ? 0.23 : 0.21);

      // Render selected engine
      switch (config.preset) {
        case 'radial-halo':
          renderRadialHalo(ctx, centerX, centerY, coverRadius, freqData, config, theme, bassPulse);
          break;
        case 'linear-bars':
          renderLinearBars(ctx, W, H, freqData, config, theme, peakCapsRef);
          break;
        case 'neon-oscilloscope':
          renderNeonOscilloscope(ctx, W, H, centerY, timeData, config, theme);
          break;
        case 'cosmic-particles':
          renderCosmicField(ctx, centerX, centerY, coverRadius, freqData, config, theme, bassAvg);
          break;
        case 'vinyl-turntable':
          renderVinylTurntable(ctx, centerX, centerY, coverRadius * 1.35, freqData, config, theme, rotationRef.current, coverImage);
          break;
        case 'matrix-dots':
          renderMatrixDots(ctx, W, H, centerY, freqData, config, theme);
          break;
        case 'infinity-mirror':
          renderInfinityMirror(ctx, W, H, centerY, freqData, config, theme);
          break;
        case 'cyber-tunnel':
          renderCyberTunnel(ctx, centerX, centerY, minDim * 0.45, freqData, config, theme, idlePhase);
          break;
        case 'audio-aura':
          renderAudioAura(ctx, centerX, centerY, coverRadius * 1.1, freqData, config, theme, rotationRef.current);
          break;
        case 'fluid-blob':
          renderFluidBlob(ctx, centerX, centerY, coverRadius * 1.15, freqData, config, theme, idlePhase, bassPulse);
          break;
      }

      // ==========================================
      // 3. COVER ART PRESENTATION MODES
      // ==========================================
      if (config.preset !== 'vinyl-turntable' && config.coverMode !== 'backdrop' && config.coverMode !== 'minimal-none') {
        renderCoverMode(ctx, centerX, centerY, coverRadius, coverImage, config, theme, rotationRef.current, bassPulse, trackMeta);
      }

      // ==========================================
      // 4. ANAMORPHIC LENS FLARES (CINEMATIC)
      // ==========================================
      if (config.lensFlares && (trebleAvg > 0.4 || bassAvg > 0.6)) {
        renderLensFlares(ctx, W, H, centerY, theme, Math.max(trebleAvg, bassAvg));
      }

      // ==========================================
      // 5. LIVE SYNCED LYRICS & KARAOKE OVERLAY
      // ==========================================
      if (config.showLyrics && config.lyrics.length > 0) {
        renderSyncedLyrics(ctx, W, H, currentTime, config.lyrics, theme, trackMeta.fontFamily, isVertical);
      } else {
        // Render Standard Track Typography
        renderTrackTypography(ctx, W, H, config, trackMeta, theme, currentTime, duration);
      }

      // ==========================================
      // 6. CRT SCANLINES OVERLAY (CINEMATIC)
      // ==========================================
      if (config.crtScanlines) {
        renderCrtScanlines(ctx, W, H);
      }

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
// 1. ANIMATED BACKGROUND RENDERER
// =========================================================================

function renderAnimatedBackground(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  style: string,
  theme: ThemeColors,
  idlePhase: number,
  gridOffset: number,
  particles: Particle[],
  bassAvg: number,
  coverImage: HTMLImageElement | null,
  bgBlur: number
) {
  // Base dark fill
  ctx.fillStyle = theme.background;
  ctx.fillRect(0, 0, W, H);

  // Atmospheric blurred cover backdrop
  if (coverImage) {
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.filter = `blur(${Math.max(20, bgBlur * 4)}px)`;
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

  // Style Specific Effects:
  if (style === 'cyber-grid') {
    // 3D Perspective Wireframe Horizon Grid
    ctx.save();
    const horizonY = H * 0.65;
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 1;

    // Horizontal perspective lines moving towards camera
    for (let i = 0; i < 14; i++) {
      const lineDist = Math.pow((i + (gridOffset / 60)) / 14, 2.5);
      const y = horizonY + lineDist * (H - horizonY);
      ctx.globalAlpha = 0.08 + (lineDist * 0.4);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Converging perspective lines to horizon
    const lines = 18;
    for (let i = 0; i <= lines; i++) {
      const xBottom = (i / lines) * W * 1.5 - (W * 0.25);
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.moveTo(W / 2, horizonY);
      ctx.lineTo(xBottom, H);
      ctx.stroke();
    }
    ctx.restore();
  } else if (style === 'aurora-smoke') {
    // Volumetric fluid waving aurora borealis
    ctx.save();
    for (let c = 0; c < 3; c++) {
      ctx.beginPath();
      ctx.moveTo(0, H * 0.4);
      for (let x = 0; x <= W; x += 30) {
        const y = H * 0.35 + Math.sin(idlePhase * 0.8 + x * 0.003 + c) * 90 + Math.cos(idlePhase * 0.5 + x * 0.005) * 60;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, H * 0.2, 0, H);
      grad.addColorStop(0, c === 0 ? theme.primary : c === 1 ? theme.secondary : theme.glow);
      grad.addColorStop(0.6, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.12 + bassAvg * 0.08;
      ctx.fill();
    }
    ctx.restore();
  } else if (style === 'bokeh-lights') {
    // Soft floating blurred lens orbs
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const bx = ((Math.sin(idlePhase * 0.2 + i * 1.7) + 1) / 2) * W;
      const by = ((Math.cos(idlePhase * 0.15 + i * 2.3) + 1) / 2) * H;
      const bRad = 40 + (i % 5) * 35;
      const grad = ctx.createRadialGradient(bx, by, 0, bx, by, bRad);
      grad.addColorStop(0, i % 2 === 0 ? theme.primary : theme.secondary);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.08 + Math.sin(idlePhase + i) * 0.04;
      ctx.beginPath();
      ctx.arc(bx, by, bRad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (style === 'digital-rain') {
    // Cyber matrix vertical particle streams
    ctx.save();
    ctx.fillStyle = theme.primary;
    for (let i = 0; i < 35; i++) {
      const colX = (i / 35) * W;
      const colY = ((idlePhase * 180 + i * 120) % (H + 120)) - 60;
      ctx.globalAlpha = 0.2 + (i % 3) * 0.1;
      ctx.fillRect(colX, colY, 2, 25);
      // Bright tip
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(colX - 0.5, colY + 24, 3, 4);
      ctx.fillStyle = theme.primary;
    }
    ctx.restore();
  } else if (style === 'stardust') {
    // Classic cosmic stardust
    ctx.save();
    particles.forEach((p) => {
      p.x += p.vx * (1 + bassAvg * 1.6);
      p.y += p.vy * (1 + bassAvg * 1.6);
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
  }

  // Vignette
  const vignette = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.min(W, H) * 0.88);
  vignette.addColorStop(0, 'rgba(8, 8, 8, 0)');
  vignette.addColorStop(0.7, 'rgba(8, 8, 8, 0.55)');
  vignette.addColorStop(1, 'rgba(8, 8, 8, 0.95)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);
}

// =========================================================================
// 2. COVER PRESENTATION MODES
// =========================================================================

function renderCoverMode(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  coverImage: HTMLImageElement | null,
  config: VisualizerConfig,
  theme: ThemeColors,
  rotation: number,
  bassPulse: number,
  trackMeta: TrackMeta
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
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  } else if (config.coverMode === 'cassette') {
    // 3D Vintage Cassette Tape
    renderCassetteTape(ctx, cx, cy, size * 1.3, size * 0.85, coverImage, rotation, trackMeta, theme);
  } else if (config.coverMode === 'cd-jewel') {
    // Iridescent Holographic CD Disc
    renderHolographicCD(ctx, cx, cy, size * 0.9, coverImage, rotation, theme);
  } else {
    // Mode: 'card' (Rounded Glass Card)
    const cardW = size * 0.95;
    const cardH = size * 0.95;
    const x = cx - cardW / 2;
    const y = cy - cardH / 2;
    const corner = 24;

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

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, cardW, cardH, corner);
    ctx.stroke();
    ctx.restore();
  }
}

function renderCassetteTape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  coverImage: HTMLImageElement | null,
  rotation: number,
  trackMeta: TrackMeta,
  theme: ThemeColors
) {
  const x = cx - w / 2;
  const y = cy - h / 2;

  ctx.shadowColor = 'rgba(0,0,0,0.85)';
  ctx.shadowBlur = 35;
  ctx.shadowOffsetY = 12;

  // Outer plastic body
  ctx.fillStyle = '#161616';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Cassette Paper Label (top section)
  const labelW = w * 0.88;
  const labelH = h * 0.78;
  const labelX = cx - labelW / 2;
  const labelY = cy - labelH / 2 - 4;
  ctx.fillStyle = '#222222';
  ctx.beginPath();
  ctx.roundRect(labelX, labelY, labelW, labelH, 10);
  ctx.fill();

  // Printed Song Title on Tape
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${labelH * 0.12}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillText((trackMeta.title || 'SIDE A • EMITY TAPE').toUpperCase(), cx, labelY + labelH * 0.2);

  // Center Transparent Window
  const winW = w * 0.54;
  const winH = h * 0.38;
  const winX = cx - winW / 2;
  const winY = cy - winH / 2 + 10;
  ctx.fillStyle = '#0a0a0a';
  ctx.beginPath();
  ctx.roundRect(winX, winY, winW, winH, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.stroke();

  // Dual Spinning Tape Spools
  const spoolR = winH * 0.38;
  const spoolLeftX = cx - winW * 0.28;
  const spoolRightX = cx + winW * 0.28;
  const spoolY = winY + winH / 2;

  [spoolLeftX, spoolRightX].forEach((spoolX, idx) => {
    ctx.save();
    ctx.translate(spoolX, spoolY);
    ctx.rotate(rotation * (idx === 0 ? 1 : 1.1));

    // Spool white cog teeth
    ctx.fillStyle = '#e5e5e5';
    ctx.beginPath();
    ctx.arc(0, 0, spoolR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0a0a0a';
    ctx.beginPath();
    ctx.arc(0, 0, spoolR * 0.55, 0, Math.PI * 2);
    ctx.fill();

    // 6 Cog teeth
    for (let t = 0; t < 6; t++) {
      ctx.rotate((Math.PI * 2) / 6);
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(-2.5, -spoolR, 5, spoolR * 0.45);
    }
    ctx.restore();
  });

  // Small logo/artwork badge on tape
  if (coverImage) {
    const badgeS = 32;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(labelX + 8, labelY + 8, badgeS, badgeS, 6);
    ctx.clip();
    ctx.drawImage(coverImage, labelX + 8, labelY + 8, badgeS, badgeS);
    ctx.restore();
  }
}

function renderHolographicCD(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  coverImage: HTMLImageElement | null,
  rotation: number,
  theme: ThemeColors
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);

  // CD Base disc
  ctx.shadowColor = 'rgba(0,0,0,0.85)';
  ctx.shadowBlur = 40;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#1c1c1c';
  ctx.fill();
  ctx.shadowBlur = 0;

  // Iridescent holographic sheen
  const holo = ctx.createConicGradient(0, 0, 0);
  holo.addColorStop(0, 'rgba(255, 0, 128, 0.15)');
  holo.addColorStop(0.2, 'rgba(0, 255, 255, 0.22)');
  holo.addColorStop(0.4, 'rgba(255, 255, 0, 0.15)');
  holo.addColorStop(0.6, 'rgba(0, 255, 128, 0.22)');
  holo.addColorStop(0.8, 'rgba(128, 0, 255, 0.2)');
  holo.addColorStop(1, 'rgba(255, 0, 128, 0.15)');
  ctx.fillStyle = holo;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  // Center artwork ring
  const artR = radius * 0.55;
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, artR, 0, Math.PI * 2);
  ctx.clip();
  if (coverImage) {
    ctx.drawImage(coverImage, -artR, -artR, artR * 2, artR * 2);
  } else {
    drawFallbackCover(ctx, artR * 2);
  }
  ctx.restore();

  // Transparent clear inner ring
  const holeR = radius * 0.22;
  ctx.fillStyle = '#0a0a0a';
  ctx.beginPath();
  ctx.arc(0, 0, holeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Center spindle
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(0, 0, holeR * 0.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawFallbackCover(ctx: CanvasRenderingContext2D, size: number) {
  ctx.fillStyle = '#141414';
  ctx.fillRect(-size / 2, -size / 2, size, size);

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

// =========================================================================
// 3. NEW & EXPANDED VISUALIZER ENGINES
// =========================================================================

function renderInfinityMirror(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  cy: number,
  freqData: Uint8Array,
  config: VisualizerConfig,
  theme: ThemeColors
) {
  const bars = Math.min(64, config.barCount);
  const totalW = W * 0.85;
  const startX = (W - totalW) / 2;
  const barW = totalW / bars;
  const maxH = H * 0.22 * config.sensitivity;

  ctx.save();
  for (let i = 0; i < bars; i++) {
    const sampleIdx = Math.floor(Math.abs(i - bars / 2) * (freqData.length / bars) * 0.8);
    const val = (freqData[sampleIdx] || 0) / 255;
    const h = Math.max(4, val * maxH);
    const x = startX + i * barW;

    const grad = ctx.createLinearGradient(x, cy - h, x, cy + h);
    grad.addColorStop(0, theme.secondary);
    grad.addColorStop(0.5, '#FFFFFF');
    grad.addColorStop(1, theme.primary);
    ctx.fillStyle = grad;

    // Mirrored upper & lower bar
    ctx.beginPath();
    ctx.roundRect(x, cy - h, barW * 0.75, h * 2, barW * 0.35);
    ctx.fill();
  }

  // Central glowing energy laser beam
  ctx.strokeStyle = '#FFFFFF';
  ctx.shadowColor = theme.primary;
  ctx.shadowBlur = 15;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(startX - 20, cy);
  ctx.lineTo(startX + totalW + 20, cy);
  ctx.stroke();
  ctx.restore();
}

function renderCyberTunnel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  maxR: number,
  freqData: Uint8Array,
  config: VisualizerConfig,
  theme: ThemeColors,
  idlePhase: number
) {
  const rings = 12;
  ctx.save();
  for (let r = 0; r < rings; r++) {
    const ringProgress = (r / rings + idlePhase * 0.1) % 1;
    const currentR = ringProgress * maxR;
    const freq = (freqData[Math.floor(r * 8)] || 0) / 255;

    ctx.strokeStyle = r % 2 === 0 ? theme.primary : theme.secondary;
    ctx.lineWidth = 1.5 + freq * 3 * config.sensitivity;
    ctx.globalAlpha = ringProgress * (0.3 + freq * 0.6);
    ctx.shadowColor = theme.glow;
    ctx.shadowBlur = 10;

    ctx.beginPath();
    // Octagon tunnel
    const sides = 8;
    for (let s = 0; s < sides; s++) {
      const angle = (s / sides) * Math.PI * 2;
      const x = cx + Math.cos(angle) * currentR;
      const y = cy + Math.sin(angle) * currentR;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

function renderAudioAura(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  freqData: Uint8Array,
  config: VisualizerConfig,
  theme: ThemeColors,
  rotation: number
) {
  const petals = 24;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation * 0.4);

  for (let p = 0; p < petals; p++) {
    const angle = (p / petals) * Math.PI * 2;
    const freq = (freqData[p * 3] || 0) / 255;
    const length = radius * (1.0 + freq * 0.8 * config.sensitivity);

    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, radius * 0.9);
    ctx.bezierCurveTo(20, radius * 1.1, 15, length, 0, length + 20);
    ctx.bezierCurveTo(-15, length, -20, radius * 1.1, 0, radius * 0.9);

    const grad = ctx.createLinearGradient(0, radius, 0, length);
    grad.addColorStop(0, theme.primary);
    grad.addColorStop(1, theme.secondary);
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.35 + freq * 0.55;
    ctx.shadowColor = theme.glow;
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function renderFluidBlob(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  freqData: Uint8Array,
  config: VisualizerConfig,
  theme: ThemeColors,
  idlePhase: number,
  bassPulse: number
) {
  const points = 32;
  const step = (Math.PI * 2) / points;

  ctx.save();
  ctx.beginPath();

  for (let i = 0; i <= points; i++) {
    const angle = i * step;
    const freq = (freqData[(i * 4) % freqData.length] || 0) / 255;
    const wave = Math.sin(angle * 4 + idlePhase * 1.5) * 15 * config.sensitivity;
    const r = radius * bassPulse + wave + freq * 45 * config.sensitivity;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;

    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }

  ctx.closePath();
  ctx.strokeStyle = theme.primary;
  ctx.lineWidth = 4;
  ctx.shadowColor = theme.primary;
  ctx.shadowBlur = 20;
  ctx.stroke();

  // Subtle interior glow
  ctx.fillStyle = theme.glow;
  ctx.globalAlpha = 0.15;
  ctx.fill();

  ctx.restore();
}

// =========================================================================
// 4. PREVIOUS ENGINES (Radial, Linear, Neon, Particles, Vinyl, Matrix)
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
    const centerDist = Math.abs(i - bars / 2);
    const sampleIdx = Math.floor(centerDist * (freqData.length / bars) * 0.7);
    const val = (freqData[sampleIdx] || 0) / 255;
    const barHeight = Math.max(8, val * maxHeight);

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

    ctx.beginPath();
    ctx.roundRect(x, y, actualBarW, barHeight, [actualBarW / 2, actualBarW / 2, 0, 0]);
    ctx.fill();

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
      const v = (timeData[i] - 128) / 128;
      const x = startX + i * sliceW;
      const y = waveY + v * 90 * config.sensitivity;

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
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
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 45;
  ctx.beginPath();
  ctx.arc(cx, cy, vinylRadius, 0, Math.PI * 2);
  ctx.fillStyle = '#0a0a0a';
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#0d0d0d';
  ctx.beginPath();
  ctx.arc(cx, cy, vinylRadius, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 14; i++) {
    const r = vinylRadius * (0.42 + (i / 14) * 0.55);
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Sheen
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

  // Center label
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
    drawFallbackCover(ctx, labelRadius * 2);
  }
  ctx.restore();

  // Spindle hole
  ctx.fillStyle = '#050505';
  ctx.beginPath();
  ctx.arc(cx, cy, labelRadius * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Outer reactive glow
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

// =========================================================================
// 5. CINEMATIC VFX HELPERS (Lens Flares, Scanlines)
// =========================================================================

function renderLensFlares(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  cy: number,
  theme: ThemeColors,
  intensity: number
) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const beamH = 6 * intensity;
  const flareGrad = ctx.createLinearGradient(0, cy, W, cy);
  flareGrad.addColorStop(0, 'rgba(255,255,255,0)');
  flareGrad.addColorStop(0.35, theme.primary);
  flareGrad.addColorStop(0.5, '#FFFFFF');
  flareGrad.addColorStop(0.65, theme.secondary);
  flareGrad.addColorStop(1, 'rgba(255,255,255,0)');

  ctx.fillStyle = flareGrad;
  ctx.globalAlpha = 0.45 * intensity;
  ctx.shadowColor = theme.glow;
  ctx.shadowBlur = 25;
  ctx.fillRect(0, cy - beamH / 2, W, beamH);
  ctx.restore();
}

function renderCrtScanlines(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  for (let y = 0; y < H; y += 4) {
    ctx.fillRect(0, y, W, 1.5);
  }
  ctx.restore();
}

// =========================================================================
// 6. SYNCED LYRICS & TYPOGRAPHY
// =========================================================================

function renderSyncedLyrics(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  currentTime: number,
  lyrics: LyricLine[],
  theme: ThemeColors,
  fontFamily: string,
  isVertical: boolean
) {
  ctx.save();
  const fontFam =
    fontFamily === 'mono'
      ? 'JetBrains Mono, monospace'
      : fontFamily === 'serif'
      ? 'Georgia, serif'
      : 'Inter, sans-serif';

  // Find active line index
  let activeIndex = -1;
  for (let i = 0; i < lyrics.length; i++) {
    if (currentTime >= lyrics[i].time) {
      activeIndex = i;
    } else {
      break;
    }
  }

  const baseLyricsY = isVertical ? H * 0.78 : H * 0.80;

  // Active Line
  if (activeIndex >= 0) {
    const activeText = lyrics[activeIndex].text;
    const activeSize = isVertical ? Math.min(W * 0.055, 48) : Math.min(W * 0.032, 42);

    ctx.font = `800 ${activeSize}px ${fontFam}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.shadowColor = theme.primary;
    ctx.shadowBlur = 18;
    ctx.fillText(activeText, W / 2, baseLyricsY);
    ctx.shadowBlur = 0;

    // Previous Line (faded above)
    if (activeIndex > 0) {
      const prevText = lyrics[activeIndex - 1].text;
      ctx.font = `500 ${activeSize * 0.65}px ${fontFam}`;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.fillText(prevText, W / 2, baseLyricsY - activeSize * 1.3);
    }

    // Next Line (faded below)
    if (activeIndex < lyrics.length - 1) {
      const nextText = lyrics[activeIndex + 1].text;
      ctx.font = `500 ${activeSize * 0.65}px ${fontFam}`;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.fillText(nextText, W / 2, baseLyricsY + activeSize * 1.3);
    }
  } else {
    // Before first lyric
    ctx.font = `600 24px ${fontFam}`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.textAlign = 'center';
    ctx.fillText('♪ Music Playing ♪', W / 2, baseLyricsY);
  }

  ctx.restore();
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

    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, 4, 2);
    ctx.fill();

    ctx.fillStyle = theme.primary;
    ctx.shadowColor = theme.primary;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW * progress, 4, 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(barX + barW * progress, barY + 2, 5, 0, Math.PI * 2);
    ctx.fill();

    if (trackMeta.showTimestamp) {
      ctx.font = `500 ${Math.max(12, subSize * 0.75)}px monospace`;
      ctx.fillStyle = '#A1A1AA';
      ctx.textAlign = 'left';
      ctx.fillText(formatTime(currentTime), barX, barY + 20);
      ctx.textAlign = 'right';
      ctx.fillText(formatTime(duration), barX + barW, barY + 20);
    }
  }

  // 4. Watermark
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
