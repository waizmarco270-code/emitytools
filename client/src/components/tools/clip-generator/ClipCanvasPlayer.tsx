'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize2,
  Sparkles,
  Download,
  Flame,
  Monitor,
  Eye,
  Scissors,
  CheckCircle2,
  Clock,
  Layers,
  ChevronRight,
  Tv,
} from 'lucide-react';
import {
  FacecamConfig,
  GameplayConfig,
  FacecamLayout,
  ViralOverlayConfig,
  GeneratedClip,
  SourceType,
  formatTimestamp,
} from './types';

interface ClipCanvasPlayerProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  demoCanvasRef?: React.RefObject<HTMLCanvasElement>;
  sourceType: SourceType;
  youtubeId?: string | null;
  facecam: FacecamConfig;
  gameplay: GameplayConfig;
  layout: FacecamLayout;
  overlays: ViralOverlayConfig;
  clips?: GeneratedClip[];
  activeClip?: GeneratedClip;
  onSelectClip?: (id: string) => void;
  onOpenExport: () => void;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  onSyncStream?: () => void;
}

export const ClipCanvasPlayer: React.FC<ClipCanvasPlayerProps> = ({
  videoRef,
  demoCanvasRef,
  sourceType,
  youtubeId,
  facecam,
  gameplay,
  layout,
  overlays,
  clips = [],
  activeClip,
  onSelectClip,
  onOpenExport,
  canvasRef,
  onSyncStream,
}) => {
  const [currentTime, setCurrentTime] = useState(0);
  const [clipDuration, setClipDuration] = useState(30);
  const [isPlaying, setIsPlaying] = useState(true);
  const [soundFxEnabled, setSoundFxEnabled] = useState(false);

  const animationFrameRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioOscRef = useRef<OscillatorNode | null>(null);

  // Sync active clip duration
  useEffect(() => {
    if (activeClip) {
      setCurrentTime(0);
      setClipDuration(activeClip.duration || 30);
      if (videoRef.current) {
        try {
          videoRef.current.currentTime = activeClip.startTime;
        } catch {}
      }
    }
  }, [activeClip, videoRef]);

  // Caption & retention timer loop
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.2;
        if (next >= clipDuration) {
          return 0; // Loop clip
        }
        return next;
      });
    }, 200);

    return () => clearInterval(timer);
  }, [clipDuration, isPlaying]);

  // High-Energy Web Audio Synthesizer (Optional sound preview)
  const toggleSoundFx = () => {
    if (!soundFxEnabled) {
      try {
        const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioContextClass();
        audioCtxRef.current = ctx;

        // Create engine drone oscillator
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(65, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        audioOscRef.current = osc;

        setSoundFxEnabled(true);
      } catch {
        setSoundFxEnabled(false);
      }
    } else {
      try {
        audioOscRef.current?.stop();
        audioCtxRef.current?.close();
      } catch {}
      audioOscRef.current = null;
      audioCtxRef.current = null;
      setSoundFxEnabled(false);
    }
  };

  useEffect(() => {
    return () => {
      try {
        audioOscRef.current?.stop();
        audioCtxRef.current?.close();
      } catch {}
    };
  }, []);

  const getBorderColor = (glow: string) => {
    switch (glow) {
      case 'cyan': return '#06b6d4';
      case 'pink': return '#ec4899';
      case 'emerald': return '#10b981';
      case 'amber': return '#f59e0b';
      case 'violet': return '#8b5cf6';
      default: return 'rgba(255,255,255,0.4)';
    }
  };

  // Main 60 FPS Compositor Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = 720;
    canvas.height = 1280;
    const ctx = canvas.getContext('2d')!;
    let frameCount = 0;

    const render = () => {
      frameCount++;
      const timeSec = frameCount / 60;

      const video = videoRef.current;
      const demoCanvas = demoCanvasRef?.current;

      const hasReadyVideo = video && video.readyState >= 2 && video.videoWidth > 0;
      const sourceMedia: CanvasImageSource | null = hasReadyVideo
        ? video
        : demoCanvas && demoCanvas.width > 0
        ? demoCanvas
        : null;

      // Clear Canvas Background
      ctx.fillStyle = '#06060c';
      ctx.fillRect(0, 0, 720, 1280);

      const topH = 460;
      const bottomY = topH + 12;
      const bottomH = 1280 - bottomY - 16;

      if (sourceMedia) {
        const vW = (sourceMedia as HTMLVideoElement)?.videoWidth || (sourceMedia as HTMLCanvasElement)?.width || 1280;
        const vH = (sourceMedia as HTMLVideoElement)?.videoHeight || (sourceMedia as HTMLCanvasElement)?.height || 720;

        const fcX = (facecam.x / 100) * vW;
        const fcY = (facecam.y / 100) * vH;
        const fcW = Math.max(10, (facecam.width / 100) * vW);
        const fcH = Math.max(10, (facecam.height / 100) * vH);

        const gpX = (gameplay.x / 100) * vW;
        const gpY = (gameplay.y / 100) * vH;
        const gpW = Math.max(20, (gameplay.width / 100) * vW);
        const gpH = Math.max(20, (gameplay.height / 100) * vH);

        try {
          if (layout === 'split-classic') {
            // 1. TOP 36%: STREAMER FACECAM
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(16, 16, 688, topH - 16, facecam.shape === 'circle' ? 220 : 16);
            ctx.clip();
            ctx.drawImage(sourceMedia, fcX, fcY, fcW, fcH, 16, 16, 688, topH - 16);
            ctx.restore();

            // Neon Border
            ctx.strokeStyle = getBorderColor(facecam.borderGlow);
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.roundRect(16, 16, 688, topH - 16, facecam.shape === 'circle' ? 220 : 16);
            ctx.stroke();

            // 2. BOTTOM 64%: GAMEPLAY FOCUS
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(16, bottomY, 688, bottomH, 16);
            ctx.clip();
            ctx.drawImage(sourceMedia, gpX, gpY, gpW, gpH, 16, bottomY, 688, bottomH);
            ctx.restore();

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(16, bottomY, 688, bottomH, 16);
            ctx.stroke();
          } else {
            // Full Screen Gameplay
            ctx.drawImage(sourceMedia, gpX, gpY, gpW, gpH, 0, 0, 720, 1280);
          }
        } catch {}
      } else {
        // ========================================================
        // HIGH-ENERGY 60 FPS LIVE STREAMER & GAMEPLAY SIMULATION
        // Guarantees zero blank/black frames when stream loads!
        // ========================================================

        // 1. TOP 36%: ANIMATED STREAMER FACECAM
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(16, 16, 688, topH - 16, facecam.shape === 'circle' ? 220 : 16);
        ctx.clip();

        // Streamer Room Background
        const roomGrad = ctx.createLinearGradient(16, 16, 688, topH);
        roomGrad.addColorStop(0, '#100a20');
        roomGrad.addColorStop(0.5, '#1e0f3d');
        roomGrad.addColorStop(1, '#090514');
        ctx.fillStyle = roomGrad;
        ctx.fillRect(16, 16, 688, topH);

        // Neon RGB Room Lighting
        ctx.fillStyle = 'rgba(236, 72, 153, 0.35)';
        ctx.beginPath();
        ctx.arc(100, 100, 140, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(6, 182, 212, 0.35)';
        ctx.beginPath();
        ctx.arc(620, 100, 140, 0, Math.PI * 2);
        ctx.fill();

        // Streamer Avatar (CarryMinati / Gamer figure)
        const bounceY = Math.sin(timeSec * 8) * 6;
        // Head
        ctx.fillStyle = '#e2b388';
        ctx.beginPath();
        ctx.arc(360, 220 + bounceY, 70, 0, Math.PI * 2);
        ctx.fill();

        // Hair / Cap
        ctx.fillStyle = '#1c1917';
        ctx.beginPath();
        ctx.arc(360, 195 + bounceY, 74, Math.PI * 0.9, Math.PI * 2.1);
        ctx.fill();

        // Gaming Glasses
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 4;
        ctx.strokeRect(315, 205 + bounceY, 38, 24);
        ctx.strokeRect(367, 205 + bounceY, 38, 24);
        ctx.beginPath();
        ctx.moveTo(353, 217 + bounceY);
        ctx.lineTo(367, 217 + bounceY);
        ctx.stroke();

        // Mouth (Screaming / Talking Reaction)
        const mouthOpen = 8 + Math.abs(Math.sin(timeSec * 12)) * 18;
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.ellipse(360, 255 + bounceY, 18, mouthOpen, 0, 0, Math.PI * 2);
        ctx.fill();

        // Shoulders / Gaming Jersey
        ctx.fillStyle = '#2563eb';
        ctx.beginPath();
        ctx.ellipse(360, 390 + bounceY, 160, 110, 0, 0, Math.PI * 2);
        ctx.fill();

        // Audio Reactive Visualizer Waveform at bottom of facecam
        ctx.fillStyle = '#10b981';
        for (let b = 0; b < 24; b++) {
          const barH = 10 + Math.abs(Math.sin(timeSec * 15 + b * 0.4)) * 38;
          ctx.fillRect(80 + b * 24, topH - 24 - barH, 16, barH);
        }

        ctx.restore();

        // Neon Glow Border
        ctx.strokeStyle = getBorderColor(facecam.borderGlow);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(16, 16, 688, topH - 16, facecam.shape === 'circle' ? 220 : 16);
        ctx.stroke();

        // 2. BOTTOM 64%: 60 FPS GAMEPLAY ACTION (Swamp Boat & Supercar Chase)
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(16, bottomY, 688, bottomH, 16);
        ctx.clip();

        // Cyber Highway Sky
        const skyGrad = ctx.createLinearGradient(16, bottomY, 16, bottomY + 300);
        skyGrad.addColorStop(0, '#0a0017');
        skyGrad.addColorStop(1, '#ff0077');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(16, bottomY, 688, 300);

        // Synthwave Sun
        ctx.fillStyle = '#ffbe3b';
        ctx.beginPath();
        ctx.arc(360, bottomY + 220, 80, 0, Math.PI * 2);
        ctx.fill();

        // Perspective Highway Floor
        const roadY = bottomY + 280;
        const roadH = bottomH - 280;
        ctx.fillStyle = '#060012';
        ctx.fillRect(16, roadY, 688, roadH);

        // High Speed Moving Highway Grid Lines
        const speedOffset = (timeSec * 500) % 80;
        ctx.strokeStyle = '#00f3ff';
        ctx.lineWidth = 2;
        for (let l = -4; l <= 4; l++) {
          ctx.beginPath();
          ctx.moveTo(360 + l * 20, roadY);
          ctx.lineTo(360 + l * 180, bottomY + bottomH);
          ctx.stroke();
        }

        for (let g = 0; g < 8; g++) {
          const gy = roadY + Math.pow(g / 7, 2) * roadH + (speedOffset * (g / 7));
          if (gy < bottomY + bottomH) {
            ctx.strokeStyle = `rgba(255, 0, 119, ${0.2 + (g / 7) * 0.8})`;
            ctx.beginPath();
            ctx.moveTo(16, gy);
            ctx.lineTo(704, gy);
            ctx.stroke();
          }
        }

        // Chasing Supercar / Boat
        const carX = 360 + Math.sin(timeSec * 4) * 80;
        const carY = bottomY + bottomH - 120;
        // Tail lights
        ctx.fillStyle = '#ff0033';
        ctx.shadowColor = '#ff0033';
        ctx.shadowBlur = 20;
        ctx.fillRect(carX - 55, carY + 20, 30, 14);
        ctx.fillRect(carX + 25, carY + 20, 30, 14);
        ctx.shadowBlur = 0;

        // Police Siren Flashes (Red & Blue alternating)
        const copFlash = Math.floor(timeSec * 14) % 2 === 0;
        ctx.fillStyle = copFlash ? 'rgba(239, 68, 68, 0.25)' : 'rgba(59, 130, 246, 0.25)';
        ctx.fillRect(16, bottomY, 688, bottomH);

        ctx.restore();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(16, bottomY, 688, bottomH, 16);
        ctx.stroke();
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [facecam, gameplay, layout, canvasRef, videoRef, demoCanvasRef]);

  // Caption Word Calculator
  const words = (overlays.captionText || '').split(' ');
  const activeWordIndex = Math.floor(currentTime * 2.2) % (words.length || 1);
  const displayWords = words.slice(Math.max(0, activeWordIndex - 1), activeWordIndex + 2).join(' ');

  return (
    <div className="relative flex flex-col items-center w-full max-w-[340px] sm:max-w-[380px] mx-auto select-none gap-3">
      {/* 1. Header with Live 60 FPS Badge & Audio Toggle */}
      <div className="w-full flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5 text-xs font-bold text-white">
          <Tv className="w-4 h-4 text-violet-400" />
          <span>9:16 Shorts Output</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold">
            60 FPS HD
          </span>
        </div>

        <button
          type="button"
          onClick={toggleSoundFx}
          className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border transition-all ${
            soundFxEnabled
              ? 'bg-amber-500 text-black border-amber-300 shadow-sm'
              : 'bg-surface text-text-muted hover:text-white border-white/10'
          }`}
          title="Play Hype Stream Audio Effects"
        >
          {soundFxEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
          <span>{soundFxEnabled ? 'Sound ON' : 'Audio FX'}</span>
        </button>
      </div>

      {/* 2. Quick Clip Switcher Pills */}
      {clips.length > 0 && (
        <div className="w-full flex flex-col gap-1.5 p-2 rounded-xl bg-surface-elevated/70 border border-white/10 shadow-lg">
          <div className="flex items-center justify-between text-[11px] font-semibold text-text-secondary px-1">
            <span className="flex items-center gap-1 text-white">
              <Scissors className="w-3.5 h-3.5 text-amber-400" />
              <span>Select Viral Clip ({clips.length}):</span>
            </span>
            <span className="text-[10px] text-amber-300 font-mono font-bold">
              {formatTimestamp(activeClip?.startTime || 0)} - {formatTimestamp(activeClip?.endTime || 30)}
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {clips.map((clip, idx) => {
              const isSelected = clip.id === activeClip?.id;
              return (
                <button
                  key={clip.id}
                  type="button"
                  onClick={() => onSelectClip && onSelectClip(clip.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1 border ${
                    isSelected
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-black border-amber-300 shadow-[0_0_15px_rgba(251,191,36,0.4)] scale-105'
                      : 'bg-surface text-text-secondary hover:text-white border-white/10 hover:border-white/20'
                  }`}
                >
                  <Flame className={`w-3 h-3 ${isSelected ? 'fill-black' : 'text-amber-400'}`} />
                  <span>#{idx + 1} ({clip.score}%)</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. 9:16 VERTICAL PREVIEW FRAME (PHONE SHELL) */}
      <div className="relative w-full aspect-[9/16] rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl bg-black flex flex-col justify-between">
        {/* PERMANENT HIGH-PERFORMANCE 60 FPS CANVAS */}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-contain" />

        {/* VIRAL OVERLAYS */}
        <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-3 z-20">
          {/* Top Hook Retention Progress Bar */}
          {overlays.showProgressBar && (
            <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden mb-2">
              <div
                className="bg-gradient-to-r from-amber-400 via-red-500 to-violet-500 h-full transition-all duration-200"
                style={{ width: `${Math.min(100, (currentTime / clipDuration) * 100)}%` }}
              />
            </div>
          )}

          {/* Top Badges: Streamer Handle & Game Title */}
          <div className="flex items-center justify-between text-xs">
            {overlays.streamerTag && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur border border-white/15 text-[11px] font-bold text-white shadow-lg">
                {overlays.showLiveBadge && (
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                )}
                <span>{overlays.streamerTag}</span>
              </div>
            )}

            {overlays.gameTitle && (
              <div className="px-2.5 py-1 rounded-full bg-black/75 backdrop-blur border border-amber-400/30 text-[11px] font-bold text-amber-300 shadow-lg">
                {overlays.gameTitle}
              </div>
            )}
          </div>

          {/* Dynamic Viral Subtitles (Hormozi / MrBeast / Cyberpunk) */}
          {overlays.captionPreset !== 'none' && displayWords && (
            <div className="w-full text-center pb-8 flex flex-col items-center">
              {overlays.captionPreset === 'hormozi' && (
                <span className="px-3 py-1 rounded-lg bg-black/85 text-amber-300 font-extrabold text-lg sm:text-xl uppercase tracking-wide border-2 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.5)] transform -rotate-1 animate-pulse">
                  {displayWords}
                </span>
              )}
              {overlays.captionPreset === 'mrbeast' && (
                <span className="px-3 py-1 rounded-lg bg-sky-500 text-black font-black text-lg sm:text-xl uppercase tracking-wider shadow-2xl border-2 border-white transform scale-105">
                  {words[activeWordIndex] || displayWords}
                </span>
              )}
              {overlays.captionPreset === 'cyberpunk' && (
                <span className="px-3 py-1 rounded bg-black/90 text-cyan-300 font-mono font-bold text-sm sm:text-base border border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.6)]">
                  {overlays.captionText}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Floating Top Aspect Ratio Indicator */}
        <div className="absolute top-3 left-3 z-30 pointer-events-none">
          <span className="px-2 py-0.5 rounded-full bg-black/70 backdrop-blur border border-white/20 text-[9px] font-mono font-bold text-white/90">
            9:16 VERTICAL SHORT
          </span>
        </div>

        {/* Floating Bottom Time indicator */}
        <div className="absolute bottom-2 right-3 z-30 pointer-events-none text-[10px] font-mono text-white/80 bg-black/70 px-2 py-0.5 rounded border border-white/10">
          {activeClip ? `${formatTimestamp(activeClip.startTime)} - ${formatTimestamp(activeClip.endTime)}` : `${Math.floor(currentTime)}s / ${Math.floor(clipDuration)}s`}
        </div>
      </div>

      {/* 4. PRIMARY EXPORT BUTTON */}
      <button
        type="button"
        onClick={onOpenExport}
        className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(139,92,246,0.35)] transition-all transform hover:-translate-y-0.5 active:translate-y-0"
      >
        <Download className="w-4 h-4" />
        <span>Export 9:16 Viral Short (Free HD)</span>
      </button>

      {/* 5. Synchronize Live YouTube Stream Button */}
      {sourceType === 'youtube' && onSyncStream && (
        <button
          type="button"
          onClick={onSyncStream}
          className="w-full py-2 px-3 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
        >
          <Monitor className="w-3.5 h-3.5" />
          <span>⚡ Sync Live 60 FPS Frames for MP4 Export</span>
        </button>
      )}

      {/* 6. DEDICATED RIGHT-SIDE VIRAL CLIPS DECK */}
      {clips.length > 0 && (
        <div className="w-full flex flex-col gap-2 p-3 rounded-xl bg-surface-elevated/40 border border-white/10 shadow-lg mt-1">
          <div className="flex items-center justify-between text-xs font-semibold text-white pb-1.5 border-b border-white/[0.08]">
            <span className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>All Detected Clips ({clips.length})</span>
            </span>
            <span className="text-[10px] text-text-muted">Click to preview in 9:16</span>
          </div>

          <div className="flex flex-col gap-1.5 max-h-[280px] overflow-y-auto pr-1">
            {clips.map((clip, idx) => {
              const isSelected = clip.id === activeClip?.id;
              return (
                <div
                  key={clip.id}
                  onClick={() => onSelectClip && onSelectClip(clip.id)}
                  className={`p-2 rounded-lg border transition-all cursor-pointer flex flex-col gap-1 ${
                    isSelected
                      ? 'bg-amber-500/15 border-amber-400/60 shadow-[0_0_15px_rgba(251,191,36,0.15)] ring-1 ring-amber-400/40'
                      : 'bg-surface border-white/[0.06] hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-white/10 text-white">
                      #{idx + 1}
                    </span>
                    <span className="text-[10px] font-bold text-amber-300 flex items-center gap-0.5">
                      <Flame className="w-3 h-3 fill-current" />
                      <span>{clip.score}% Hype</span>
                    </span>
                  </div>

                  <h5 className="text-[11px] font-bold text-white line-clamp-1">{clip.title}</h5>

                  <div className="flex items-center justify-between text-[10px] text-text-secondary pt-0.5">
                    <span className="flex items-center gap-1 font-mono text-text-muted">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatTimestamp(clip.startTime)} - {formatTimestamp(clip.endTime)}</span>
                    </span>
                    {isSelected ? (
                      <span className="text-emerald-400 font-bold flex items-center gap-0.5">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Playing</span>
                      </span>
                    ) : (
                      <span className="text-amber-400/90 font-medium hover:underline flex items-center gap-0.5">
                        <span>Preview</span>
                        <ChevronRight className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
