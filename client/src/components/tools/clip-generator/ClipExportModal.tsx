'use client';

import React, { useState, useEffect } from 'react';
import {
  Download,
  CheckCircle2,
  X,
  Share2,
  Copy,
  Sparkles,
  Film,
  Flame,
} from 'lucide-react';
import { GeneratedClip } from './types';

interface ClipExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  videoRef: React.RefObject<HTMLVideoElement>;
  activeClip?: GeneratedClip;
  streamerTag?: string;
  gameTitle?: string;
}

export const ClipExportModal: React.FC<ClipExportModalProps> = ({
  isOpen,
  onClose,
  canvasRef,
  videoRef,
  activeClip,
  streamerTag = '@WaizStreamer',
  gameTitle = 'GTA VI',
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [copiedTags, setCopiedTags] = useState(false);

  // Suggested viral title & hashtags
  const suggestedTitle = `BRO ACTUALLY DID THIS IN ${gameTitle.toUpperCase()}?! 💀🔥 ${streamerTag}`;
  const hashtags = `#${gameTitle.replace(/[\s—-]+/g, '')} #Shorts #TikTokGaming #GamingHighlight #GTA6Clips #EmityClips #Streamer`;

  const startExport = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsExporting(true);
    setProgress(0);
    setDownloadUrl(null);

    try {
      const stream = canvas.captureStream(30);
      const recorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9',
      });
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setDownloadUrl(url);
        setIsExporting(false);
        setProgress(100);
      };

      const durationMs = (activeClip?.duration || 15) * 1000;
      const intervalMs = 200;
      let elapsed = 0;

      recorder.start();

      const progressInterval = setInterval(() => {
        elapsed += intervalMs;
        const currentProgress = Math.min(99, Math.round((elapsed / durationMs) * 100));
        setProgress(currentProgress);

        if (elapsed >= durationMs) {
          clearInterval(progressInterval);
          recorder.stop();
        }
      }, intervalMs);
    } catch {
      setIsExporting(false);
    }
  };

  const copyTags = () => {
    navigator.clipboard.writeText(`${suggestedTitle}\n\n${hashtags}`);
    setCopiedTags(true);
    setTimeout(() => setCopiedTags(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="w-full max-w-md bg-surface-elevated border border-white/20 rounded-2xl shadow-2xl p-4 sm:p-6 flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-violet-500/20 text-violet-300">
              <Film className="w-4 h-4" />
            </span>
            <h3 className="text-sm sm:text-base font-bold text-white">
              Export 9:16 Viral Short
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-text-muted hover:text-white hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clip Summary Pill */}
        {activeClip && (
          <div className="p-3 rounded-lg bg-surface border border-white/[0.06] flex items-center justify-between text-xs">
            <div>
              <span className="font-bold text-white line-clamp-1">{activeClip.title}</span>
              <span className="text-[11px] text-text-muted">
                Duration: {Math.round(activeClip.duration)}s • 9:16 Vertical HD
              </span>
            </div>
            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold">
              {activeClip.score}% Hype
            </span>
          </div>
        )}

        {/* Export Progress or Download Status */}
        {isExporting ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <span className="w-10 h-10 border-3 border-violet-500 border-t-transparent rounded-full animate-spin" />
            <div>
              <h4 className="text-sm font-bold text-white">Rendering 9:16 Short in Browser...</h4>
              <p className="text-xs text-text-secondary mt-0.5">
                Compositing Streamer Facecam + Gameplay + Animated Captions
              </p>
            </div>
            <div className="w-full bg-surface rounded-full h-2 overflow-hidden border border-white/10">
              <div
                className="bg-gradient-to-r from-violet-500 to-indigo-500 h-full transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs font-mono text-violet-400 font-bold">{progress}%</span>
          </div>
        ) : downloadUrl ? (
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-400" />
            <div>
              <h4 className="text-base font-bold text-white">Your Short is Ready!</h4>
              <p className="text-xs text-text-secondary mt-0.5">
                Ready to post straight to YouTube Shorts, TikTok & Instagram Reels.
              </p>
            </div>

            <a
              href={downloadUrl}
              download={`${(activeClip?.title || 'stream-clip').replace(/\s+/g, '-').toLowerCase()}-9x16.webm`}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download 9:16 Short (WebM)</span>
            </a>

            {/* Viral Hashtags & Title Box */}
            <div className="w-full mt-2 p-3 rounded-lg bg-surface border border-white/[0.08] text-left">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-semibold text-text-secondary">Viral Title & Tags:</span>
                <button
                  type="button"
                  onClick={copyTags}
                  className="flex items-center gap-1 text-[11px] text-amber-300 hover:underline"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedTags ? 'Copied!' : 'Copy Tags'}</span>
                </button>
              </div>
              <p className="text-xs text-white font-medium select-all">{suggestedTitle}</p>
              <p className="text-[11px] text-amber-400/90 mt-1 select-all">{hashtags}</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-xs text-text-secondary leading-relaxed">
              Export your clip as a 9:16 vertical video with your facecam positioning, dynamic captions, and streamer overlays. Processed 100% locally in your browser with zero server uploads!
            </p>

            <button
              type="button"
              onClick={startExport}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(139,92,246,0.35)] transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>Start 9:16 Render & Export</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

