'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@clerk/nextjs';
import {
  ArrowLeft,
  Upload,
  ShieldCheck,
  Zap,
  Film,
  Music,
  RotateCcw,
  Crown,
  Minimize2,
  RefreshCw,
} from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { useToast } from '../../components/common/Toast';
import { ResumeSessionBanner } from '../../components/common/ResumeSessionBanner';
import {
  LocalToolSession,
  clearLocalSession,
  loadLocalSession,
  recordToolHistoryMetadata,
  saveLocalSession,
} from '@/lib/sessionStore';
import {
  ConvertSettings,
  OutputFormat,
  formatBytes,
} from '../../components/tools/media-converter/types';
import { runMediaConversion } from '../../components/tools/media-converter/convertEngine';
import { ConvertControlsPanel } from '../../components/tools/media-converter/ConvertControlsPanel';
import { ResultComparisonCard } from '../../components/tools/media-converter/ResultComparisonCard';

export const MediaConverterPage: React.FC = () => {
  const { userId } = useAuth();
  const { success, error } = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [inputUrl, setInputUrl] = useState<string>('');
  const [inputIsVideo, setInputIsVideo] = useState(true);
  const [durationSec, setDurationSec] = useState(0);

  const [settings, setSettings] = useState<ConvertSettings>({
    mode: 'compress',
    outputFormat: 'mp4',
    targetSizeMB: 20, // Discord 20 MB sweet spot!
    videoQualityCrf: 23,
    audioBitrateKbps: 192,
    resolution: 'original',
    fps: 'original',
    gifFps: 12,
    muteAudio: false,
    volumePercent: 100,
    trimStart: 0,
    trimEnd: 0,
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');

  const [result, setResult] = useState<{
    blob: Blob;
    url: string;
    format: OutputFormat;
  } | null>(null);

  const [savedSession, setSavedSession] = useState<LocalToolSession<{
    settings: ConvertSettings;
  }> | null>(null);

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      if (inputUrl) URL.revokeObjectURL(inputUrl);
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [inputUrl, result?.url]);

  // Check for saved session on mount
  useEffect(() => {
    if (!userId || file) return;
    loadLocalSession<{ settings: ConvertSettings }>(userId, 'media-converter').then((sess) => {
      if (sess) setSavedSession(sess);
    });
  }, [userId, file]);

  // Auto-save work locally to IndexedDB (never uploaded)
  useEffect(() => {
    if (!userId || !file) return;
    saveLocalSession({
      userId,
      toolSlug: 'media-converter',
      toolName: 'EmityConvert Studio',
      summary: `${settings.mode.toUpperCase()} • ${
        settings.mode === 'compress'
          ? `≤${settings.targetSizeMB} MB`
          : settings.outputFormat.toUpperCase()
      }`,
      state: { settings },
      fileBlob: file,
      fileName: file.name,
      fileType: file.type,
    });
  }, [userId, file, settings]);

  const handleLoadFile = useCallback(
    (picked: File) => {
      if (inputUrl) URL.revokeObjectURL(inputUrl);
      if (result?.url) URL.revokeObjectURL(result.url);
      setResult(null);

      const isVideo =
        picked.type.startsWith('video/') ||
        /\.(mp4|mov|webm|mkv|avi|flv|wmv)$/i.test(picked.name);

      const url = URL.createObjectURL(picked);
      setFile(picked);
      setInputUrl(url);
      setInputIsVideo(isVideo);
      setDurationSec(0);
      setSettings((prev) => ({
        ...prev,
        mode: isVideo ? prev.mode : 'convert',
        outputFormat: isVideo ? (prev.mode === 'extract' ? 'mp3' : 'mp4') : 'mp3',
        trimStart: 0,
        trimEnd: 0,
      }));

      if (userId) {
        recordToolHistoryMetadata(userId, {
          toolSlug: 'media-converter',
          toolName: 'EmityConvert Studio',
          action: isVideo ? 'Loaded Video' : 'Loaded Audio',
          fileName: picked.name,
          fileSizeBytes: picked.size,
          summary: 'Ready for convert / compress / extract',
        });
      }
      success(`Loaded "${picked.name}" (${formatBytes(picked.size)})`);
    },
    [inputUrl, result?.url, userId, success]
  );

  const handleRun = async () => {
    if (!file) return;
    setIsProcessing(true);
    setProgressPct(5);
    setStatusMsg('Starting local FFmpeg engine...');
    if (result?.url) {
      URL.revokeObjectURL(result.url);
      setResult(null);
    }

    try {
      const out = await runMediaConversion(
        file,
        durationSec || 30,
        settings,
        (pct) => setProgressPct(pct),
        (msg) => setStatusMsg(msg)
      );
      const outUrl = URL.createObjectURL(out.blob);
      setResult({ blob: out.blob, url: outUrl, format: out.format });

      const actionLabel =
        settings.mode === 'compress'
          ? `Smart Compressed (${settings.targetSizeMB}MB Target)`
          : settings.mode === 'extract'
          ? `Extracted ${out.format.toUpperCase()} Audio`
          : `Converted to ${out.format.toUpperCase()}`;

      if (userId) {
        recordToolHistoryMetadata(userId, {
          toolSlug: 'media-converter',
          toolName: 'EmityConvert Studio',
          action: actionLabel,
          fileName: file.name,
          fileSizeBytes: out.blob.size,
          summary: `${formatBytes(file.size)} → ${formatBytes(out.blob.size)}`,
        });
      }
      success(`${actionLabel}! Output: ${formatBytes(out.blob.size)}`);
    } catch {
      error('Conversion failed in this browser. Try a shorter clip, lower resolution, or MP4 format.');
    } finally {
      setIsProcessing(false);
      setProgressPct(0);
      setStatusMsg('');
    }
  };

  const handleDownload = () => {
    if (!result || !file) return;
    const base = file.name.replace(/\.[^/.]+$/, '') || 'emityconvert';
    const suffix =
      settings.mode === 'compress'
        ? `${settings.targetSizeMB}mb`
        : settings.mode === 'extract'
        ? 'audio'
        : 'converted';
    const a = document.createElement('a');
    a.href = result.url;
    a.download = `${base}_${suffix}.${result.format}`;
    a.click();
  };

  const resetAll = () => {
    if (inputUrl) URL.revokeObjectURL(inputUrl);
    if (result?.url) URL.revokeObjectURL(result.url);
    setFile(null);
    setInputUrl('');
    setResult(null);
    setDurationSec(0);
  };

  return (
    <>
      <SEOHead
        title="EmityConvert Studio — Smart Video Compressor, Converter & Audio Extractor"
        description="Compress videos to exact target size (20 MB Discord, 10 MB, 16 MB WhatsApp), convert MP4/WebM/MOV/GIF/MP3/WAV, and extract audio from videos 100% client-side."
        canonical="/tools/media-converter"
      />

      <div className="min-h-screen bg-[#080808] text-text-primary px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-col gap-3">
          <Link
            href="/premium"
            className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-white transition-colors w-fit"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Premium Suite</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5 flex-wrap">
                <span>EmityConvert Studio</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-orange-500/15 text-orange-300 border border-orange-500/30 font-bold uppercase inline-flex items-center gap-1">
                  <Crown className="w-3 h-3" />
                  <span>FFmpeg Local</span>
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-2xl">
                Shrink videos to <strong className="text-white">≤ 20 MB for Discord</strong> with max quality, convert <strong className="text-white">MP4 / WebM / MOV / GIF / MP3 / WAV</strong>, and extract audio in 1 click.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap text-[11px] text-text-muted">
              <span className="px-2.5 py-1 rounded-lg bg-surface border border-white/[0.06] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Zero Server Uploads</span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-surface border border-white/[0.06] flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-orange-400" />
                <span>Exact Bitrate Solver</span>
              </span>
            </div>
          </div>
        </div>

        {/* STAGE 1: UPLOAD */}
        {!file ? (
          <div className="max-w-3xl mx-auto w-full my-4 flex flex-col gap-5">
            {savedSession && (
              <ResumeSessionBanner
                summary={savedSession.summary}
                fileName={savedSession.fileName}
                updatedAt={savedSession.updatedAt}
                onResume={() => {
                  const s = savedSession;
                  setSavedSession(null);
                  setSettings(s.state.settings);
                  if (s.fileBlob && s.fileName) {
                    handleLoadFile(
                      new File([s.fileBlob], s.fileName, {
                        type: s.fileType || 'video/mp4',
                      })
                    );
                  }
                }}
                onDiscard={async () => {
                  if (userId) await clearLocalSession(userId, 'media-converter');
                  setSavedSession(null);
                }}
              />
            )}

            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files?.[0];
                if (f) handleLoadFile(f);
              }}
              className="group rounded-3xl bg-gradient-to-b from-[#1a130e] to-[#0b0a0c] border-2 border-dashed border-white/15 hover:border-orange-400/60 p-10 sm:p-14 text-center cursor-pointer transition-all flex flex-col items-center gap-4 shadow-2xl"
            >
              <input
                type="file"
                accept="video/*,audio/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleLoadFile(f);
                }}
              />

              <div className="p-4 rounded-2xl bg-orange-500/15 text-orange-300 border border-orange-500/30 group-hover:scale-110 transition-transform">
                <Upload className="w-8 h-8" />
              </div>

              <div className="flex flex-col gap-1.5">
                <h2 className="text-lg sm:text-2xl font-extrabold text-white">
                  Drop Any Video or Audio File Here
                </h2>
                <p className="text-xs sm:text-sm text-text-secondary max-w-md mx-auto">
                  Supports <strong className="text-white">MP4, MOV, WebM, MKV, AVI, MP3, WAV, M4A, OGG</strong> — 100% processed inside your browser with zero uploads!
                </p>
              </div>

              <span className="px-5 py-2.5 rounded-xl bg-white text-black font-bold text-xs sm:text-sm shadow-lg group-hover:bg-neutral-200 transition-colors">
                Browse Video / Audio
              </span>
            </label>

            {/* 3 Quick Highlight Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-surface/60 border border-white/[0.08] flex flex-col gap-1.5">
                <Minimize2 className="w-5 h-5 text-orange-400" />
                <h3 className="text-xs font-bold text-white">Smart 20 MB Discord Mode</h3>
                <p className="text-[11px] text-text-muted">
                  Exact bitrate math shrinks videos to hit 20 MB, 10 MB, or 16 MB while maximizing visual quality.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-surface/60 border border-white/[0.08] flex flex-col gap-1.5">
                <Music className="w-5 h-5 text-amber-400" />
                <h3 className="text-xs font-bold text-white">1-Click Audio Extractor</h3>
                <p className="text-[11px] text-text-muted">
                  Extract crisp MP3 (up to 320 kbps), lossless WAV, M4A, or OGG directly from any video.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-surface/60 border border-white/[0.08] flex flex-col gap-1.5">
                <RefreshCw className="w-5 h-5 text-emerald-400" />
                <h3 className="text-xs font-bold text-white">Universal Converter</h3>
                <p className="text-[11px] text-text-muted">
                  Convert MP4, WebM, MOV, crisp 2-pass animated GIFs, and audio formats with zero ads.
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* STAGE 2: WORKSPACE */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT: SOURCE PREVIEW + RESULT CARD */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              {/* Source Bar */}
              <div className="p-3 rounded-xl bg-[#111214] border border-white/10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {inputIsVideo ? (
                    <Film className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  ) : (
                    <Music className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  )}
                  <span className="text-xs font-bold text-white truncate max-w-xs sm:max-w-sm">
                    {file.name}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-text-secondary flex-shrink-0">
                    {formatBytes(file.size)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={resetAll}
                  className="px-3 py-1.5 rounded-lg bg-surface hover:bg-white/10 text-xs text-text-secondary hover:text-white border border-white/10 flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Change File</span>
                </button>
              </div>

              {/* Input Media Player */}
              <div className="rounded-3xl overflow-hidden bg-black border border-white/10 shadow-2xl">
                {inputIsVideo ? (
                  <video
                    src={inputUrl}
                    controls
                    playsInline
                    onLoadedMetadata={(e) => {
                      const d = e.currentTarget.duration || 0;
                      setDurationSec(d);
                      setSettings((prev) => ({
                        ...prev,
                        trimEnd: d > 0 ? d : 0,
                      }));
                    }}
                    className="w-full max-h-[380px] object-contain bg-black"
                  />
                ) : (
                  <div className="p-8 flex flex-col items-center gap-4 bg-gradient-to-br from-[#141418] to-[#0a0a0c]">
                    <div className="p-4 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30">
                      <Music className="w-8 h-8" />
                    </div>
                    <audio
                      src={inputUrl}
                      controls
                      onLoadedMetadata={(e) => {
                        const d = e.currentTarget.duration || 0;
                        setDurationSec(d);
                        setSettings((prev) => ({
                          ...prev,
                          trimEnd: d > 0 ? d : 0,
                        }));
                      }}
                      className="w-full max-w-md"
                    />
                  </div>
                )}
              </div>

              {/* Result Comparison Card (after processing) */}
              {result && (
                <ResultComparisonCard
                  originalSize={file.size}
                  outputSize={result.blob.size}
                  outputFormat={result.format}
                  outputUrl={result.url}
                  fileName={file.name}
                  onDownload={handleDownload}
                  onReset={resetAll}
                />
              )}
            </div>

            {/* RIGHT: CONTROLS */}
            <div className="lg:col-span-5">
              <ConvertControlsPanel
                fileSizeBytes={file.size}
                durationSec={durationSec || 30}
                inputIsVideo={inputIsVideo}
                settings={settings}
                isProcessing={isProcessing}
                progressPct={progressPct}
                statusMsg={statusMsg}
                onChange={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
                onRun={handleRun}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
};
