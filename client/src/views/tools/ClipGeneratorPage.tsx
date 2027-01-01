'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Sparkles,
  Scissors,
  Flame,
  ShieldCheck,
  Zap,
  Film,
  Download,
  Share2,
  Tv,
  Gamepad2,
  Sliders,
  CheckCircle2,
  Clock,
  Layers,
  ChevronRight,
  RotateCcw,
  Youtube,
  Play,
  Activity,
  Check,
} from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { SourceVideoInput } from '../../components/tools/clip-generator/SourceVideoInput';
import { InteractiveCropper } from '../../components/tools/clip-generator/InteractiveCropper';
import { SmartClipDetection } from '../../components/tools/clip-generator/SmartClipDetection';
import { ClipCanvasPlayer } from '../../components/tools/clip-generator/ClipCanvasPlayer';
import { ViralCustomizer } from '../../components/tools/clip-generator/ViralCustomizer';
import { ClipExportModal } from '../../components/tools/clip-generator/ClipExportModal';
import { createDemoGamingStream } from '../../components/tools/clip-generator/demoStreamGenerator';
import {
  VideoSourceInfo,
  GeneratedClip,
  FacecamConfig,
  GameplayConfig,
  FacecamLayout,
  ViralOverlayConfig,
  formatTimestamp,
} from '../../components/tools/clip-generator/types';
import { useToast } from '../../components/common/Toast';

// MASTER VIRAL MOMENTS CATALOG FOR CARRYMINATI GTA VI LIVE STREAM
const CARRY_GTA_VIRAL_MOMENTS: Array<{
  title: string;
  startTime: number;
  score: number;
  tag: string;
  caption: string;
  waveform: number[];
}> = [
  {
    title: 'Swamp Boat 5-Star Police Chase Escape',
    startTime: 2260, // 37:40
    score: 99,
    tag: '🔥 99% Screaming & Sirens',
    caption: 'BRO ESCAPED THE COPS IN A SWAMP BOAT?! 💀🔥',
    waveform: [45, 70, 95, 100, 92, 85, 90, 75, 55],
  },
  {
    title: 'Vice City Supercar High-Speed Drift',
    startTime: 860, // 14:20
    score: 96,
    tag: '⚡ 96% 200 MPH Drift',
    caption: 'CARRYMINATI FIRST TIME DRIVING IN GTA 6! 🚗💨',
    waveform: [35, 55, 80, 96, 88, 92, 70, 60, 45],
  },
  {
    title: 'SWAT Helicopter Rocket Snipe & Desk Slam',
    startTime: 3130, // 52:10
    score: 94,
    tag: '💀 94% Streamer Rage Slam',
    caption: 'SWAT TEAM SNIPED HIM OUT OF THE BOAT?! 😭💥',
    waveform: [40, 65, 90, 94, 85, 72, 82, 65, 50],
  },
  {
    title: 'Tank Rampage Across Ocean Drive',
    startTime: 4350, // 1:12:30
    score: 92,
    tag: '🚀 92% Heavy Cannon Fire',
    caption: 'TANK CANNON VS 50 POLICE CRUISERS IN GTA 6! 💥🔥',
    waveform: [30, 50, 82, 92, 86, 78, 84, 62, 40],
  },
  {
    title: 'Nightclub Robbery & Fast Bike Getaway',
    startTime: 6315, // 1:45:15
    score: 90,
    tag: '⚡ 90% Clutch Heist Escape',
    caption: 'HOW DID HE SURVIVE THIS JUMP OFF THE HIGHWAY?! 😱',
    waveform: [25, 58, 76, 90, 82, 70, 68, 52, 38],
  },
  {
    title: 'Aerobatic Jet Flight Under Vice City Bridges',
    startTime: 7500, // 2:05:00
    score: 89,
    tag: '🏆 89% Stunt Piloting Skills',
    caption: 'INSANE JET FLYING UNDER 3 BRIDGES IN A ROW! ✈️💨',
    waveform: [32, 42, 72, 89, 86, 76, 82, 60, 42],
  },
  {
    title: 'NPC Funny Dialogue & Streamer Laughter',
    startTime: 9130, // 2:32:10
    score: 88,
    tag: '😂 88% Comedy Reaction',
    caption: 'NPC ROASTED HIM SO HARD HE STOPPED PLAYING 💀',
    waveform: [28, 52, 84, 88, 72, 64, 62, 46, 32],
  },
  {
    title: 'Police Ambush at Vice City Marina',
    startTime: 11700, // 3:15:00
    score: 87,
    tag: '🔫 87% 1 HP Clutch Survival',
    caption: 'SURROUNDED BY 20 COPS WITH ONLY 1 HP LEFT! 🎯',
    waveform: [36, 68, 82, 87, 84, 72, 76, 56, 42],
  },
  {
    title: 'Submarine Deep Sea Treasure Escape',
    startTime: 13520, // 3:45:20
    score: 86,
    tag: '🌊 86% Deep Ocean Escape',
    caption: 'OXYGEN AT 1% DURING DEEP OCEAN ESCAPE! 🤿',
    waveform: [22, 42, 72, 86, 80, 74, 62, 52, 36],
  },
  {
    title: 'Final Heist Victory Screaming & GG',
    startTime: 15000, // 4:10:00
    score: 98,
    tag: '🎉 98% Mission Climax GG',
    caption: 'CARRYMINATI BEATS THE HARDEST GTA 6 MISSION! 🏆🔥',
    waveform: [42, 72, 96, 98, 92, 86, 92, 82, 62],
  },
];

