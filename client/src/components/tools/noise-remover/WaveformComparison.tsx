'use client';

import React, { useRef, useEffect, useState } from 'react';
import { DetectedSpike, NoiseSampleRange } from './types';
import { Sparkles, Volume2, AlertTriangle, Crosshair, RotateCcw } from 'lucide-react';

interface WaveformComparisonProps {
  originalBuffer: AudioBuffer | null;
  cleanedBuffer: AudioBuffer | null;
  spikes: DetectedSpike[];
  currentTime: number;
  duration: number;
  abMode: 'cleaned' | 'original';
  noiseSample: NoiseSampleRange | null;
  isSelectingNoiseSample: boolean;
  onToggleSelectNoiseSample: () => void;
  onSetNoiseSample: (range: NoiseSampleRange | null) => void;
  onSeek: (timeSec: number) => void;
}

function downsamplePeaks(buffer: AudioBuffer | null, numBars: number): Float32Array {
  const peaks = new Float32Array(numBars);
  if (!buffer) return peaks;
  const data = buffer.getChannelData(0);
  const blockSize = Math.max(1, Math.floor(data.length / numBars));
  for (let i = 0; i < numBars; i++) {
    const start = i * blockSize;
    const end = Math.min(data.length, start + blockSize);
    let maxVal = 0;
    for (let j = start; j < end; j++) {
      const v = Math.abs(data[j]);
      if (v > maxVal) maxVal = v;
    }
    peaks[i] = maxVal;
  }
  return peaks;
}

