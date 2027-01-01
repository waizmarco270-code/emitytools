'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@clerk/nextjs';
import {
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Zap,
  Upload,
  Play,
  Pause,
  Volume2,
  Download,
  Film,
  Music,
  CheckCircle2,
  Flame,
  Loader2,
  RotateCcw,
  Activity,
} from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { useToast } from '../../components/common/Toast';
import {
  NOISE_PRESETS,
  NoiseRemovalSettings,
  NoiseSampleRange,
  ProcessingStats,
  DetectedSpike,
} from '../../components/tools/noise-remover/types';
import {
  analyzeNoiseSpikes,
  processAudioBuffer,
  encodeWavBlob,
  generateNoisyDemoBuffer,
} from '../../components/tools/noise-remover/noiseEngine';
import { exportCleanedVideoMp4 } from '../../components/tools/noise-remover/videoExport';
import { WaveformComparison } from '../../components/tools/noise-remover/WaveformComparison';
import { NoiseControlsPanel } from '../../components/tools/noise-remover/NoiseControlsPanel';
import { ResumeSessionBanner } from '../../components/common/ResumeSessionBanner';
import {
  LocalToolSession,
  clearLocalSession,
  loadLocalSession,
  recordToolHistoryMetadata,
  saveLocalSession,
} from '@/lib/sessionStore';

