'use client';

import React from 'react';
import { CheckCircle2, Download, ArrowRight, RotateCcw } from 'lucide-react';
import { OutputFormat, formatBytes, isAudioFormat } from './types';

interface ResultComparisonCardProps {
  originalSize: number;
  outputSize: number;
  outputFormat: OutputFormat;
  outputUrl: string;
  fileName: string;
  onDownload: () => void;
  onReset: () => void;
}

export const ResultComparisonCard: React.FC<ResultComparisonCardProps> = ({
  originalSize,
  outputSize,
  outputFormat,
  outputUrl,
  fileName,
  onDownload,
  onReset,
}) => {
  const diffPct =
    originalSize > 0 ? Math.round(((originalSize - outputSize) / originalSize) * 100) : 0;
  const isSmaller = outputSize < originalSize;
  const isAudio = isAudioFormat(outputFormat);

  return (
    <div className="w-full rounded-3xl bg-gradient-to-b from-[#141a14] to-[#0d0e11] border border-emerald-400/35 p-5 shadow-[0_0_40px_rgba(16,185,129,0.12)] flex flex-col gap-4 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <h3 className="text-sm sm:text-base font-extrabold text-white">
            Ready! Processed 100% Locally
          </h3>
        </div>

        <span
          className={`text-xs font-mono font-black px-2.5 py-0.5 rounded-full border ${
            isSmaller
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
              : 'bg-sky-500/20 text-sky-300 border-sky-400/40'
          }`}
        >
          {isSmaller ? `-${diffPct}% Smaller` : outputFormat.toUpperCase()}
        </span>
      </div>

      {/* Size Comparison Bar */}
      <div className="grid grid-cols-3 items-center gap-2 p-3 rounded-2xl bg-[#090a0d] border border-white/[0.08] text-center">
        <div>
          <span className="text-[10px] font-mono text-text-muted uppercase">Original</span>
          <div className="text-sm sm:text-base font-extrabold text-white">
            {formatBytes(originalSize)}
          </div>
        </div>
        <ArrowRight className="w-4 h-4 text-emerald-400 mx-auto" />
        <div>
          <span className="text-[10px] font-mono text-emerald-300 uppercase">
            Output ({outputFormat.toUpperCase()})
          </span>
          <div className="text-sm sm:text-base font-extrabold text-emerald-400">
            {formatBytes(outputSize)}
          </div>
        </div>
      </div>

      {/* Live Preview Player */}
      <div className="rounded-2xl overflow-hidden bg-black border border-white/10">
        {isAudio ? (
          <div className="p-4 flex flex-col gap-2">
            <span className="text-[11px] font-mono text-text-muted truncate">{fileName}</span>
            <audio src={outputUrl} controls className="w-full" />
          </div>
        ) : outputFormat === 'gif' ? (
          <img
            src={outputUrl}
            alt="Converted GIF"
            className="w-full max-h-72 object-contain mx-auto"
          />
        ) : (
          <video src={outputUrl} controls className="w-full max-h-72 bg-black" />
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <button
          type="button"
          onClick={onDownload}
          className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
        >
          <Download className="w-4 h-4" />
          <span>Download {outputFormat.toUpperCase()} ({formatBytes(outputSize)})</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          className="px-4 py-3 rounded-xl bg-surface hover:bg-white/10 text-text-secondary hover:text-white border border-white/10 text-xs font-bold flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>New File</span>
        </button>
      </div>
    </div>
  );
};