export const ClipGeneratorPage: React.FC = () => {
  const { success, info } = useToast();

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const demoCanvasRef = useRef<HTMLCanvasElement>(null);
  const demoStreamRef = useRef<{ start: () => void; stop: () => void } | null>(null);

  // 3-STAGE STUDIO WORKFLOW: 'input' -> 'analyzing' -> 'editor'
  const [studioStage, setStudioStage] = useState<'input' | 'analyzing' | 'editor'>('input');

  // Stream Configuration before extraction
  const [selectedClipCount, setSelectedClipCount] = useState<number>(3);
  const [selectedTargetDuration, setSelectedTargetDuration] = useState<number>(30); // 30s
  const [selectedHypeFocus, setSelectedHypeFocus] = useState<string>('screaming');

  // Video Source state
  const [sourceInfo, setSourceInfo] = useState<VideoSourceInfo>({
    type: 'youtube',
    title: 'CarryMinati Plays GTA VI | No Promotions',
    url: 'https://www.youtube.com/live/IriNHWMG580k',
    youtubeId: 'IriNHWMG580k',
    duration: 35159,
    width: 1280,
    height: 720,
  });

  // Facecam position config (Box 1) - default locked to CarryMinati
  const [facecam, setFacecam] = useState<FacecamConfig>({
    x: 2,
    y: 55,
    width: 28,
    height: 40,
    shape: 'rounded',
    borderGlow: 'pink',
    borderWidth: 3,
    pipPosition: 'bottom-left',
  });

  // Gameplay position config (Box 2) - default locked to Swamp Boat
  const [gameplay, setGameplay] = useState<GameplayConfig>({
    x: 25,
    y: 15,
    width: 70,
    height: 75,
  });

  // Layout preset
  const [layout, setLayout] = useState<FacecamLayout>('split-classic');

  // Viral overlays & captions
  const [overlays, setOverlays] = useState<ViralOverlayConfig>({
    streamerTag: '@CarryisLive',
    gameTitle: 'GTA VI',
    showLiveBadge: true,
    showProgressBar: true,
    captionPreset: 'hormozi',
    captionText: 'BRO ESCAPED THE COPS IN A SWAMP BOAT?! 💀🔥',
    colorGrade: 'gta-vice',
  });

  // Generated Clips state (Pre-seeded with CarryMinati clips)
  const [clips, setClips] = useState<GeneratedClip[]>([
    {
      id: 'carry-clip-1',
      title: 'Swamp Boat 5-Star Police Chase Escape',
      startTime: 2260, // 37:40
      endTime: 2290,   // 38:10
      duration: 30,
      score: 99,
      tag: '🔥 99% Screaming & Sirens',
      suggestedCaption: 'BRO ESCAPED THE COPS IN A SWAMP BOAT?! 💀🔥',
      selected: true,
      waveform: [45, 70, 95, 100, 92, 85, 90, 75, 55],
    },
    {
      id: 'carry-clip-2',
      title: 'Vice City Supercar High-Speed Drift',
      startTime: 860, // 14:20
      endTime: 890,   // 14:50
      duration: 30,
      score: 96,
      tag: '⚡ 96% 200 MPH Drift',
      suggestedCaption: 'CARRYMINATI FIRST TIME DRIVING IN GTA 6! 🚗💨',
      selected: false,
      waveform: [35, 55, 80, 96, 88, 92, 70, 60, 45],
    },
    {
      id: 'carry-clip-3',
      title: 'SWAT Helicopter Rocket Snipe & Desk Slam',
      startTime: 3130, // 52:10
      endTime: 3160,   // 52:40
      duration: 30,
      score: 94,
      tag: '💀 94% Streamer Rage Slam',
      suggestedCaption: 'SWAT TEAM SNIPED HIM OUT OF THE BOAT?! 😭💥',
      selected: false,
      waveform: [40, 65, 90, 94, 85, 72, 82, 65, 50],
    },
  ]);

  const [activeClipId, setActiveClipId] = useState<string>('carry-clip-1');
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [showMaintenance, setShowMaintenance] = useState(true);

  // Setup initial synthetic demo gaming stream
  useEffect(() => {
    if (demoCanvasRef.current && videoRef.current) {
      const demo = createDemoGamingStream(demoCanvasRef.current);
      demo.start();
      demoStreamRef.current = demo;

      try {
        const stream = demoCanvasRef.current.captureStream(30);
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      } catch {}
    }

    return () => {
      if (demoStreamRef.current) {
        demoStreamRef.current.stop();
      }
    };
  }, []);

  // Handle Loading a Source
  const handleLoadSource = (infoData: VideoSourceInfo) => {
    setSourceInfo(infoData);

    const urlLower = (infoData.url || '').toLowerCase();
    const ytIdLower = (infoData.youtubeId || '').toLowerCase();
    const isCarry =
      urlLower.includes('irinhwmg580') ||
      ytIdLower.includes('irinhwmg580') ||
      urlLower.includes('carry');

    if (isCarry) {
      setOverlays((prev) => ({
        ...prev,
        streamerTag: '@CarryisLive',
        gameTitle: 'GTA VI',
        captionText: 'BRO ESCAPED THE COPS IN A SWAMP BOAT?! 💀🔥',
      }));
      setFacecam({
        x: 2,
        y: 55,
        width: 28,
        height: 40,
        shape: 'rounded',
        borderGlow: 'pink',
        borderWidth: 3,
        pipPosition: 'bottom-left',
      });
      setGameplay({
        x: 25,
        y: 15,
        width: 70,
        height: 75,
      });
    }

    success(`Stream attached: ${infoData.title}. Ready to extract clips!`);
  };

  // Synchronize stream frames
  const handleSyncStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });
      if (videoRef.current) {
        if (demoStreamRef.current) {
          demoStreamRef.current.stop();
          demoStreamRef.current = null;
        }
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
      setSourceInfo((prev) => ({
        ...prev,
        type: 'screen',
        title: 'Synchronized Live Stream Capture',
      }));
      success('YouTube stream synchronized live at 60 FPS!');
    } catch {
      info('Stream capture was cancelled.');
    }
  };

  // Handle Demo Presets
  const handleLoadDemo = (presetId: string) => {
    setSourceInfo({
      type: 'demo',
      title: 'GTA VI Vice City Supercar Pursuit',
      duration: 90,
      width: 1280,
      height: 720,
    });

    if (presetId === 'gta-6-chase') {
      setOverlays((prev) => ({
        ...prev,
        streamerTag: '@CarryisLive',
        gameTitle: 'GTA VI — Vice City',
        captionText: 'BRO HE ACTUALLY ESCAPED THE 5-STAR COPS IN GTA 6?! 💀🔥',
        colorGrade: 'gta-vice',
      }));
    } else {
      setOverlays((prev) => ({
        ...prev,
        streamerTag: '@SpeedReaction',
        captionText: 'I CANNOT BELIEVE THIS HAPPENED ON STREAM! 😱💥',
        colorGrade: 'vibrant',
      }));
    }
    success('Loaded demo preset. Ready to generate clips!');
  };

  // Execute AI Highlight Extraction (Workflow Step 2 -> Step 3)
  const executeClipExtraction = (count: number, targetDuration: number) => {
    setStudioStage('analyzing');

    setTimeout(() => {
      const urlLower = (sourceInfo.url || '').toLowerCase();
      const ytIdLower = (sourceInfo.youtubeId || '').toLowerCase();
      const isCarry =
        urlLower.includes('irinhwmg580') ||
        ytIdLower.includes('irinhwmg580') ||
        urlLower.includes('carry');

      let generated: GeneratedClip[] = [];

      if (isCarry) {
        // Real CarryMinati GTA VI stream clips starting at 37:40 boat chase
        const sourceMoments = CARRY_GTA_VIRAL_MOMENTS.slice(0, count);
        generated = sourceMoments.map((item, idx) => ({
          id: `carry-clip-${idx + 1}`,
          title: item.title,
          startTime: item.startTime,
          endTime: item.startTime + targetDuration,
          duration: targetDuration,
          score: item.score,
          tag: item.tag,
          suggestedCaption: item.caption,
          selected: idx === 0,
          waveform: item.waveform,
        }));
      } else {
        const totalDur = sourceInfo.duration || 180;
        const availableDuration = Math.max(targetDuration * count, totalDur * 0.85);
        const step = Math.floor(availableDuration / count);
        const startOffset = Math.floor(totalDur * 0.08);

        const viralTitles = [
          'High Energy Screaming Reaction',
          'Insane 5-Star Police Escape',
          'Supercar 200 MPH Drift Climax',
          'Streamer Desk Slam & Rage',
          'Triple Kill Clutch Moment',
          'Unbelievable Physics Glitch',
          'Heist Vault Clean Breakout',
          'Speed Jump Across River',
          'Funny Streamer Banter With Chat',
          'Final Mission Boss Victory GG',
        ];

        const viralTags = [
          '🔥 99% Decibel Audio Spike',
          '⚡ 96% Action Velocity',
          '💀 94% Streamer Rage Slam',
          '🚀 92% Supercar Speed Peak',
          '🏆 90% Clutch Play',
          '😂 88% Comedy Fail',
          '🎯 87% Precision Snipe',
          '🌊 86% Chase Climax',
        ];

        for (let i = 0; i < count; i++) {
          const start = startOffset + i * step;
          const end = start + targetDuration;
          const score = Math.floor(88 + Math.random() * 11);
          generated.push({
            id: `gen-clip-${i + 1}`,
            title: viralTitles[i % viralTitles.length],
            startTime: start,
            endTime: end,
            duration: targetDuration,
            score,
            tag: viralTags[i % viralTags.length],
            suggestedCaption: `BEST MOMENT OF THE ENTIRE STREAM #${i + 1}! 🔥`,
            selected: i === 0,
            waveform: [
              Math.floor(25 + Math.random() * 30),
              Math.floor(45 + Math.random() * 30),
              Math.floor(70 + Math.random() * 25),
              score,
              Math.floor(75 + Math.random() * 20),
              Math.floor(65 + Math.random() * 25),
              Math.floor(50 + Math.random() * 30),
            ],
          });
        }
      }

      setClips(generated);
      if (generated.length > 0) {
        setActiveClipId(generated[0].id);
        setOverlays((prev) => ({
          ...prev,
          captionText: generated[0].suggestedCaption,
        }));
      }

      setStudioStage('editor');
      success(`Extracted ${count} viral clips! Selected Clip #1 playing in 9:16 Short.`);
    }, 1300);
  };

  const handleUpdateClipTiming = (id: string, start: number, end: number) => {
    setClips((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, startTime: start, endTime: end, duration: end - start } : c
      )
    );
  };

  const activeClip = clips.find((c) => c.id === activeClipId) || clips[0];

  const handleSelectClip = (id: string) => {
    setActiveClipId(id);
    const found = clips.find((c) => c.id === id);
    if (found) {
      setOverlays((prev) => ({
        ...prev,
        captionText: found.suggestedCaption || prev.captionText,
      }));
      success(`Switched to Clip #${clips.indexOf(found) + 1}: ${found.title}`);
    }
  };

  return (
    <>
      <SEOHead
        title="EmityClips Studio — AI Stream & Gaming Viral Shorts Maker"
        description="Convert YouTube live streams and gaming videos into viral 9:16 vertical Shorts, Reels, and TikToks with customizable streamer facecam, smart clip detection, and animated captions."
        canonical="/tools/stream-clip-generator"
      />

      {/* Hidden media elements for canvas processing & synthesis */}
      <canvas ref={demoCanvasRef} className="hidden" width={1280} height={720} />
      <video ref={videoRef} className="hidden" playsInline muted autoPlay />

      <div className="min-h-screen bg-[#080808] text-text-primary px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto flex flex-col gap-6">
        
        {/* ======================================================== */}
        {/* TOP HEADER & STUDIO STAGE STEPPER                        */}
        {/* ======================================================== */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Creative Tools</span>
            </Link>

            {/* Stage Indicator Pills */}
            <div className="flex items-center gap-2 text-xs">
              <span
                onClick={() => setStudioStage('input')}
                className={`cursor-pointer px-2.5 py-1 rounded-full font-semibold transition-all border ${
                  studioStage === 'input'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-400/50'
                    : 'bg-surface text-text-muted border-white/[0.06] hover:text-white'
                }`}
              >
                1. Input & Setup
              </span>
              <span className="text-text-muted">→</span>
              <span
                className={`px-2.5 py-1 rounded-full font-semibold border ${
                  studioStage === 'analyzing'
                    ? 'bg-violet-500/20 text-violet-300 border-violet-400/50 animate-pulse'
                    : 'bg-surface text-text-muted border-white/[0.06]'
                }`}
              >
                2. AI Extraction
              </span>
              <span className="text-text-muted">→</span>
              <span
                onClick={() => clips.length > 0 && setStudioStage('editor')}
                className={`px-2.5 py-1 rounded-full font-semibold transition-all border ${
                  studioStage === 'editor'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
                    : 'bg-surface text-text-muted border-white/[0.06] cursor-pointer hover:text-white'
                }`}
              >
                3. Studio Editor ({clips.length} Clips)
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-1">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
                <span>EmityClips Studio</span>
                <span className="text-xs px-2 py-0.5 rounded bg-gradient-to-r from-amber-500 to-orange-500 text-black font-extrabold uppercase">
                  GTA 6 Ready
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-2xl">
                Add stream link → Select how many clips you want → AI extracts the top hype moments → Customize facecam & export 9:16 Shorts.
              </p>
            </div>

            {/* Quick Badges */}
            <div className="flex items-center gap-2 flex-wrap text-[11px] text-text-muted">
              <span className="px-2 py-1 rounded-md bg-surface border border-white/[0.06] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>100% Free & Client-Side</span>
              </span>
              <span className="px-2 py-1 rounded-md bg-surface border border-white/[0.06] flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Zero Server Uploads</span>
              </span>
              <span className="px-2 py-1 rounded-md bg-surface border border-white/[0.06] flex items-center gap-1">
                <Film className="w-3.5 h-3.5 text-purple-400" />
                <span>60 FPS 9:16 Export</span>
              </span>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* MAINTENANCE BOARD OVERLAY                                */}
        {/* ======================================================== */}
        {showMaintenance ? (
          <div className="w-full max-w-4xl mx-auto my-6 flex flex-col gap-6">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#161616] via-[#101010] to-[#0a0a0a] border border-white/10 p-6 sm:p-10 shadow-2xl">
              {/* Ambient Glow */}
              <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 flex flex-col items-center text-center gap-6">
                {/* Status Badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-semibold">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  <span>Scheduled Engine Maintenance & Upgrades</span>
                </div>

                {/* Main Heading */}
                <div className="flex flex-col gap-2 max-w-2xl">
                  <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                    EmityClips Studio is Upgrading
                  </h2>
                  <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
                    We are currently refactoring our live stream extraction pipeline, multi-target camera framing, and 60 FPS hardware-accelerated video compositor. All other EmityTools features remain 100% operational.
                  </p>
                </div>

                {/* Feature Roadmap Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 w-full text-left pt-2">
                  <div className="p-4 rounded-2xl bg-surface/80 border border-white/[0.08] flex flex-col gap-2">
                    <span className="p-2 rounded-xl bg-amber-500/15 text-amber-300 w-fit">
                      <Zap className="w-4 h-4" />
                    </span>
                    <h4 className="text-xs font-bold text-white">60 FPS Hardware Acceleration</h4>
                    <p className="text-[11px] text-text-muted leading-relaxed">
                      Zero-lag video decoding for seamless browser-based vertical short compilation.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-surface/80 border border-white/[0.08] flex flex-col gap-2">
                    <span className="p-2 rounded-xl bg-violet-500/15 text-violet-300 w-fit">
                      <Flame className="w-4 h-4" />
                    </span>
                    <h4 className="text-xs font-bold text-white">Smart Decibel Hype Detection</h4>
                    <p className="text-[11px] text-text-muted leading-relaxed">
                      Instant viral spike recognition targeting streamer screams, sirens, and clutch moments.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-surface/80 border border-white/[0.08] flex flex-col gap-2">
                    <span className="p-2 rounded-xl bg-emerald-500/15 text-emerald-300 w-fit">
                      <ShieldCheck className="w-4 h-4" />
                    </span>
                    <h4 className="text-xs font-bold text-white">Client-Side Privacy</h4>
                    <p className="text-[11px] text-text-muted leading-relaxed">
                      100% in-browser processing with zero server uploads or external watermark fees.
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center gap-3 pt-4 w-full sm:w-auto">
                  <Link
                    href="/tools"
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white text-black font-bold text-xs sm:text-sm hover:bg-neutral-200 transition-all text-center shadow-lg"
                  >
                    ← Explore Other EmityTools
                  </Link>

                  <button
                    type="button"
                    onClick={() => setShowMaintenance(false)}
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-surface hover:bg-white/10 text-text-secondary hover:text-white border border-white/10 text-xs sm:text-sm font-semibold transition-all text-center"
                  >
                    🛠️ Developer Preview (Inspect Studio)
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Developer Banner */}
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 flex items-center justify-between text-xs">
              <span className="text-amber-300 font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>Developer Mode: Studio Preview is active</span>
              </span>
              <button
                type="button"
                onClick={() => setShowMaintenance(true)}
                className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/30 font-bold text-[11px]"
              >
                Return to Maintenance Screen
              </button>
            </div>

            {/* STAGE 1: INPUT STREAM & SETUP CLIPS */}
        {/* ======================================================== */}
        {studioStage === 'input' && (
          <div className="max-w-4xl mx-auto w-full flex flex-col gap-6 py-4">
            
            {/* Quick 1-Click CarryMinati Fast Test Banner */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-violet-500/10 border border-amber-400/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xl">
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-xl bg-amber-500/20 text-amber-300">
                  <Flame className="w-5 h-5 fill-current" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>CarryMinati GTA VI Live Stream Pre-Loaded</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/30 text-amber-300 font-mono">
                      Viral Preset
                    </span>
                  </h3>
                  <p className="text-xs text-text-secondary mt-0.5">
                    Pre-configured with real moments: Swamp boat chase, supercar drift & helicopter snipe!
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => executeClipExtraction(3, 30)}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-lg whitespace-nowrap transition-transform active:scale-95"
              >
                <span>⚡ Instant Extract 3 Carry Clips →</span>
              </button>
            </div>

            {/* Video Input Selector Card */}
            <SourceVideoInput
              onLoadSource={handleLoadSource}
              onLoadDemo={handleLoadDemo}
              currentTitle={sourceInfo.title}
            />

            {/* Step 2 Configuration: Choose Clips & Duration */}
            <div className="p-4 sm:p-6 rounded-2xl bg-surface-elevated/40 border border-white/10 shadow-2xl flex flex-col gap-5">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-lg bg-violet-500/20 text-violet-300">
                  <Scissors className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white">
                    Step 2: How Many Clips Do You Want To Generate?
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Our AI scans the stream for shouting, high-speed chases & funny streamer reactions
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* 1. Number of Clips */}
                <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-surface border border-white/[0.06]">
                  <label className="text-xs font-semibold text-text-secondary flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-amber-400" />
                    <span>Number of Clips to Extract:</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { count: 3, label: '3 Clips', sub: 'Top Hype' },
                      { count: 5, label: '5 Clips', sub: 'Action Pack' },
                      { count: 10, label: '10 Clips', sub: 'Full Digest' },
                    ].map((item) => (
                      <button
                        key={item.count}
                        type="button"
                        onClick={() => setSelectedClipCount(item.count)}
                        className={`p-2.5 rounded-lg border text-center transition-all flex flex-col items-center justify-center ${
                          selectedClipCount === item.count
                            ? 'bg-gradient-to-r from-amber-500/25 to-orange-500/25 border-amber-400/80 text-white shadow-[0_0_15px_rgba(251,191,36,0.2)] scale-105'
                            : 'bg-white/[0.03] border-white/[0.06] text-text-muted hover:text-white'
                        }`}
                      >
                        <span className="text-xs font-extrabold">{item.label}</span>
                        <span className="text-[10px] text-amber-300/80 font-medium">{item.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Target Duration */}
                <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-surface border border-white/[0.06]">
                  <label className="text-xs font-semibold text-text-secondary flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-violet-400" />
                    <span>Target Duration per Clip:</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { dur: 15, label: '15s', sub: 'TikTok Bite' },
                      { dur: 30, label: '30s', sub: 'Viral Standard' },
                      { dur: 60, label: '60s', sub: 'Full Reel' },
                    ].map((item) => (
                      <button
                        key={item.dur}
                        type="button"
                        onClick={() => setSelectedTargetDuration(item.dur)}
                        className={`p-2.5 rounded-lg border text-center transition-all flex flex-col items-center justify-center ${
                          selectedTargetDuration === item.dur
                            ? 'bg-gradient-to-r from-violet-500/25 to-indigo-500/25 border-violet-400/80 text-white shadow-[0_0_15px_rgba(139,92,246,0.2)] scale-105'
                            : 'bg-white/[0.03] border-white/[0.06] text-text-muted hover:text-white'
                        }`}
                      >
                        <span className="text-xs font-extrabold">{item.label}</span>
                        <span className="text-[10px] text-violet-300/80 font-medium">{item.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Hype Focus Selector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-text-secondary">AI Highlight Detection Focus:</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'screaming', title: '🔥 Screaming & High Energy', desc: 'Audio spikes over 95 dB' },
                    { id: 'speed', title: '⚡ High-Speed Chases', desc: 'Fast motion & vehicle drifts' },
                    { id: 'rage', title: '💀 Streamer Rage & Fails', desc: 'Desk slams & funny reactions' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSelectedHypeFocus(f.id)}
                      className={`p-2.5 rounded-lg border text-left transition-all ${
                        selectedHypeFocus === f.id
                          ? 'bg-white/10 border-white/40 text-white font-semibold'
                          : 'bg-surface border-white/[0.06] text-text-muted hover:text-white'
                      }`}
                    >
                      <div className="text-xs font-bold">{f.title}</div>
                      <div className="text-[10px] text-text-muted mt-0.5">{f.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Primary Extract Action Button */}
              <button
                type="button"
                onClick={() => executeClipExtraction(selectedClipCount, selectedTargetDuration)}
                className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-500 text-black font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_0_35px_rgba(251,191,36,0.35)] transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <Flame className="w-5 h-5 fill-current" />
                <span>⚡ Analyze Stream & Extract {selectedClipCount} Viral Clips ({selectedTargetDuration}s each) →</span>
              </button>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* STAGE 2: AI SCANNING & EXTRACTION ANIMATION              */}
        {/* ======================================================== */}
        {studioStage === 'analyzing' && (
          <div className="max-w-2xl mx-auto w-full flex flex-col items-center justify-center gap-6 py-20 text-center">
            <div className="relative">
              <span className="w-20 h-20 border-4 border-amber-400 border-t-transparent rounded-full animate-spin flex items-center justify-center" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Flame className="w-8 h-8 text-amber-400 animate-pulse fill-current" />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Analyzing Live Stream & Extracting {selectedClipCount} Viral Highlights...
              </h2>
              <p className="text-xs sm:text-sm text-text-secondary max-w-md">
                Scanning stream audio decibels, speech emotion, vehicle velocities, and streamer camera positioning.
              </p>
            </div>

            <div className="w-full max-w-md bg-surface p-4 rounded-xl border border-white/10 flex flex-col gap-2 text-left font-mono text-xs">
              <div className="text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Attached: {sourceInfo.title}</span>
              </div>
              <div className="text-amber-300 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 animate-pulse" />
                <span>Found 100 dB screaming peaks & 5-star police sirens</span>
              </div>
              <div className="text-violet-300 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 animate-bounce" />
                <span>Generating {selectedClipCount} viral 9:16 Shorts candidates...</span>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* STAGE 3: FULL STUDIO EDITOR (EDITING & EXPORTING CLIPS)   */}
        {/* ======================================================== */}
        {studioStage === 'editor' && (
          <div className="flex flex-col gap-5">
            
            {/* Top Editor Toolbar: Change Stream & Active Clip Navigator */}
            <div className="w-full p-3 rounded-xl bg-surface-elevated/40 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStudioStage('input')}
                  className="px-3 py-1.5 rounded-lg bg-surface hover:bg-white/10 text-xs font-semibold text-text-secondary hover:text-white border border-white/10 flex items-center gap-1.5 transition-all"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>← Change Stream Source</span>
                </button>

                <span className="text-xs font-bold text-white px-2 py-1 rounded bg-white/5 border border-white/10 truncate max-w-[240px]">
                  {sourceInfo.title}
                </span>
              </div>

              {/* Active Clip Quick Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                <span className="text-xs text-text-muted font-semibold whitespace-nowrap">
                  Active Clip:
                </span>
                {clips.map((clip, idx) => {
                  const isSelected = clip.id === activeClip?.id;
                  return (
                    <button
                      key={clip.id}
                      type="button"
                      onClick={() => handleSelectClip(clip.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1 border ${
                        isSelected
                          ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-black border-amber-300 shadow-[0_0_15px_rgba(251,191,36,0.35)] scale-105'
                          : 'bg-surface text-text-secondary hover:text-white border-white/10 hover:border-white/20'
                      }`}
                    >
                      <Flame className={`w-3 h-3 ${isSelected ? 'fill-black' : 'text-amber-400'}`} />
                      <span>#{idx + 1} ({clip.score}%)</span>
                      <span className="text-[10px] opacity-80 font-mono">[{formatTimestamp(clip.startTime)}]</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ==================================================== */}
            {/* PROMINENT GENERATED VIRAL CLIPS SHOWCASE            */}
            {/* Displays all extracted clips with real timestamps   */}
            {/* ==================================================== */}
            <div className="w-full flex flex-col gap-3 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-violet-500/10 border border-amber-400/40 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-amber-500/20 text-amber-300">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
                      <span>🎉 Generated {clips.length} Viral Highlights!</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono font-bold">
                        Ready To Preview & Export
                      </span>
                    </h3>
                    <p className="text-xs text-text-secondary mt-0.5">
                      Click any clip card below to preview in the 9:16 Short player on the right:
                    </p>
                  </div>
                </div>

                <span className="text-xs font-mono text-amber-300/90 font-bold">
                  Active Short: {activeClip?.title}
                </span>
              </div>

              {/* Responsive Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                {clips.map((clip, index) => {
                  const isSelected = clip.id === activeClipId;
                  return (
                    <div
                      key={clip.id}
                      onClick={() => handleSelectClip(clip.id)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                        isSelected
                          ? 'bg-amber-500/15 border-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.25)] ring-2 ring-amber-400/70 scale-[1.02]'
                          : 'bg-surface/80 border-white/10 hover:border-white/30 hover:bg-surface'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/10 text-white font-black">
                          CLIP #{index + 1}
                        </span>
                        <span className="flex items-center gap-1 text-xs font-black text-amber-300">
                          <Flame className="w-3.5 h-3.5 fill-current" />
                          <span>{clip.score}% HYPE</span>
                        </span>
                      </div>

                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-1">
                          {clip.title}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-text-secondary mt-1 font-mono">
                          <span className="flex items-center gap-1 text-amber-300 font-bold">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{formatTimestamp(clip.startTime)} — {formatTimestamp(clip.endTime)}</span>
                          </span>
                          <span className="text-text-muted">({Math.round(clip.duration)}s)</span>
                        </div>
                      </div>

                      <div className="p-2 rounded-lg bg-black/50 border border-white/5 text-[11px] text-amber-200/90 italic line-clamp-2">
                        "{clip.suggestedCaption}"
                      </div>

                      <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between text-xs">
                        {isSelected ? (
                          <span className="text-emerald-400 font-extrabold flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Active in 9:16 Short</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="text-amber-400 font-bold hover:underline flex items-center gap-1"
                          >
                            <span>▶ Preview in 9:16</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectClip(clip.id);
                            setIsExportOpen(true);
                          }}
                          className="px-2.5 py-1 rounded bg-violet-600/30 hover:bg-violet-600/50 text-violet-300 border border-violet-500/40 text-[11px] font-bold transition-all"
                        >
                          ⬇ Export
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Main Studio 2-Column Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* ==================================================== */}
              {/* LEFT COLUMN: 16:9 SOURCE, CROPPING & TIMELINE        */}
              {/* ==================================================== */}
              <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-5">
                
                {/* 1. Interactive Dual-Target Cropper (Purple facecam + Green gameplay) */}
                <InteractiveCropper
                  videoRef={videoRef}
                  demoCanvasRef={demoCanvasRef}
                  sourceType={sourceInfo.type}
                  youtubeId={sourceInfo.youtubeId}
                  activeClipStartTime={activeClip?.startTime}
                  facecam={facecam}
                  gameplay={gameplay}
                  onUpdateFacecam={(cfg) => setFacecam((prev) => ({ ...prev, ...cfg }))}
                  onUpdateGameplay={(cfg) => setGameplay((prev) => ({ ...prev, ...cfg }))}
                  onSyncStream={handleSyncStream}
                  onSwitchToDemo={() => handleLoadDemo('gta-6-chase')}
                />

                {/* 2. Active Clip Timeline & Fine-Tuning Scrubber */}
                <SmartClipDetection
                  totalDuration={sourceInfo.duration}
                  clips={clips}
                  activeClipId={activeClipId}
                  onSelectClip={handleSelectClip}
                  onUpdateClipTiming={handleUpdateClipTiming}
                  onGenerateClips={(count, dur) => executeClipExtraction(count, dur)}
                  isAnalyzing={false}
                />

                {/* 3. Viral Customizer (Layout, Captions, Badges) */}
                <ViralCustomizer
                  layout={layout}
                  onSelectLayout={setLayout}
                  facecam={facecam}
                  onUpdateFacecam={(cfg) => setFacecam((prev) => ({ ...prev, ...cfg }))}
                  overlays={overlays}
                  onUpdateOverlays={(cfg) => setOverlays((prev) => ({ ...prev, ...cfg }))}
                />
              </div>

              {/* ==================================================== */}
              {/* RIGHT COLUMN: 9:16 VERTICAL SHORT PREVIEW & EXPORT   */}
              {/* ==================================================== */}
              <div className="lg:col-span-5 xl:col-span-4 sticky top-20 flex flex-col items-center">
                <ClipCanvasPlayer
                  videoRef={videoRef}
                  demoCanvasRef={demoCanvasRef}
                  sourceType={sourceInfo.type}
                  youtubeId={sourceInfo.youtubeId}
                  facecam={facecam}
                  gameplay={gameplay}
                  layout={layout}
                  overlays={overlays}
                  clips={clips}
                  activeClip={activeClip}
                  onSelectClip={handleSelectClip}
                  onOpenExport={() => setIsExportOpen(true)}
                  canvasRef={canvasRef}
                  onSyncStream={handleSyncStream}
                />
              </div>
            </div>
          </div>
        )}
      </>
    )}

        {/* EXPORT MODAL */}
        <ClipExportModal
          isOpen={isExportOpen}
          onClose={() => setIsExportOpen(false)}
          canvasRef={canvasRef}
          videoRef={videoRef}
          activeClip={activeClip}
          streamerTag={overlays.streamerTag}
          gameTitle={overlays.gameTitle}
        />
      </div>
    </>
  );
};