export const WaveformComparison: React.FC<WaveformComparisonProps> = ({
  originalBuffer,
  cleanedBuffer,
  spikes,
  currentTime,
  duration,
  abMode,
  noiseSample,
  isSelectingNoiseSample,
  onToggleSelectNoiseSample,
  onSetNoiseSample,
  onSeek,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dragStartSec, setDragStartSec] = useState<number | null>(null);
  const [dragCurrentSec, setDragCurrentSec] = useState<number | null>(null);

  const origPeaks = React.useMemo(() => downsamplePeaks(originalBuffer, 220), [originalBuffer]);
  const cleanPeaks = React.useMemo(() => downsamplePeaks(cleanedBuffer, 220), [cleanedBuffer]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    // Background split
    const midY = height / 2;
    ctx.fillStyle = '#0c0c10';
    ctx.fillRect(0, 0, width, height);

    // Center divider
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(width, midY);
    ctx.stroke();

    const numBars = origPeaks.length;
    const barW = Math.max(1.5, width / numBars - 1);
    const gap = width / numBars;

    // 1. Top Half: Original Noisy Waveform
    const topCenter = midY * 0.5;
    const maxBarH = midY * 0.4;
    for (let i = 0; i < numBars; i++) {
      const x = i * gap;
      const h = Math.max(2, origPeaks[i] * maxBarH * 1.9);
      const isActive = abMode === 'original';
      ctx.fillStyle = isActive ? 'rgba(244, 63, 94, 0.85)' : 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(x, topCenter - h / 2, barW, h);
    }

    // Spike markers (Bells / Screams) on Top Half
    if (duration > 0) {
      for (const sp of spikes) {
        const sx = (sp.timeSec / duration) * width;
        ctx.fillStyle = sp.type === 'bell' ? '#fbbf24' : '#f43f5e';
        ctx.beginPath();
        ctx.arc(sx, 10, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Bottom Half: Cleaned Studio Waveform
    const botCenter = midY + midY * 0.5;
    for (let i = 0; i < numBars; i++) {
      const x = i * gap;
      const h = Math.max(2, cleanPeaks[i] * maxBarH * 1.9);
      const isActive = abMode === 'cleaned';
      ctx.fillStyle = isActive ? 'rgba(16, 185, 129, 0.92)' : 'rgba(16, 185, 129, 0.35)';
      ctx.fillRect(x, botCenter - h / 2, barW, h);
    }

    // 3. Noise Sample Region Highlight
    const activeRange =
      dragStartSec !== null && dragCurrentSec !== null
        ? {
            startSec: Math.min(dragStartSec, dragCurrentSec),
            endSec: Math.max(dragStartSec, dragCurrentSec),
          }
        : noiseSample;

    if (activeRange && duration > 0 && activeRange.endSec > activeRange.startSec) {
      const rx1 = (activeRange.startSec / duration) * width;
      const rx2 = (activeRange.endSec / duration) * width;
      ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
      ctx.fillRect(rx1, 0, rx2 - rx1, height);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx1, 0, rx2 - rx1, height);
    }

    // 4. Playhead
    if (duration > 0) {
      const px = (currentTime / duration) * width;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();
    }

    ctx.restore();
  }, [origPeaks, cleanPeaks, spikes, currentTime, duration, abMode, noiseSample, dragStartSec, dragCurrentSec]);

  const getTimeFromClientX = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas || duration <= 0) return 0;
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return ratio * duration;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    const t = getTimeFromClientX(e.clientX);
    if (isSelectingNoiseSample || e.shiftKey) {
      setDragStartSec(t);
      setDragCurrentSec(t);
      try {
        (e.currentTarget as Element).setPointerCapture(e.pointerId);
      } catch {}
    } else {
      onSeek(t);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (dragStartSec === null) return;
    setDragCurrentSec(getTimeFromClientX(e.clientX));
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragStartSec === null) return;
    const end = getTimeFromClientX(e.clientX);
    const startSec = Math.min(dragStartSec, end);
    const endSec = Math.max(dragStartSec, end);
    setDragStartSec(null);
    setDragCurrentSec(null);
    try {
      (e.currentTarget as Element).releasePointerCapture(e.pointerId);
    } catch {}

    if (endSec - startSec >= 0.15) {
      onSetNoiseSample({ startSec, endSec });
    }
  };

  return (
    <div className="w-full rounded-2xl bg-[#111111]/90 border border-white/10 p-3.5 sm:p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5 text-rose-300 font-semibold">
            <Volume2 className="w-3.5 h-3.5" />
            <span>Original (Top)</span>
          </span>
          <span className="text-text-muted">vs</span>
          <span className="flex items-center gap-1.5 text-emerald-300 font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Cleaned AI (Bottom)</span>
          </span>
          {spikes.length > 0 && (
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px] font-medium">
              <AlertTriangle className="w-3 h-3" />
              <span>{spikes.length} Bells/Screams Detected</span>
            </span>
          )}
        </div>

        {/* Noise Print Selection Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleSelectNoiseSample}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border flex items-center gap-1.5 transition-all ${
              isSelectingNoiseSample
                ? 'bg-amber-500 text-black border-amber-300 shadow-sm'
                : 'bg-surface text-text-secondary hover:text-white border-white/10'
            }`}
            title="Highlight a 1-second noisy part on the waveform so the AI learns its exact noise fingerprint"
          >
            <Crosshair className="w-3 h-3" />
            <span>{isSelectingNoiseSample ? 'Drag on Waveform...' : 'Learn Noise Print'}</span>
          </button>

          {noiseSample && (
            <button
              type="button"
              onClick={() => onSetNoiseSample(null)}
              className="px-2 py-1 rounded-lg bg-surface hover:bg-white/10 text-[11px] text-text-muted hover:text-white border border-white/10 flex items-center gap-1"
              title="Reset to Auto Noise-Print"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Auto</span>
            </button>
          )}
        </div>
      </div>

      {/* Interactive Dual Waveform Canvas */}
      <div
        className={`relative w-full h-36 sm:h-44 rounded-xl overflow-hidden border border-white/[0.08] select-none ${
          isSelectingNoiseSample ? 'cursor-crosshair' : 'cursor-pointer'
        }`}
        style={{ touchAction: 'none' }}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="w-full h-full block"
        />

        {/* Labels */}
        <div className="absolute top-2 left-2.5 pointer-events-none text-[10px] font-mono uppercase tracking-wider text-rose-300/80 bg-black/60 px-1.5 py-0.5 rounded">
          Original Input
        </div>
        <div className="absolute bottom-2 left-2.5 pointer-events-none text-[10px] font-mono uppercase tracking-wider text-emerald-300/90 bg-black/60 px-1.5 py-0.5 rounded">
          Cleaned Output
        </div>
        {noiseSample && (
          <div className="absolute top-2 right-2.5 pointer-events-none text-[10px] font-mono text-amber-300 bg-black/75 border border-amber-500/40 px-2 py-0.5 rounded">
            Noise Print: {noiseSample.startSec.toFixed(1)}s – {noiseSample.endSec.toFixed(1)}s
          </div>
        )}
      </div>
    </div>
  );
};

