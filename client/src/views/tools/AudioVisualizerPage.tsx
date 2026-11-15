'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Music,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Zap,
  Video,
  Download,
  Share2,
  Sliders,
  CheckCircle2,
  Disc,
  Scissors,
  Mic2,
} from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { VisualizerCanvas } from '../../components/tools/audio-visualizer/VisualizerCanvas';
import { AudioControls } from '../../components/tools/audio-visualizer/AudioControls';
import { VisualizerSettings } from '../../components/tools/audio-visualizer/VisualizerSettings';
import { VideoExportModal } from '../../components/tools/audio-visualizer/VideoExportModal';
import { AudioTrimmer } from '../../components/tools/audio-visualizer/AudioTrimmer';
import { TemplateSelector } from '../../components/tools/audio-visualizer/TemplateSelector';
import { generateDemoBeat } from '../../components/tools/audio-visualizer/demoBeatGenerator';
import { parseID3Tags } from '../../components/tools/audio-visualizer/id3Reader';
import {
  VisualizerConfig,
  TrackMeta,
  AudioState,
} from '../../components/tools/audio-visualizer/types';
import { useToast } from '../../components/common/Toast';

export const AudioVisualizerPage: React.FC = () => {
  const { info, success, error: toastError } = useToast();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);

  // Studio configuration state
  const [config, setConfig] = useState<VisualizerConfig>({
    preset: 'radial-halo',
    aspectRatio: '16:9',
    coverMode: 'card',
    backgroundStyle: 'stardust',
    themePreset: 'violet',
    customPrimary: '#8B5CF6',
    customSecondary: '#06B6D4',
    barCount: 64,
    sensitivity: 1.2,
    backgroundBlur: 25,
    spinSpeed: 1.0,
    pulseIntensity: 1.0,
    // Cinematic VFX
    bassShake: true,
    lensFlares: true,
    crtScanlines: false,
    // Live Lyrics
    showLyrics: false,
    lyrics: [],
    lyricsRawText: '',
  });

  const [trackMeta, setTrackMeta] = useState<TrackMeta>({
    title: 'Midnight Resonance',
    artist: 'WaizMarco',
    album: 'EmityGate Studio',
    fontFamily: 'sans',
    showProgressBar: true,
    showTimestamp: true,
    showWatermark: true,
    watermarkText: 'EmityWave • EmityGate',
  });

  // Audio state
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioName, setAudioName] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.9);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Audio Trimmer state
  const [trimStart, setTrimStart] = useState<number>(0);
  const [trimEnd, setTrimEnd] = useState<number>(30);
  const [isTrimEnabled, setIsTrimEnabled] = useState<boolean>(false);

  // Cover image element for Canvas
  const [coverImage, setCoverImage] = useState<HTMLImageElement | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);

  // Load default master logo as initial cover art
  useEffect(() => {
    const img = new Image();
    img.src = '/logo.png';
    img.onload = () => {
      setCoverImage(img);
    };
  }, []);

  // Initialize Web Audio API on first interaction or track load
  const initAudioEngine = () => {
    if (!audioRef.current) return;

    if (!audioContextRef.current) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.82;
      analyserRef.current = analyser;

      if (!sourceNodeRef.current) {
        const source = ctx.createMediaElementSource(audioRef.current);
        source.connect(analyser);
        analyser.connect(ctx.destination);
        sourceNodeRef.current = source;
      }
    }

    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
  };

  // Trimmer loop enforcement
  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    const time = audioRef.current.currentTime;
    setCurrentTime(time);

    if (isTrimEnabled && time >= trimEnd) {
      audioRef.current.currentTime = trimStart;
    }
  };

  // Keyboard spacebar play/pause shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.code === 'Space' &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, audioUrl, isTrimEnabled, trimStart]);

  const togglePlay = async () => {
    if (!audioRef.current) return;
    initAudioEngine();

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      if (!audioUrl) {
        info('Loading synthetic demo beat...');
        await handleLoadDemoTrack();
        return;
      }
      try {
        if (isTrimEnabled && (audioRef.current.currentTime < trimStart || audioRef.current.currentTime >= trimEnd)) {
          audioRef.current.currentTime = trimStart;
        }
        await audioRef.current.play();
        setIsPlaying(true);
      } catch (err) {
        console.error('Play error:', err);
      }
    }
  };

  const handleSeek = (time: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const handleVolumeChange = (vol: number) => {
    setVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : vol;
    }
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (audioRef.current) {
      audioRef.current.volume = nextMuted ? 0 : volume;
    }
  };

  // Audio file upload with auto ID3 tag and cover extraction
  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    setAudioName(file.name);

    // Initial fallback title
    const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
    setTrackMeta((prev) => ({
      ...prev,
      title: cleanTitle.length > 32 ? cleanTitle.slice(0, 32) + '...' : cleanTitle,
    }));

    if (audioRef.current) {
      audioRef.current.src = url;
      audioRef.current.load();
      initAudioEngine();
    }

    // Try parsing ID3 tags (embedded album art, Title, Artist, Album)
    try {
      const id3 = await parseID3Tags(file);
      if (id3.title || id3.artist || id3.album) {
        setTrackMeta((prev) => ({
          ...prev,
          title: id3.title || prev.title,
          artist: id3.artist || prev.artist,
          album: id3.album || prev.album,
        }));
      }
      if (id3.coverBlobUrl) {
        const img = new Image();
        img.src = id3.coverBlobUrl;
        img.onload = () => {
          setCoverImage(img);
          success(`Loaded "${file.name}" with embedded album artwork & ID3 tags!`);
        };
        return;
      }
    } catch (err) {
      console.warn('ID3 parsing skipped:', err);
    }

    success(`Loaded "${file.name}"`);
  };

  // Cover image upload
  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    img.onload = () => {
      setCoverImage(img);
      success('Cover art updated!');
    };
  };

  // Generate synthetic electronic demo beat
  const handleLoadDemoTrack = async () => {
    try {
      info('Synthesizing 118 BPM electronic demo track...');
      const demo = await generateDemoBeat();
      setAudioUrl(demo.audioUrl);
      setAudioName('Emity Electronic Synth Arp (Demo)');
      setDuration(demo.duration);
      setTrimEnd(demo.duration);
      setTrackMeta((prev) => ({
        ...prev,
        title: 'Cyber Drift',
        artist: 'WaizMarco',
        album: 'EmityGate Records',
      }));

      if (audioRef.current) {
        audioRef.current.src = demo.audioUrl;
        audioRef.current.load();
        initAudioEngine();
        setTimeout(async () => {
          try {
            await audioRef.current?.play();
            setIsPlaying(true);
            success('Playing synth demo beat! Hit Play/Pause or customize your visualizer.');
          } catch (e) {}
        }, 200);
      }
    } catch (err: any) {
      toastError('Could not synthesize demo audio: ' + err.message);
    }
  };

  return (
    <>
      <SEOHead
        title="EmityWave Studio — Audio to Video & Music Visualizer"
        description="Convert MP3 music tracks into animated visualizer videos with custom album cover art, 10 dynamic reactive soundwaves, 6 animated background themes, cinematic camera shake, and instant 1080p client-side export."
        canonical="/tools/audio-visualizer"
      />

      {/* Hidden audio element used by Web Audio API */}
      <audio
        ref={audioRef}
        src={audioUrl || undefined}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={() => {
          if (audioRef.current) {
            const d = audioRef.current.duration;
            setDuration(d);
            setTrimEnd(Math.min(30, d));
          }
        }}
        onEnded={() => setIsPlaying(false)}
        crossOrigin="anonymous"
      />

      <div className="max-w-7xl 2xl:max-w-[1536px] 3xl:max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8 sm:py-12">
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <Link
            href="/tools"
            className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-white transition-colors group"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
            <span>Back to All Tools</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-violet-500/15 text-violet-300 border border-violet-500/30">
              <Sparkles className="w-3 h-3" />
              Tool 13 • EmityWave Studio Pro
            </span>
          </div>
        </div>

        {/* Studio Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-400">
              <Disc className="w-5 h-5 animate-spin-slow" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                EmityWave <span className="text-violet-400">Studio Pro</span>
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary mt-0.5">
                Turn your music into cinema. 10 real-time audio visualizers, 6 animated background themes, live synced lyrics, and instant Full HD video export.
              </p>
            </div>
          </div>
        </div>

        {/* 1-Click Pro Templates & Custom Presets */}
        <div className="mb-8">
          <TemplateSelector
            currentConfig={config}
            onApplyTemplate={(templateConfig) => {
              setConfig((prev) => ({ ...prev, ...templateConfig }));
              success('Template preset applied!');
            }}
          />
        </div>

        {/* Main Workstation Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Visualizer Canvas Display, Audio Controls & Trimmer */}
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-4">
            <div className="relative w-full rounded-2xl overflow-hidden bg-black/60 border border-border/80 p-2 sm:p-3 flex items-center justify-center min-h-[340px] sm:min-h-[460px]">
              <VisualizerCanvas
                canvasRef={canvasRef}
                analyser={analyserRef.current}
                audioRef={audioRef}
                config={config}
                trackMeta={trackMeta}
                coverImage={coverImage}
                isPlaying={isPlaying}
                currentTime={currentTime}
                duration={duration}
              />
            </div>

            {/* Audio Playback & Progress Timeline */}
            <AudioControls
              isPlaying={isPlaying}
              currentTime={currentTime}
              duration={duration}
              volume={volume}
              isMuted={isMuted}
              audioName={audioName}
              onTogglePlay={togglePlay}
              onSeek={handleSeek}
              onVolumeChange={handleVolumeChange}
              onToggleMute={toggleMute}
              onAudioUpload={handleAudioUpload}
              onCoverUpload={handleCoverUpload}
              onLoadDemoTrack={handleLoadDemoTrack}
            />

            {/* Audio Waveform Trimmer */}
            <AudioTrimmer
              duration={duration}
              trimStart={trimStart}
              trimEnd={trimEnd}
              isTrimEnabled={isTrimEnabled}
              onUpdateTrim={(start, end, enabled) => {
                setTrimStart(start);
                setTrimEnd(end);
                setIsTrimEnabled(enabled);
              }}
              onSeek={handleSeek}
            />
          </div>

          {/* Right Column: Studio Customizer Controls */}
          <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-5">
            <VisualizerSettings
              config={config}
              trackMeta={trackMeta}
              duration={duration}
              onUpdateConfig={(updates) => setConfig((prev) => ({ ...prev, ...updates }))}
              onUpdateTrackMeta={(updates) => setTrackMeta((prev) => ({ ...prev, ...updates }))}
              onOpenExportModal={() => setIsExportModalOpen(true)}
              isAudioLoaded={!!audioUrl}
            />

            {/* Feature Highlights Card */}
            <div className="p-4 rounded-2xl bg-surface/60 border border-border/80 flex flex-col gap-3 text-xs text-text-muted">
              <div className="flex items-center gap-2 text-white font-semibold">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>100% Client-Side Video Processing</span>
              </div>
              <p className="leading-relaxed">
                Your music files, cover artwork, and rendered videos never touch an external cloud server. Everything renders right in your browser memory via Web Audio & HTML5 Canvas.
              </p>
              <div className="pt-2 border-t border-border/40 flex justify-between text-[11px] font-mono">
                <span>Created for Artists & Creators</span>
                <span className="text-text-secondary">An EmityGate Product</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Educational / FAQ Showcase */}
        <div className="mt-16 pt-12 border-t border-border grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col gap-2">
            <div className="w-8 h-8 rounded-lg bg-surface-elevated border border-border flex items-center justify-center text-white mb-2">
              <Zap className="w-4 h-4 text-violet-400" />
            </div>
            <h4 className="text-sm font-bold text-white">Zero Cloud Uploads</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Never worry about uploading unreleased music to third-party cloud servers. EmityWave operates completely client-side in your browser.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <div className="w-8 h-8 rounded-lg bg-surface-elevated border border-border flex items-center justify-center text-white mb-2">
              <Share2 className="w-4 h-4 text-indigo-400" />
            </div>
            <h4 className="text-sm font-bold text-white">Social-Ready Aspect Ratios</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Export in 16:9 for YouTube videos, 9:16 for Instagram Reels and TikTok, or 1:1 for Instagram feeds and Spotify Canvas.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <div className="w-8 h-8 rounded-lg bg-surface-elevated border border-border flex items-center justify-center text-white mb-2">
              <Video className="w-4 h-4 text-emerald-400" />
            </div>
            <h4 className="text-sm font-bold text-white">Hardware Accelerated Export</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Records directly via Canvas captureStream and Web Audio destinations for crystal-clear stereo audio and smooth 30 or 60 FPS animation.
            </p>
          </div>
        </div>
      </div>

      {/* Video Export Modal */}
      <VideoExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        canvasRef={canvasRef}
        audioRef={audioRef}
        audioContext={audioContextRef.current}
        audioSourceNode={sourceNodeRef.current}
        duration={duration}
        trackTitle={trackMeta.title}
        trimStart={trimStart}
        trimEnd={trimEnd}
        isTrimEnabled={isTrimEnabled}
      />
    </>
  );
};
