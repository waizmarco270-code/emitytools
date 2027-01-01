'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Columns, Loader2, Sparkles } from 'lucide-react';
import {
  BgBackdropSettings,
  BgSubjectFx,
  BrushTool,
  GRADIENT_PRESETS,
} from './types';

interface BgEditorCanvasProps {
  originalImg: HTMLImageElement | null;
  maskCanvasRef: React.RefObject<HTMLCanvasElement>;
  outputCanvasRef: React.RefObject<HTMLCanvasElement>;
  maskVersion: number;
  backdrop: BgBackdropSettings;
  fx: BgSubjectFx;
  brushTool: BrushTool;
  brushSize: number;
  showBeforeAfter: boolean;
  isProcessing: boolean;
  progressLabel: string;
  progressPct: number;
  onToggleBeforeAfter: () => void;
  onMaskEdited: () => void;
  onPushMaskUndo: () => void;
}

export const BgEditorCanvas: React.FC<BgEditorCanvasProps> = ({
  originalImg,
  maskCanvasRef,
  outputCanvasRef,
  maskVersion,
  backdrop,
  fx,
  brushTool,
  brushSize,
  showBeforeAfter,
  isProcessing,
  progressLabel,
  progressPct,
  onToggleBeforeAfter,
  onMaskEdited,
  onPushMaskUndo,
}) => {
  const [splitPct, setSplitPct] = useState(50);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);
  const [isPainting, setIsPainting] = useState(false);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const customBgImgRef = useRef<HTMLImageElement | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // Cache custom backdrop image
  useEffect(() => {
    if (!backdrop.customBgDataUrl) {
      customBgImgRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      customBgImgRef.current = img;
      onMaskEdited();
    };
    img.src = backdrop.customBgDataUrl;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backdrop.customBgDataUrl]);

  // Composite final canvas whenever mask, backdrop, or FX change
  useEffect(() => {
    const outCanvas = outputCanvasRef.current;
    const maskCanvas = maskCanvasRef.current;
    if (!outCanvas || !originalImg) return;

    const w = originalImg.naturalWidth || 900;
    const h = originalImg.naturalHeight || 900;
    if (outCanvas.width !== w || outCanvas.height !== h) {
      outCanvas.width = w;
      outCanvas.height = h;
    }

    const ctx = outCanvas.getContext('2d')!;
    ctx.clearRect(0, 0, w, h);

    // 1. Draw Backdrop Layer
    if (backdrop.mode === 'solid') {
      ctx.fillStyle = backdrop.solidColor || '#ffffff';
      ctx.fillRect(0, 0, w, h);
    } else if (backdrop.mode === 'gradient') {
      const preset =
        GRADIENT_PRESETS.find((g) => g.id === backdrop.gradientId) || GRADIENT_PRESETS[0];
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, preset.stops[0]);
      grad.addColorStop(1, preset.stops[1]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    } else if (backdrop.mode === 'blur') {
      ctx.save();
      ctx.filter = `blur(${fx.blurAmount}px)`;
      ctx.drawImage(originalImg, -30, -30, w + 60, h + 60);
      ctx.restore();
      ctx.filter = 'none';
    } else if (backdrop.mode === 'image' && customBgImgRef.current) {
      const bgImg = customBgImgRef.current;
      const srcAspect = bgImg.width / Math.max(1, bgImg.height);
      const dstAspect = w / Math.max(1, h);
      let dw = w;
      let dh = h;
      if (srcAspect > dstAspect) dw = dh * srcAspect;
      else dh = dw / srcAspect;
      ctx.drawImage(bgImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
    }

    const hasCutout = maskCanvas && maskCanvas.width > 0;
    const subjectSource: CanvasImageSource = hasCutout ? maskCanvas : originalImg;

    // 2. YouTube Thumbnail Outline Stroke (8-direction crisp silhouette dilation)
    if (hasCutout && fx.outlineEnabled && fx.outlineWidth > 0) {
      const temp = document.createElement('canvas');
      temp.width = w;
      temp.height = h;
      const tCtx = temp.getContext('2d')!;
      tCtx.drawImage(subjectSource, 0, 0, w, h);
      tCtx.globalCompositeOperation = 'source-in';
      tCtx.fillStyle = fx.outlineColor || '#ffffff';
      tCtx.fillRect(0, 0, w, h);

      const ow = fx.outlineWidth;
      const steps = 12;
      for (let i = 0; i < steps; i++) {
        const angle = (i / steps) * Math.PI * 2;
        ctx.drawImage(temp, Math.cos(angle) * ow, Math.sin(angle) * ow, w, h);
      }
    }

    // 3. Drop Shadow + Subject Cutout
    ctx.save();
    if (hasCutout && fx.shadowEnabled) {
      const alpha = Math.max(0, Math.min(1, fx.shadowOpacity / 100));
      ctx.shadowColor = `rgba(0, 0, 0, ${alpha})`;
      ctx.shadowBlur = fx.shadowBlur;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = fx.shadowOffsetY;
    }
    ctx.drawImage(subjectSource, 0, 0, w, h);
    ctx.restore();
  }, [originalImg, maskCanvasRef, outputCanvasRef, maskVersion, backdrop, fx]);

  // Paint on mask canvas (Erase or Restore from original image)
  const applyBrushAt = (clientX: number, clientY: number) => {
    const outCanvas = outputCanvasRef.current;
    const maskCanvas = maskCanvasRef.current;
    if (!outCanvas || !maskCanvas || !originalImg || brushTool === 'none') return;

    const rect = outCanvas.getBoundingClientRect();
    const scaleX = maskCanvas.width / Math.max(1, rect.width);
    const scaleY = maskCanvas.height / Math.max(1, rect.height);
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;
    const r = brushSize * Math.max(scaleX, scaleY) * 0.5;

    const mCtx = maskCanvas.getContext('2d')!;
    mCtx.save();
    if (brushTool === 'erase') {
      mCtx.globalCompositeOperation = 'destination-out';
      mCtx.beginPath();
      mCtx.arc(x, y, r, 0, Math.PI * 2);
      mCtx.fill();
    } else if (brushTool === 'restore') {
      mCtx.beginPath();
      mCtx.arc(x, y, r, 0, Math.PI * 2);
      mCtx.clip();
      mCtx.drawImage(originalImg, 0, 0, maskCanvas.width, maskCanvas.height);
    }
    mCtx.restore();
    onMaskEdited();
  };

  const handleStagePointerDown = (e: React.PointerEvent) => {
    if (brushTool === 'none' || showBeforeAfter || isProcessing) return;
    e.preventDefault();
    onPushMaskUndo();
    setIsPainting(true);
    applyBrushAt(e.clientX, e.clientY);
    try {
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    } catch {}
  };

  const handleStagePointerMove = (e: React.PointerEvent) => {
    if (stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      setCursorPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
    if (isDraggingSplit && stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      const pct = Math.max(6, Math.min(94, ((e.clientX - rect.left) / rect.width) * 100));
      setSplitPct(Math.round(pct));
      return;
    }
    if (isPainting) {
      applyBrushAt(e.clientX, e.clientY);
    }
  };

  const handleStagePointerUp = (e: React.PointerEvent) => {
    if (isPainting) {
      setIsPainting(false);
      try {
        (e.currentTarget as Element).releasePointerCapture(e.pointerId);
      } catch {}
    }
    if (isDraggingSplit) setIsDraggingSplit(false);
  };

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Top Preview Toolbar */}
      <div className="px-3.5 py-2.5 rounded-2xl bg-[#111214] border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-fuchsia-400" />
          <span className="font-bold text-white">
            {brushTool === 'none'
              ? 'Live Cutout Preview'
              : brushTool === 'erase'
              ? 'Brush Mode: Erase Spots'
              : 'Brush Mode: Restore Edges'}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleBeforeAfter}
          className={`px-3 py-1 rounded-lg text-[11px] font-bold border flex items-center gap-1.5 transition-all ${
            showBeforeAfter
              ? 'bg-fuchsia-500 text-white border-fuchsia-300'
              : 'bg-surface text-text-secondary hover:text-white border-white/10'
          }`}
        >
          <Columns className="w-3.5 h-3.5" />
          <span>{showBeforeAfter ? 'Split Compare: ON' : 'Before / After'}</span>
        </button>
      </div>

      {/* Main Checkerboard Stage */}
      <div className="w-full rounded-3xl bg-[#070709] border border-white/10 p-3 sm:p-5 flex items-center justify-center shadow-2xl min-h-[360px] max-h-[620px] overflow-hidden">
        <div
          ref={stageRef}
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerUp}
          onPointerLeave={() => setCursorPos(null)}
          className={`relative inline-block max-w-full max-h-[540px] rounded-xl overflow-hidden select-none ${
            brushTool !== 'none' && !showBeforeAfter ? 'cursor-none' : ''
          }`}
          style={{
            touchAction: 'none',
            backgroundImage:
              'linear-gradient(45deg, #1b1b22 25%, transparent 25%), linear-gradient(-45deg, #1b1b22 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1b1b22 75%), linear-gradient(-45deg, transparent 75%, #1b1b22 75%)',
            backgroundSize: '20px 20px',
            backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
          }}
        >
          {/* Output Cutout + Backdrop Canvas */}
          <canvas
            ref={outputCanvasRef}
            className="block max-w-full max-h-[540px] w-auto h-auto pointer-events-none"
          />

          {/* Before / After Original Overlay */}
          {showBeforeAfter && originalImg && (
            <>
              <div
                className="absolute inset-0 pointer-events-none overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
              >
                <img
                  src={originalImg.src}
                  alt="Original"
                  className="w-full h-full object-contain"
                />
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/75 text-rose-300 text-[10px] font-bold">
                  ORIGINAL
                </span>
              </div>

              <div
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setIsDraggingSplit(true);
                }}
                style={{ left: `${splitPct}%` }}
                className="absolute inset-y-0 -ml-3 w-6 cursor-ew-resize flex items-center justify-center z-20"
              >
                <div className="w-0.5 h-full bg-white shadow" />
                <div className="absolute w-7 h-10 rounded-full bg-white text-black text-[11px] font-black flex items-center justify-center shadow-xl">
                  ⇄
                </div>
              </div>
            </>
          )}

          {/* Brush Cursor Ring */}
          {brushTool !== 'none' && !showBeforeAfter && cursorPos && (
            <div
              style={{
                left: cursorPos.x - brushSize / 2,
                top: cursorPos.y - brushSize / 2,
                width: brushSize,
                height: brushSize,
              }}
              className={`absolute rounded-full border-2 pointer-events-none z-30 ${
                brushTool === 'erase'
                  ? 'border-rose-400 bg-rose-500/20'
                  : 'border-emerald-400 bg-emerald-500/20'
              }`}
            />
          )}

          {/* Processing Overlay */}
          {isProcessing && (
            <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center gap-3 p-6 text-center z-40">
              <Loader2 className="w-8 h-8 text-fuchsia-400 animate-spin" />
              <div className="flex flex-col gap-1">
                <p className="text-sm font-extrabold text-white">{progressLabel}</p>
                <p className="text-xs font-mono text-fuchsia-300">{progressPct}%</p>
              </div>
              <div className="w-56 h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-fuchsia-400 to-violet-400 transition-all duration-150"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <p className="text-[11px] text-text-muted text-center">
        100% On-Device AI — Your image is processed locally inside your browser and never uploaded.
      </p>
    </div>
  );
};
