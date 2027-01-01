'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, Maximize2, Move, Crosshair } from 'lucide-react';
import {
  CropRectPct,
  CropShape,
  GridOverlay,
  MediaKind,
  TransformSettings,
} from './types';

type HandleId = 'move' | 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

interface InteractiveCropCanvasProps {
  mediaKind: MediaKind;
  mediaUrl: string;
  naturalWidth: number;
  naturalHeight: number;
  crop: CropRectPct;
  aspectRatio: number | null; // target width/height ratio
  shape: CropShape;
  cornerRadius: number;
  grid: GridOverlay;
  transform: TransformSettings;
  videoRef: React.RefObject<HTMLVideoElement>;
  imageRef: React.RefObject<HTMLImageElement>;
  duration: number;
  currentTime: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSeek: (t: number) => void;
  onCropChange: (next: CropRectPct) => void;
  onCropCommit: (finalCrop: CropRectPct) => void;
  onMediaReady: (w: number, h: number, dur?: number) => void;
}

const MIN_PCT = 5;

export const InteractiveCropCanvas: React.FC<InteractiveCropCanvasProps> = ({
  mediaKind,
  mediaUrl,
  naturalWidth,
  naturalHeight,
  crop,
  aspectRatio,
  shape,
  cornerRadius,
  grid,
  transform,
  videoRef,
  imageRef,
  duration,
  currentTime,
  isPlaying,
  onTogglePlay,
  onSeek,
  onCropChange,
  onCropCommit,
  onMediaReady,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [dragState, setDragState] = useState<{
    handle: HandleId;
    startX: number;
    startY: number;
    initial: CropRectPct;
    rectW: number;
    rectH: number;
  } | null>(null);
  const [snapCenterX, setSnapCenterX] = useState(false);
  const [snapCenterY, setSnapCenterY] = useState(false);

  // Convert a crop rect in pct to natural pixel dimensions
  const pxX = Math.round((crop.x / 100) * naturalWidth);
  const pxY = Math.round((crop.y / 100) * naturalHeight);
  const pxW = Math.round((crop.width / 100) * naturalWidth);
  const pxH = Math.round((crop.height / 100) * naturalHeight);

  const handlePointerDown = (e: React.PointerEvent, handle: HandleId) => {
    e.stopPropagation();
    e.preventDefault();
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setDragState({
      handle,
      startX: e.clientX,
      startY: e.clientY,
      initial: { ...crop },
      rectW: rect.width,
      rectH: rect.height,
    });
    try {
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    } catch {}
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragState) return;
    const { handle, startX, startY, initial, rectW, rectH } = dragState;
    const dxPct = ((e.clientX - startX) / rectW) * 100;
    const dyPct = ((e.clientY - startY) / rectH) * 100;

    let next: CropRectPct = { ...initial };
    const mediaAspect = rectW / Math.max(1, rectH);

    if (handle === 'move') {
      let nx = Math.max(0, Math.min(100 - initial.width, initial.x + dxPct));
      let ny = Math.max(0, Math.min(100 - initial.height, initial.y + dyPct));

      // Smart snap to center axes
      const cx = nx + initial.width / 2;
      const cy = ny + initial.height / 2;
      if (Math.abs(cx - 50) < 1.2) {
        nx = 50 - initial.width / 2;
        setSnapCenterX(true);
      } else {
        setSnapCenterX(false);
      }
      if (Math.abs(cy - 50) < 1.2) {
        ny = 50 - initial.height / 2;
        setSnapCenterY(true);
      } else {
        setSnapCenterY(false);
      }

      next = { ...initial, x: nx, y: ny };
    } else {
      setSnapCenterX(false);
      setSnapCenterY(false);

      let left = initial.x;
      let top = initial.y;
      let right = initial.x + initial.width;
      let bottom = initial.y + initial.height;

      if (handle.includes('w')) left = Math.max(0, Math.min(right - MIN_PCT, initial.x + dxPct));
      if (handle.includes('e')) right = Math.min(100, Math.max(left + MIN_PCT, initial.x + initial.width + dxPct));
      if (handle.includes('n')) top = Math.max(0, Math.min(bottom - MIN_PCT, initial.y + dyPct));
      if (handle.includes('s')) bottom = Math.min(100, Math.max(top + MIN_PCT, initial.y + initial.height + dyPct));

      let w = right - left;
      let h = bottom - top;

      // Enforce locked aspect ratio if set
      if (aspectRatio && aspectRatio > 0) {
        const ratioInPct = aspectRatio / mediaAspect; // (w% / h%) = ratio / mediaAspect
        if (handle === 'n' || handle === 's') {
          w = h * ratioInPct;
          const midX = (initial.x + initial.x + initial.width) / 2;
          left = midX - w / 2;
          if (left < 0) {
            left = 0;
            w = Math.min(100, w);
            h = w / ratioInPct;
          }
          if (left + w > 100) {
            left = 100 - w;
            if (left < 0) {
              left = 0;
              w = 100;
              h = w / ratioInPct;
            }
          }
          if (handle === 'n') top = bottom - h;
        } else {
          h = w / ratioInPct;
          if (handle.includes('n')) {
            top = bottom - h;
            if (top < 0) {
              top = 0;
              h = bottom;
              w = h * ratioInPct;
              if (handle.includes('w')) left = right - w;
            }
          } else {
            if (top + h > 100) {
              h = 100 - top;
              w = h * ratioInPct;
              if (handle.includes('w')) left = right - w;
            }
          }
        }
      }

      next = {
        x: Math.max(0, Math.min(99, left)),
        y: Math.max(0, Math.min(99, top)),
        width: Math.max(MIN_PCT, Math.min(100 - Math.max(0, left), w)),
        height: Math.max(MIN_PCT, Math.min(100 - Math.max(0, top), h)),
      };
    }

    onCropChange(next);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!dragState) return;
    try {
      (e.currentTarget as Element).releasePointerCapture(e.pointerId);
    } catch {}
    setDragState(null);
    setSnapCenterX(false);
    setSnapCenterY(false);
    onCropCommit(crop);
  };

  // Keyboard arrow nudge support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      const step = e.shiftKey ? 2.5 : 0.4;
      let dx = 0;
      let dy = 0;
      if (e.key === 'ArrowLeft') dx = -step;
      else if (e.key === 'ArrowRight') dx = step;
      else if (e.key === 'ArrowUp') dy = -step;
      else if (e.key === 'ArrowDown') dy = step;
      else return;
      e.preventDefault();
      const next: CropRectPct = {
        ...crop,
        x: Math.max(0, Math.min(100 - crop.width, crop.x + dx)),
        y: Math.max(0, Math.min(100 - crop.height, crop.y + dy)),
      };
      onCropChange(next);
      onCropCommit(next);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [crop, onCropChange, onCropCommit]);

  // Shape CSS radius for live preview
  const getCropBorderRadius = () => {
    if (shape === 'circle' || shape === 'ellipse') return '9999px';
    if (shape === 'rounded') return `${Math.round((cornerRadius / 100) * 50)}%`;
    if (shape === 'squircle') return '26%';
    return '2px';
  };

  const mediaTransformCss = `rotate(${transform.rotation}deg) scale(${
    transform.flipH ? -1 : 1
  }, ${transform.flipV ? -1 : 1})`;

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Top Stage Info Bar */}
      <div className="px-3.5 py-2.5 rounded-2xl bg-[#111214] border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-mono font-bold text-[10px] uppercase">
            {mediaKind}
          </span>
          <span className="text-text-secondary font-mono text-[11px]">
            Source: <strong className="text-white">{naturalWidth} × {naturalHeight}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px]">
          <span className="px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 text-cyan-300 font-bold">
            Crop: {pxW} × {pxH} px
          </span>
          <span className="hidden sm:inline text-text-muted">
            ({pxX}, {pxY})
          </span>
        </div>
      </div>

      {/* Interactive Crop Stage */}
      <div className="w-full rounded-3xl bg-[#070709] border border-white/10 p-3 sm:p-5 flex items-center justify-center shadow-2xl min-h-[340px] max-h-[620px] overflow-hidden">
        <div
          ref={stageRef}
          className="relative inline-block max-w-full max-h-[540px] select-none overflow-hidden rounded-lg"
          style={{
            touchAction: 'none',
            backgroundImage:
              'linear-gradient(45deg, #16161b 25%, transparent 25%), linear-gradient(-45deg, #16161b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #16161b 75%), linear-gradient(-45deg, transparent 75%, #16161b 75%)',
            backgroundSize: '18px 18px',
            backgroundPosition: '0 0, 0 9px, 9px -9px, -9px 0px',
          }}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
          {/* Media Element */}
          {mediaKind === 'video' ? (
            <video
              ref={videoRef}
              src={mediaUrl}
              playsInline
              loop
              muted
              autoPlay
              onLoadedMetadata={(e) => {
                const v = e.currentTarget;
                onMediaReady(v.videoWidth || 1280, v.videoHeight || 720, v.duration || 0);
              }}
              className="block max-w-full max-h-[540px] w-auto h-auto pointer-events-none transition-transform duration-100"
              style={{ transform: mediaTransformCss }}
            />
          ) : (
            <img
              ref={imageRef}
              src={mediaUrl}
              alt="Media to crop"
              draggable={false}
              onLoad={(e) => {
                const img = e.currentTarget;
                onMediaReady(img.naturalWidth || 1280, img.naturalHeight || 720);
              }}
              className="block max-w-full max-h-[540px] w-auto h-auto pointer-events-none transition-transform duration-100"
              style={{ transform: mediaTransformCss }}
            />
          )}

          {/* Snap-to-Center Guides */}
          {snapCenterX && (
            <div className="absolute inset-y-0 left-1/2 w-[1.5px] -ml-[0.75px] bg-cyan-400 shadow-[0_0_8px_#22d3ee] pointer-events-none z-30" />
          )}
          {snapCenterY && (
            <div className="absolute inset-x-0 top-1/2 h-[1.5px] -mt-[0.75px] bg-cyan-400 shadow-[0_0_8px_#22d3ee] pointer-events-none z-30" />
          )}

          {/* Interactive Crop Selection Box with Dark Outer Cutout */}
          <div
            onPointerDown={(e) => handlePointerDown(e, 'move')}
            style={{
              left: `${crop.x}%`,
              top: `${crop.y}%`,
              width: `${crop.width}%`,
              height: `${crop.height}%`,
              borderRadius: getCropBorderRadius(),
              boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.68)',
            }}
            className="absolute border-2 border-cyan-400 cursor-move z-20 transition-[border-radius] duration-150"
          >
            {/* Grid Overlays */}
            {grid === 'thirds' && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ borderRadius: getCropBorderRadius() }}>
                <div className="absolute inset-y-0 left-1/3 w-px bg-white/35" />
                <div className="absolute inset-y-0 left-2/3 w-px bg-white/35" />
                <div className="absolute inset-x-0 top-1/3 h-px bg-white/35" />
                <div className="absolute inset-x-0 top-2/3 h-px bg-white/35" />
              </div>
            )}

            {grid === 'golden' && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ borderRadius: getCropBorderRadius() }}>
                <div className="absolute inset-y-0 left-[38.2%] w-px bg-amber-300/45" />
                <div className="absolute inset-y-0 left-[61.8%] w-px bg-amber-300/45" />
                <div className="absolute inset-x-0 top-[38.2%] h-px bg-amber-300/45" />
                <div className="absolute inset-x-0 top-[61.8%] h-px bg-amber-300/45" />
              </div>
            )}

            {grid === 'crosshair' && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <Crosshair className="w-6 h-6 text-cyan-300/80" />
              </div>
            )}

            {/* Floating Live Size Pill */}
            <div className="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-black/85 border border-cyan-400/50 text-[10px] font-mono font-bold text-cyan-300 whitespace-nowrap pointer-events-none shadow-lg">
              {pxW} × {pxH}
            </div>

            {/* Subtle Center Move Indicator */}
            {dragState?.handle === 'move' && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="p-1.5 rounded-full bg-black/60 text-white">
                  <Move className="w-3.5 h-3.5" />
                </span>
              </div>
            )}

            {/* 8 Resize Handles */}
            {/* Corners */}
            <div
              onPointerDown={(e) => handlePointerDown(e, 'nw')}
              className="absolute -top-2 -left-2 w-4 h-4 rounded-sm bg-white border-2 border-cyan-500 cursor-nw-resize shadow-md z-30"
            />
            <div
              onPointerDown={(e) => handlePointerDown(e, 'ne')}
              className="absolute -top-2 -right-2 w-4 h-4 rounded-sm bg-white border-2 border-cyan-500 cursor-ne-resize shadow-md z-30"
            />
            <div
              onPointerDown={(e) => handlePointerDown(e, 'sw')}
              className="absolute -bottom-2 -left-2 w-4 h-4 rounded-sm bg-white border-2 border-cyan-500 cursor-sw-resize shadow-md z-30"
            />
            <div
              onPointerDown={(e) => handlePointerDown(e, 'se')}
              className="absolute -bottom-2 -right-2 w-4 h-4 rounded-sm bg-cyan-400 border-2 border-white cursor-se-resize shadow-md flex items-center justify-center z-30"
            >
              <Maximize2 className="w-2.5 h-2.5 text-black" />
            </div>

            {/* Edges */}
            <div
              onPointerDown={(e) => handlePointerDown(e, 'n')}
              className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-8 h-3 rounded-full bg-white/90 border border-cyan-500 cursor-n-resize shadow z-30"
            />
            <div
              onPointerDown={(e) => handlePointerDown(e, 's')}
              className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-8 h-3 rounded-full bg-white/90 border border-cyan-500 cursor-s-resize shadow z-30"
            />
            <div
              onPointerDown={(e) => handlePointerDown(e, 'w')}
              className="absolute top-1/2 -left-1.5 -translate-y-1/2 w-3 h-8 rounded-full bg-white/90 border border-cyan-500 cursor-w-resize shadow z-30"
            />
            <div
              onPointerDown={(e) => handlePointerDown(e, 'e')}
              className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-3 h-8 rounded-full bg-white/90 border border-cyan-500 cursor-e-resize shadow z-30"
            />
          </div>
        </div>
      </div>

      {/* Video Playback Scrubber */}
      {mediaKind === 'video' && duration > 0 && (
        <div className="p-3 rounded-2xl bg-[#111214] border border-white/10 flex items-center gap-3">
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
            max={Math.max(0.1, duration)}
            step={0.05}
            value={currentTime}
            onChange={(e) => onSeek(Number(e.target.value))}
            className="flex-1 h-1.5 bg-white/15 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />

          <span className="text-xs font-mono text-text-secondary flex-shrink-0">
            {currentTime.toFixed(1)}s / {duration.toFixed(1)}s
          </span>
        </div>
      )}

      <p className="text-[11px] text-text-muted text-center">
        Tip: Drag handles to resize, drag inside to move (auto-snaps to center), or use <strong className="text-white">Arrow Keys</strong> to nudge (<strong className="text-white">Shift+Arrow</strong> for faster nudge).
      </p>
    </div>
  );
};