export const NoiseRemoverPage: React.FC = () => {
  const { userId } = useAuth();
  const { success, error, info } = useToast();

  // Saved Session Banner
  const [savedSession, setSavedSession] = useState<LocalToolSession<{
    settings: NoiseRemovalSettings;
    noiseSample: NoiseSampleRange | null;
    mediaKind: 'video' | 'audio' | 'demo';
  }> | null>(null);

  // Media State
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [mediaKind, setMediaKind] = useState<'none' | 'video' | 'audio' | 'demo'>('none');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [fileTitle, setFileTitle] = useState<string>('');

  const [originalBuffer, setOriginalBuffer] = useState<AudioBuffer | null>(null);
  const [cleanedBuffer, setCleanedBuffer] = useState<AudioBuffer | null>(null);
  const [spikes, setSpikes] = useState<DetectedSpike[]>([]);
  const [stats, setStats] = useState<ProcessingStats | null>(null);

  // Settings & Workflow State
  const [settings, setSettings] = useState<NoiseRemovalSettings>({
    preset: 'conversation',
    ...NOISE_PRESETS.conversation.settings,
  });
  const [hasPendingChanges, setHasPendingChanges] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Noise Print Selection
  const [noiseSample, setNoiseSample] = useState<NoiseSampleRange | null>(null);
  const [isSelectingNoiseSample, setIsSelectingNoiseSample] = useState(false);

  // Playback & A/B Sync
  const [abMode, setAbMode] = useState<'cleaned' | 'original'>('cleaned');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  // Export State
  const [isExportingVideo, setIsExportingVideo] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStatus, setExportStatus] = useState('');

  // Refs for Web Audio + Video Sync
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const playStartCtxTimeRef = useRef<number>(0);
  const playOffsetRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  // Stop active audio playback cleanly
  const stopAudioPlayback = useCallback(() => {
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.onended = null;
        sourceNodeRef.current.stop();
      } catch {}
      sourceNodeRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAudioPlayback();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, [stopAudioPlayback, videoUrl]);

  // Check for resumable local IndexedDB session on mount
  useEffect(() => {
    if (!userId || mediaKind !== 'none') return;
    loadLocalSession<{
      settings: NoiseRemovalSettings;
      noiseSample: NoiseSampleRange | null;
      mediaKind: 'video' | 'audio' | 'demo';
    }>(userId, 'noise-remover').then((sess) => {
      if (sess) setSavedSession(sess);
    });
  }, [userId, mediaKind]);

  // Auto-save current work locally to IndexedDB (zero file upload!)
  useEffect(() => {
    if (!userId || mediaKind === 'none' || !originalBuffer) return;
    saveLocalSession({
      userId,
      toolSlug: 'noise-remover',
      toolName: 'EmityClear AI',
      summary: `Preset: ${settings.preset} • Isolation ${settings.voiceIsolation}%`,
      state: {
        settings,
        noiseSample,
        mediaKind,
      },
      fileBlob: uploadedFile || null,
      fileName: fileTitle || 'Noisy Demo',
      fileType: uploadedFile?.type || null,
    });
  }, [userId, mediaKind, originalBuffer, settings, noiseSample, uploadedFile, fileTitle]);

  // Warn before accidentally closing tab during active export
  useEffect(() => {
    if (!isExportingVideo) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isExportingVideo]);

  // Run cleaning pipeline on current originalBuffer
  const runCleaning = useCallback(
    async (
      buf: AudioBuffer,
      cfg: NoiseRemovalSettings,
      sampleRange: NoiseSampleRange | null
    ) => {
      setIsProcessing(true);
      // Yield 1 frame so spinner renders smoothly
      await new Promise((r) => setTimeout(r, 30));
      try {
        const result = await processAudioBuffer(buf, cfg, sampleRange);
        setCleanedBuffer(result.cleanedBuffer);
        setStats(result.stats);
        setHasPendingChanges(false);
      } catch {
        error('Could not process audio buffer. Please try a shorter clip or different file.');
      } finally {
        setIsProcessing(false);
      }
    },
    [error]
  );

  // Start playback at specific offset using current abMode
  const startPlaybackAt = useCallback(
    (offsetSec: number, modeOverride?: 'cleaned' | 'original') => {
      const mode = modeOverride ?? abMode;
      const targetBuffer = mode === 'cleaned' ? cleanedBuffer : originalBuffer;
      if (!targetBuffer) return;

      stopAudioPlayback();

      if (!audioCtxRef.current) {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtxRef.current = new Ctx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      const clampedOffset = Math.max(0, Math.min(targetBuffer.duration - 0.05, offsetSec));
      const src = ctx.createBufferSource();
      src.buffer = targetBuffer;
      src.connect(ctx.destination);

      playStartCtxTimeRef.current = ctx.currentTime;
      playOffsetRef.current = clampedOffset;

      src.onended = () => {
        setIsPlaying(false);
        setCurrentTime(0);
        playOffsetRef.current = 0;
        if (videoRef.current) {
          videoRef.current.pause();
          videoRef.current.currentTime = 0;
        }
      };

      src.start(0, clampedOffset);
      sourceNodeRef.current = src;

      if (videoRef.current && mediaKind === 'video') {
        videoRef.current.currentTime = clampedOffset;
        videoRef.current.play().catch(() => {});
      }

      setIsPlaying(true);

      const updatePlayhead = () => {
        if (!audioCtxRef.current) return;
        const elapsed = audioCtxRef.current.currentTime - playStartCtxTimeRef.current;
        const nextTime = Math.min(targetBuffer.duration, playOffsetRef.current + elapsed);
        setCurrentTime(nextTime);
        rafRef.current = requestAnimationFrame(updatePlayhead);
      };
      rafRef.current = requestAnimationFrame(updatePlayhead);
    },
    [abMode, cleanedBuffer, originalBuffer, mediaKind, stopAudioPlayback]
  );

  const togglePlayPause = () => {
    if (isPlaying) {
      stopAudioPlayback();
      if (videoRef.current) {
        videoRef.current.pause();
      }
      setIsPlaying(false);
    } else {
      startPlaybackAt(currentTime);
    }
  };

  const handleSeek = (timeSec: number) => {
    setCurrentTime(timeSec);
    if (videoRef.current && mediaKind === 'video') {
      videoRef.current.currentTime = timeSec;
    }
    if (isPlaying) {
      startPlaybackAt(timeSec);
    }
  };

  const handleSwitchAbMode = (nextMode: 'cleaned' | 'original') => {
    setAbMode(nextMode);
    if (isPlaying) {
      startPlaybackAt(currentTime, nextMode);
    }
  };

  // Load Uploaded Video or Audio File
  const handleFileUpload = async (file: File) => {
    stopAudioPlayback();
    setIsPlaying(false);
    setCurrentTime(0);
    setNoiseSample(null);

    const isVideo = file.type.startsWith('video/') || /\.(mp4|mov|webm|mkv)$/i.test(file.name);
    setUploadedFile(file);
    setFileTitle(file.name);
    setMediaKind(isVideo ? 'video' : 'audio');

    if (videoUrl) URL.revokeObjectURL(videoUrl);
    if (isVideo) {
      setVideoUrl(URL.createObjectURL(file));
    } else {
      setVideoUrl(null);
    }

    setIsProcessing(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const tempCtx = new Ctx();
      const decoded = await tempCtx.decodeAudioData(arrayBuffer);
      tempCtx.close().catch(() => {});

      setOriginalBuffer(decoded);
      const detected = analyzeNoiseSpikes(decoded);
      setSpikes(detected);

      await runCleaning(decoded, settings, null);
      if (userId) {
        recordToolHistoryMetadata(userId, {
          toolSlug: 'noise-remover',
          toolName: 'EmityClear AI',
          action: isVideo ? 'Cleaned Video Audio' : 'Cleaned Audio Track',
          fileName: file.name,
          fileSizeBytes: file.size,
          summary: `Processed with ${settings.preset} preset`,
        });
      }
      success(`Cleaned "${file.name}"! Toggle Original vs Cleaned to hear the difference.`);
    } catch {
      error('Could not decode audio track from this file. Try MP4, WebM, MP3, or WAV.');
      setIsProcessing(false);
    }
  };

  // Load 1-Click Noisy Conversation Demo
  const handleLoadDemo = async () => {
    stopAudioPlayback();
    setIsPlaying(false);
    setCurrentTime(0);
    setNoiseSample(null);
    setUploadedFile(null);
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(null);

    setMediaKind('demo');
    setFileTitle('Noisy Conversation Demo (Speech + AC Hum + Bells + Scream)');

    const demoBuf = generateNoisyDemoBuffer(44100);
    setOriginalBuffer(demoBuf);
    setSpikes(analyzeNoiseSpikes(demoBuf));

    const extremeCfg: NoiseRemovalSettings = {
      preset: 'extreme',
      ...NOISE_PRESETS.extreme.settings,
    };
    setSettings(extremeCfg);
    await runCleaning(demoBuf, extremeCfg, null);
    info('Loaded Noisy Conversation Demo! Press Play and switch Original vs Cleaned.');
  };

  // Export Cleaned WAV Audio
  const handleDownloadWav = () => {
    if (!cleanedBuffer) return;
    const wavBlob = encodeWavBlob(cleanedBuffer);
    const url = URL.createObjectURL(wavBlob);
    const a = document.createElement('a');
    const baseName = fileTitle.replace(/\.[^/.]+$/, '') || 'emityclear-audio';
    a.href = url;
    a.download = `${baseName}_cleaned.wav`;
    a.click();
    URL.revokeObjectURL(url);
    success('Downloaded lossless cleaned WAV audio!');
  };

  // Export Cleaned MP4 Video (Zero Video Loss Audio Swap)
  const handleDownloadMp4 = async () => {
    if (!uploadedFile || !cleanedBuffer || mediaKind !== 'video') return;
    setIsExportingVideo(true);
    setExportProgress(5);
    setExportStatus('Preparing client-side MP4 remuxer...');

    try {
      const mp4Blob = await exportCleanedVideoMp4(
        uploadedFile,
        cleanedBuffer,
        (pct) => setExportProgress(pct),
        (msg) => setExportStatus(msg)
      );
      const url = URL.createObjectURL(mp4Blob);
      const a = document.createElement('a');
      const baseName = fileTitle.replace(/\.[^/.]+$/, '') || 'emityclear-video';
      a.href = url;
      a.download = `${baseName}_cleaned.mp4`;
      a.click();
      URL.revokeObjectURL(url);
      success('Exported cleaned MP4 video with zero video quality loss!');
    } catch {
      error('MP4 muxing failed in this browser. You can still download the cleaned WAV audio!');
    } finally {
      setIsExportingVideo(false);
      setExportProgress(0);
      setExportStatus('');
    }
  };

  const formatSec = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <>
      <SEOHead
        title="EmityClear AI — Free Background Noise Remover for Video & Audio"
        description="Remove background noise, bells, screams, fan hum, and room echo from videos and conversations 100% client-side with zero uploads."
        canonical="/tools/noise-remover"
      />

      <div className="min-h-screen bg-[#080808] text-text-primary px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto flex flex-col gap-6">
        {/* Top Breadcrumb & Badges */}
        <div className="flex flex-col gap-3">
          <Link
            href="/tools"
            className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-white transition-colors w-fit"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Explore Tools</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5 flex-wrap">
                <span>EmityClear AI</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold uppercase">
                  100% Free & Local
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-2xl">
                Isolate clean human conversation from bells, screams, traffic, fan hum & room echo — processed 100% inside your browser.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap text-[11px] text-text-muted">
              <span className="px-2.5 py-1 rounded-lg bg-surface border border-white/[0.06] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Zero Server Uploads</span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-surface border border-white/[0.06] flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Instant A/B Preview</span>
              </span>
            </div>
          </div>
        </div>

        {/* STAGE 1: UPLOAD OR DEMO */}
        {mediaKind === 'none' ? (
          <div className="max-w-3xl mx-auto w-full my-4 flex flex-col gap-5">
            {savedSession && (
              <ResumeSessionBanner
                summary={savedSession.summary}
                fileName={savedSession.fileName}
                updatedAt={savedSession.updatedAt}
                onResume={async () => {
                  const s = savedSession;
                  setSavedSession(null);
                  setSettings(s.state.settings);
                  setNoiseSample(s.state.noiseSample || null);
                  if (s.fileBlob && s.fileName) {
                    const restoredFile = new File([s.fileBlob], s.fileName, {
                      type: s.fileType || s.fileBlob.type || 'video/mp4',
                    });
                    await handleFileUpload(restoredFile);
                  } else {
                    await handleLoadDemo();
                  }
                }}
                onDiscard={async () => {
                  if (userId) await clearLocalSession(userId, 'noise-remover');
                  setSavedSession(null);
                }}
              />
            )}
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files?.[0];
                if (f) handleFileUpload(f);
              }}
              className="group relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#151515] to-[#0c0c0c] border-2 border-dashed border-white/15 hover:border-emerald-400/60 p-8 sm:p-14 text-center cursor-pointer transition-all flex flex-col items-center gap-4 shadow-2xl"
            >
              <input
                type="file"
                accept="video/*,audio/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileUpload(f);
                }}
              />

              <div className="p-4 rounded-2xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 group-hover:scale-110 transition-transform">
                <Upload className="w-8 h-8" />
              </div>

              <div className="flex flex-col gap-1.5">
                <h2 className="text-lg sm:text-2xl font-extrabold text-white">
                  Drop your noisy Video or Audio here
                </h2>
                <p className="text-xs sm:text-sm text-text-secondary max-w-md mx-auto">
                  Supports <strong className="text-white">MP4, MOV, WebM, MP3, WAV, M4A</strong>. Ideal for conversations with bells, screams, traffic, or room echo.
                </p>
              </div>

              <span className="px-5 py-2.5 rounded-xl bg-white text-black font-bold text-xs sm:text-sm shadow-lg group-hover:bg-neutral-200 transition-colors">
                Browse Video / Audio File
              </span>
            </label>

            {/* 1-Click Test Demo */}
            <div className="p-4 rounded-2xl bg-surface-elevated/40 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-xl bg-amber-500/15 text-amber-300">
                  <Flame className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-white">
                    Want to test it right now without uploading?
                  </h3>
                  <p className="text-[11px] text-text-muted">
                    Load our synthetic noisy conversation clip (speech + AC hum + loud bells + scream burst).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLoadDemo}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-black font-extrabold text-xs whitespace-nowrap hover:from-emerald-400 hover:to-teal-300 transition-all shadow-lg"
              >
                ⚡ Load Noisy Demo Clip
              </button>
            </div>
          </div>
        ) : (
          /* STAGE 2: FULL STUDIO WORKSPACE */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: PLAYER, A/B SWITCH, WAVEFORM, EXPORT */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              {/* Top File Bar */}
              <div className="p-3 rounded-xl bg-[#111111]/90 border border-white/10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-300">
                    {mediaKind === 'video' ? (
                      <Film className="w-4 h-4" />
                    ) : (
                      <Music className="w-4 h-4" />
                    )}
                  </span>
                  <span className="text-xs font-bold text-white truncate max-w-[260px] sm:max-w-sm">
                    {fileTitle}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    stopAudioPlayback();
                    setIsPlaying(false);
                    setMediaKind('none');
                    setOriginalBuffer(null);
                    setCleanedBuffer(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-surface hover:bg-white/10 text-xs text-text-secondary hover:text-white border border-white/10 flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Change File</span>
                </button>
              </div>

              {/* Video Preview Stage (when video uploaded) */}
              {mediaKind === 'video' && videoUrl && (
                <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                  <video
                    ref={videoRef}
                    src={videoUrl}
                    muted
                    playsInline
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur border border-white/15 text-[11px] font-bold flex items-center gap-1.5">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        abMode === 'cleaned' ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                      }`}
                    />
                    <span className={abMode === 'cleaned' ? 'text-emerald-300' : 'text-rose-300'}>
                      {abMode === 'cleaned' ? 'Playing: Cleaned Studio Audio' : 'Playing: Original Noisy Audio'}
                    </span>
                  </div>
                </div>
              )}

              {/* Playback & Instant A/B Comparison Bar */}
              <div className="p-3.5 rounded-2xl bg-[#111111]/90 border border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={togglePlayPause}
                    disabled={!originalBuffer || isProcessing}
                    className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:bg-neutral-200 transition-all shadow-lg disabled:opacity-50"
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? <Pause className="w-4 h-4 fill-black" /> : <Play className="w-4 h-4 fill-black ml-0.5" />}
                  </button>

                  <div className="flex flex-col">
                    <span className="text-xs font-mono font-bold text-white">
                      {formatSec(currentTime)} / {formatSec(originalBuffer?.duration || 0)}
                    </span>
                    <span className="text-[10px] text-text-muted">
                      Synced A/B Listening
                    </span>
                  </div>
                </div>

                {/* Instant A/B Toggle */}
                <div className="flex items-center p-1 rounded-xl bg-[#181818] border border-white/10 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => handleSwitchAbMode('original')}
                    className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                      abMode === 'original'
                        ? 'bg-rose-500 text-white shadow-sm'
                        : 'text-text-muted hover:text-white'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Original</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchAbMode('cleaned')}
                    className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                      abMode === 'cleaned'
                        ? 'bg-emerald-500 text-black shadow-sm'
                        : 'text-text-muted hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Cleaned AI</span>
                  </button>
                </div>
              </div>

              {/* Dual Interactive Waveform */}
              <WaveformComparison
                originalBuffer={originalBuffer}
                cleanedBuffer={cleanedBuffer}
                spikes={spikes}
                currentTime={currentTime}
                duration={originalBuffer?.duration || 0}
                abMode={abMode}
                noiseSample={noiseSample}
                isSelectingNoiseSample={isSelectingNoiseSample}
                onToggleSelectNoiseSample={() => setIsSelectingNoiseSample((p) => !p)}
                onSetNoiseSample={(range) => {
                  setNoiseSample(range);
                  setIsSelectingNoiseSample(false);
                  if (originalBuffer) {
                    runCleaning(originalBuffer, settings, range);
                  }
                }}
                onSeek={handleSeek}
              />

              {/* Cleaning Telemetry Stats */}
              {stats && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-3 rounded-xl bg-surface/70 border border-white/[0.06]">
                    <span className="text-[10px] text-text-muted uppercase font-mono">Noise Reduction</span>
                    <div className="text-base font-extrabold text-emerald-400 mt-0.5">
                      -{stats.noiseReductionDb} dB
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-surface/70 border border-white/[0.06]">
                    <span className="text-[10px] text-text-muted uppercase font-mono">Spikes Suppressed</span>
                    <div className="text-base font-extrabold text-amber-300 mt-0.5">
                      {stats.spikesSuppressed} bursts
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-surface/70 border border-white/[0.06]">
                    <span className="text-[10px] text-text-muted uppercase font-mono">Noise Floor</span>
                    <div className="text-base font-extrabold text-white mt-0.5">
                      {stats.estimatedNoiseFloorDb} dB
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-surface/70 border border-white/[0.06]">
                    <span className="text-[10px] text-text-muted uppercase font-mono">Process Speed</span>
                    <div className="text-base font-extrabold text-violet-300 mt-0.5">
                      {stats.processingTimeMs} ms
                    </div>
                  </div>
                </div>
              )}

              {/* Export Actions Card */}
              <div className="p-4 rounded-2xl bg-[#111111]/90 border border-white/10 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Export Cleaned Media (100% Free)</span>
                  </h3>
                  <span className="text-[10px] font-mono text-text-muted">No Watermarks</span>
                </div>

                {isExportingVideo && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs text-emerald-300 font-semibold">
                      <span className="flex items-center gap-1.5">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>{exportStatus}</span>
                      </span>
                      <span className="font-mono">{exportProgress}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-emerald-400 transition-all duration-200"
                        style={{ width: `${exportProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {mediaKind === 'video' && (
                    <button
                      type="button"
                      onClick={handleDownloadMp4}
                      disabled={!cleanedBuffer || isExportingVideo || isProcessing}
                      className="py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 transition-all"
                    >
                      <Film className="w-4 h-4" />
                      <span>Download Cleaned Video (.MP4)</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleDownloadWav}
                    disabled={!cleanedBuffer || isProcessing}
                    className={`py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 border transition-all disabled:opacity-50 ${
                      mediaKind !== 'video'
                        ? 'sm:col-span-2 bg-white text-black hover:bg-neutral-200 border-transparent'
                        : 'bg-surface hover:bg-white/10 text-white border-white/15'
                    }`}
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Cleaned Audio (.WAV)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: PRO CUSTOMIZER & PRESETS */}
            <div className="lg:col-span-5">
              <NoiseControlsPanel
                settings={settings}
                isProcessing={isProcessing}
                hasPendingChanges={hasPendingChanges}
                onChange={(next) => {
                  setSettings(next);
                  setHasPendingChanges(true);
                  // If user clicked a 1-click preset, auto-apply immediately for instant gratification!
                  if (next.preset !== 'custom' && originalBuffer) {
                    runCleaning(originalBuffer, next, noiseSample);
                  }
                }}
                onApply={() => {
                  if (originalBuffer) {
                    runCleaning(originalBuffer, settings, noiseSample);
                  }
                }}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
};

