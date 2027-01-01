'use client';

import React, { useRef, useState, useEffect } from 'react';
import {
  Camera,
  Gamepad2,
  Move,
  Maximize2,
  Sparkles,
  Check,
  RotateCcw,
  Youtube,
  Tv,
  Monitor,
  Flame,
  Volume2,
  VolumeX,
  Eye,
  EyeOff,
  ExternalLink,
  Play,
} from 'lucide-react';
import { FacecamConfig, GameplayConfig, SourceType, formatTimestamp } from './types';

interface InteractiveCropperProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  demoCanvasRef: React.RefObject<HTMLCanvasElement>;
  sourceType: SourceType;
  youtubeId?: string | null;
  activeClipStartTime?: number;
  facecam: FacecamConfig;
  gameplay: GameplayConfig;
  onUpdateFacecam: (cfg: Partial<FacecamConfig>) => void;
  onUpdateGameplay: (cfg: Partial<GameplayConfig>) => void;
  onSyncStream?: () => void;
  onSwitchToDemo?: () => void;
}

export const InteractiveCropper: React.FC<InteractiveCropperProps> = ({
  videoRef,
  demoCanvasRef,
  sourceType,
  youtubeId,
  activeClipStartTime = 2260,
  facecam,
  gameplay,
  onUpdateFacecam,
  onUpdateGameplay,
  onSyncStream,
  onSwitchToDemo,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Audio and Player State
  const [isMuted, setIsMuted] = useState(false);
  const [showCropBoxes, setShowCropBoxes] = useState(true);
  const [currentSeekTime, setCurrentSeekTime] = useState<number>(activeClipStartTime);
  const [playerReloadKey, setPlayerReloadKey] = useState(0);

  // Keep seek time updated when parent passes new clip start time
  useEffect(() => {
    if (activeClipStartTime !== undefined) {
      setCurrentSeekTime(activeClipStartTime);
    }
  }, [activeClipStartTime]);

  // Active dragging state
  const [activeTarget, setActiveTarget] = useState<'facecam' | 'gameplay'>('facecam');
  const [isDragging, setIsDragging] = useState(false);
  const [dragMode, setDragMode] = useState<'move' | 'resize'>('move');
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [initialBox, setInitialBox] = useState({ x: 0, y: 0, width: 0, height: 0 });

  // Quick Facecam Presets
  const setFacecamPreset = (preset: 'carry' | 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left') => {
    switch (preset) {
      case 'carry':
      case 'bottom-left':
        onUpdateFacecam({ x: 2, y: 55, width: 28, height: 40 });
        break;
      case 'top-right':
        onUpdateFacecam({ x: 70, y: 6, width: 26, height: 36 });
        break;
      case 'top-left':
        onUpdateFacecam({ x: 4, y: 6, width: 26, height: 36 });
        break;
      case 'bottom-right':
        onUpdateFacecam({ x: 70, y: 56, width: 26, height: 36 });
        break;
    }
  };

  // Quick Gameplay Presets
  const setGameplayPreset = (preset: 'boat' | 'center' | 'wide' | 'bottom') => {
    switch (preset) {
      case 'boat':
      case 'center':
        onUpdateGameplay({ x: 25, y: 15, width: 70, height: 75 });
        break;
      case 'wide':
        onUpdateGameplay({ x: 5, y: 8, width: 90, height: 84 });
        break;
      case 'bottom':
        onUpdateGameplay({ x: 15, y: 25, width: 70, height: 70 });
        break;
    }
  };

  // Pointer Down for Move or Resize
  const handlePointerDown = (
    e: React.PointerEvent,
    target: 'facecam' | 'gameplay',
    mode: 'move' | 'resize'
  ) => {
    e.stopPropagation();
    e.preventDefault();
    setActiveTarget(target);
    setDragMode(mode);
    setIsDragging(true);
    setStartPos({ x: e.clientX, y: e.clientY });

    const current = target === 'facecam' ? facecam : gameplay;
    setInitialBox({
      x: current.x,
      y: current.y,
      width: current.width,
      height: current.height,
    });

    try {
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    } catch {}
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const deltaX = ((e.clientX - startPos.x) / rect.width) * 100;
    const deltaY = ((e.clientY - startPos.y) / rect.height) * 100;

    if (dragMode === 'move') {
      const newX = Math.max(0, Math.min(100 - initialBox.width, initialBox.x + deltaX));
      const newY = Math.max(0, Math.min(100 - initialBox.height, initialBox.y + deltaY));

      if (activeTarget === 'facecam') {
        onUpdateFacecam({ x: Math.round(newX), y: Math.round(newY) });
      } else {
        onUpdateGameplay({ x: Math.round(newX), y: Math.round(newY) });
      }
    } else if (dragMode === 'resize') {
      if (activeTarget === 'facecam') {
        const newW = Math.max(16, Math.min(48, Math.min(100 - initialBox.x, initialBox.width + deltaX)));
        const newH = Math.max(22, Math.min(65, Math.min(100 - initialBox.y, newW * 1.35)));
        onUpdateFacecam({ width: Math.round(newW), height: Math.round(newH) });
      } else {
        const newW = Math.max(25, Math.min(98, Math.min(100 - initialBox.x, initialBox.width + deltaX)));
        const newH = Math.max(25, Math.min(98, Math.min(100 - initialBox.y, initialBox.height + deltaY)));
        onUpdateGameplay({ width: Math.round(newW), height: Math.round(newH) });
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    try {
      (e.currentTarget as Element).releasePointerCapture(e.pointerId);
    } catch {}
    setIsDragging(false);
  };

  const handleSeekTimestamp = (secs: number) => {
    setCurrentSeekTime(secs);
    setPlayerReloadKey((k) => k + 1);
  };

  // Build clean, reliable YouTube embed URL
  // Omitting origin and enablejsapi prevents origin handshake errors on localhost
  // Mute is user-configurable; playsinline allows seamless inline playback
  const ytSrc = youtubeId
    ? `https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=${isMuted ? 1 : 0}&controls=1&playsinline=1&rel=0${
        currentSeekTime > 0 ? `&start=${Math.floor(currentSeekTime)}` : ''
      }`
    : '';

  return (
    <div className="flex flex-col gap-3 w-full bg-surface-elevated/40 border border-white/10 rounded-xl p-3 sm:p-4 shadow-xl">
      {/* Header with Mode Toggle & Description */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-violet-500/20 text-violet-300">
            <Camera className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-xs sm:text-sm font-semibold text-white flex items-center gap-1.5">
              <span>Interactive Dual-Target Cropper</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30 font-mono">
                16:9 Source
              </span>
            </h3>
            <p className="text-[11px] text-text-secondary">
              Position the <strong className="text-violet-400">Purple Box</strong> on Streamer & <strong className="text-emerald-400">Green Box</strong> on Gameplay
            </p>
          </div>
        </div>

        {/* Toolbar: Audio, Box Visibility & Target Switcher */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Audio Unmute Toggle */}
          <button
            type="button"
            onClick={() => {
              setIsMuted(!isMuted);
              setPlayerReloadKey((k) => k + 1);
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition-all ${
              !isMuted
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm'
                : 'bg-red-500/20 text-red-300 border-red-500/40'
            }`}
            title="Toggle Sound ON/OFF"
          >
            {!isMuted ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                <span>Audio: ON (Unmuted)</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-red-400" />
                <span>Audio: Muted</span>
              </>
            )}
          </button>

          {/* Toggle Bounding Boxes Visibility (Unobstructed click mode) */}
          <button
            type="button"
            onClick={() => setShowCropBoxes(!showCropBoxes)}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-surface text-text-secondary hover:text-white border border-white/10 text-xs transition-colors"
            title="Hide or Show crop boxes to click YouTube controls easily"
          >
            {showCropBoxes ? (
              <>
                <Eye className="w-3.5 h-3.5 text-violet-400" />
                <span>Crop Boxes</span>
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5 text-text-muted" />
                <span>Boxes Hidden</span>
              </>
            )}
          </button>

          {/* Target Switcher Buttons */}
          <div className="flex items-center p-0.5 bg-surface rounded-lg border border-white/10 text-xs">
            <button
              type="button"
              onClick={() => {
                setActiveTarget('facecam');
                setShowCropBoxes(true);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-all font-medium ${
                activeTarget === 'facecam' && showCropBoxes
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-text-muted hover:text-white'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Facecam</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTarget('gameplay');
                setShowCropBoxes(true);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-all font-medium ${
                activeTarget === 'gameplay' && showCropBoxes
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-text-muted hover:text-white'
              }`}
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>Gameplay</span>
            </button>
          </div>
        </div>
      </div>

      {/* 16:9 Interactive Source Stage */}
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="relative w-full aspect-video bg-black rounded-lg overflow-hidden border border-white/10 select-none shadow-2xl"
        style={{ touchAction: 'none' }}
      >
        {/* ======================================================== */}
        {/* A. VISIBLE VIDEO / STREAM MEDIA LAYER                     */}
        {/* ======================================================== */}

        {/* 1. YouTube Embedded Stream IFrame */}
        {sourceType === 'youtube' && youtubeId ? (
          <iframe
            key={`yt-player-${youtubeId}-${playerReloadKey}`}
            src={ytSrc}
            title="YouTube Live Stream"
            className="absolute inset-0 w-full h-full object-cover pointer-events-auto border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          /* 2. Direct Video / Live Stream Canvas */
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted={isMuted}
            loop
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
        )}

        {/* Fallback Demo Canvas Render if video is paused/syncing */}
        {sourceType === 'demo' && (
          <canvas
            ref={demoCanvasRef}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-0"
          />
        )}

        {/* ======================================================== */}
        {/* B. INTERACTIVE BOUNDING BOXES OVER THE VIDEO             */}
        {/* ======================================================== */}
        {showCropBoxes && (
          <>
            {/* 1. GREEN GAMEPLAY BOUNDING BOX */}
            <div
              style={{
                left: `${gameplay.x}%`,
                top: `${gameplay.y}%`,
                width: `${gameplay.width}%`,
                height: `${gameplay.height}%`,
              }}
              className={`absolute rounded border-2 transition-colors pointer-events-none ${
                activeTarget === 'gameplay'
                  ? 'border-emerald-400 bg-emerald-500/10 shadow-[0_0_25px_rgba(52,211,153,0.3)] z-20'
                  : 'border-emerald-500/50 bg-emerald-500/5 hover:border-emerald-400 z-10'
              }`}
            >
              {/* Label Pill & Drag Handle (Captures move pointer events) */}
              <div
                onPointerDown={(e) => handlePointerDown(e, 'gameplay', 'move')}
                className="absolute top-1 left-1 flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/90 backdrop-blur border border-emerald-400/50 text-[10px] font-bold text-emerald-300 pointer-events-auto cursor-grab active:cursor-grabbing shadow-lg select-none"
              >
                <Gamepad2 className="w-3 h-3 text-emerald-400" />
                <span>GAMEPLAY FOCUS</span>
                <Move className="w-2.5 h-2.5 text-emerald-300/70 ml-0.5" />
              </div>

              {/* Top Edge Move Bar */}
              <div
                onPointerDown={(e) => handlePointerDown(e, 'gameplay', 'move')}
                className="absolute inset-x-0 top-0 h-4 pointer-events-auto cursor-grab active:cursor-grabbing"
              />

              {/* Resize Handle */}
              <div
                onPointerDown={(e) => handlePointerDown(e, 'gameplay', 'resize')}
                className="absolute bottom-0 right-0 w-6 h-6 bg-emerald-400 rounded-tl cursor-se-resize flex items-center justify-center shadow-lg pointer-events-auto z-30"
              >
                <Maximize2 className="w-3.5 h-3.5 text-black" />
              </div>
            </div>

            {/* 2. PURPLE FACECAM BOUNDING BOX */}
            <div
              style={{
                left: `${facecam.x}%`,
                top: `${facecam.y}%`,
                width: `${facecam.width}%`,
                height: `${facecam.height}%`,
              }}
              className={`absolute rounded border-2 transition-colors pointer-events-none ${
                activeTarget === 'facecam'
                  ? 'border-violet-400 bg-violet-500/15 shadow-[0_0_30px_rgba(139,92,246,0.4)] z-30'
                  : 'border-violet-500/60 bg-violet-500/5 hover:border-violet-400 z-20'
              }`}
            >
              {/* Label Pill & Drag Handle */}
              <div
                onPointerDown={(e) => handlePointerDown(e, 'facecam', 'move')}
                className="absolute top-1 left-1 flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/90 backdrop-blur border border-violet-400/50 text-[10px] font-bold text-violet-300 pointer-events-auto cursor-grab active:cursor-grabbing shadow-lg select-none"
              >
                <Camera className="w-3 h-3 text-violet-400" />
                <span>STREAMER CAM</span>
                <Move className="w-2.5 h-2.5 text-violet-300/70 ml-0.5" />
              </div>

              {/* Top Edge Move Bar */}
              <div
                onPointerDown={(e) => handlePointerDown(e, 'facecam', 'move')}
                className="absolute inset-x-0 top-0 h-4 pointer-events-auto cursor-grab active:cursor-grabbing"
              />

              {/* Resize Handle */}
              <div
                onPointerDown={(e) => handlePointerDown(e, 'facecam', 'resize')}
                className="absolute bottom-0 right-0 w-6 h-6 bg-violet-400 rounded-tl cursor-se-resize flex items-center justify-center shadow-lg pointer-events-auto z-30"
              >
                <Maximize2 className="w-3.5 h-3.5 text-black" />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Timestamp Seek Toolbar & Stream Helpers */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-surface border border-white/[0.08] text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-semibold text-text-muted flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>Seek Viral Moment:</span>
          </span>
          <button
            type="button"
            onClick={() => handleSeekTimestamp(2260)}
            className={`px-2 py-1 rounded text-[11px] font-mono font-bold transition-all ${
              currentSeekTime === 2260
                ? 'bg-amber-500 text-black shadow-sm'
                : 'bg-white/5 text-text-secondary hover:text-white'
            }`}
          >
            🚤 Clip 1 (37:40)
          </button>
          <button
            type="button"
            onClick={() => handleSeekTimestamp(860)}
            className={`px-2 py-1 rounded text-[11px] font-mono font-bold transition-all ${
              currentSeekTime === 860
                ? 'bg-amber-500 text-black shadow-sm'
                : 'bg-white/5 text-text-secondary hover:text-white'
            }`}
          >
            🚗 Clip 2 (14:20)
          </button>
          <button
            type="button"
            onClick={() => handleSeekTimestamp(3130)}
            className={`px-2 py-1 rounded text-[11px] font-mono font-bold transition-all ${
              currentSeekTime === 3130
                ? 'bg-amber-500 text-black shadow-sm'
                : 'bg-white/5 text-text-secondary hover:text-white'
            }`}
          >
            💥 Clip 3 (52:10)
          </button>
        </div>

        <div className="flex items-center gap-2">
          {sourceType === 'youtube' && youtubeId && (
            <a
              href={`https://www.youtube.com/watch?v=${youtubeId}&t=${Math.floor(currentSeekTime)}s`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] text-text-muted hover:text-white transition-colors"
            >
              <span>Open on YouTube</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          {onSwitchToDemo && (
            <button
              type="button"
              onClick={onSwitchToDemo}
              className="px-2 py-1 rounded bg-violet-600/20 hover:bg-violet-600/30 text-violet-300 border border-violet-500/30 text-[11px] font-semibold transition-all"
            >
              🎮 60 FPS Vice City Mode
            </button>
          )}
        </div>
      </div>

      {/* Bottom Bar: 1-Click Quick Snaps for Camera & Game Position */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/[0.08] text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-text-muted font-medium">Facecam Snap:</span>
          <button
            type="button"
            onClick={() => setFacecamPreset('carry')}
            className="px-2 py-1 rounded bg-violet-600/30 hover:bg-violet-600/50 text-violet-200 border border-violet-500/40 text-[11px] font-bold transition-all flex items-center gap-1"
          >
            <span>🎯 CarryCam (Bottom-Left)</span>
          </button>
          <button
            type="button"
            onClick={() => setFacecamPreset('top-right')}
            className="px-2 py-1 rounded bg-surface hover:bg-white/10 text-text-secondary hover:text-white border border-white/10 text-[11px] transition-all"
          >
            Top-Right
          </button>
          <button
            type="button"
            onClick={() => setFacecamPreset('top-left')}
            className="px-2 py-1 rounded bg-surface hover:bg-white/10 text-text-secondary hover:text-white border border-white/10 text-[11px] transition-all"
          >
            Top-Left
          </button>
          <button
            type="button"
            onClick={() => setFacecamPreset('bottom-right')}
            className="px-2 py-1 rounded bg-surface hover:bg-white/10 text-text-secondary hover:text-white border border-white/10 text-[11px] transition-all"
          >
            Bottom-Right
          </button>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-text-muted font-medium">Game Crop:</span>
          <button
            type="button"
            onClick={() => setGameplayPreset('boat')}
            className="px-2 py-1 rounded bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-200 border border-emerald-500/40 text-[11px] font-bold transition-all flex items-center gap-1"
          >
            <span>🚤 Boat / Center</span>
          </button>
          <button
            type="button"
            onClick={() => setGameplayPreset('wide')}
            className="px-2 py-1 rounded bg-surface hover:bg-white/10 text-text-secondary hover:text-white border border-white/10 text-[11px] transition-all"
          >
            Full Width
          </button>
        </div>
      </div>
    </div>
  );
};
