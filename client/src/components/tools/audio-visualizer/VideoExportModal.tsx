'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Video, Download, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '../../common/Button';

interface VideoExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  audioRef: React.RefObject<HTMLAudioElement>;
  audioContext: AudioContext | null;
  audioSourceNode: MediaElementAudioSourceNode | null;
  duration: number;
  trackTitle: string;
  trimStart?: number;
  trimEnd?: number;
  isTrimEnabled?: boolean;
}

export const VideoExportModal: React.FC<VideoExportModalProps> = ({
  isOpen,
  onClose,
  canvasRef,
  audioRef,
  audioContext,
  audioSourceNode,
  duration,
  trackTitle,
  trimStart = 0,
  trimEnd = 30,
  isTrimEnabled = false,
}) => {
  const [exportMode, setExportMode] = useState<'trimmed' | 'short15' | 'short30' | 'full'>(
    isTrimEnabled ? 'trimmed' : 'short30'
  );
  const [fps, setFps] = useState<30 | 60>(30);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordProgress, setRecordProgress] = useState<number>(0);
  const [recordedBlobUrl, setRecordedBlobUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isTrimEnabled) {
      setExportMode('trimmed');
    }
  }, [isTrimEnabled]);

  useEffect(() => {
    if (!isOpen) {
      if (isRecording) {
        stopRecording();
      }
      setRecordedBlobUrl(null);
      setRecordProgress(0);
      setErrorMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const targetDuration =
    exportMode === 'trimmed' && isTrimEnabled
      ? Math.max(1, trimEnd - trimStart)
      : exportMode === 'short15'
      ? Math.min(15, duration)
      : exportMode === 'short30'
      ? Math.min(30, duration)
      : duration;

  const startOffset = exportMode === 'trimmed' && isTrimEnabled ? trimStart : 0;

  const startRecording = async () => {
    const canvas = canvasRef.current;
    const audio = audioRef.current;

    if (!canvas || !audio || !audioContext) {
      setErrorMessage('Audio or canvas engine not initialized.');
      return;
    }

    try {
      setErrorMessage(null);
      recordedChunksRef.current = [];
      setRecordedBlobUrl(null);
      setIsRecording(true);
      setRecordProgress(0);

      // 1. Capture video stream from canvas
      const canvasStream = canvas.captureStream(fps);

      // 2. Capture audio stream from AudioContext
      const dest = audioContext.createMediaStreamDestination();
      if (audioSourceNode) {
        try {
          audioSourceNode.connect(dest);
        } catch (e) {
          // already connected
        }
      }

      // 3. Combined stream
      const combinedStream = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...dest.stream.getAudioTracks(),
      ]);

      // Choose supported MIME type
      let mimeType = 'video/webm;codecs=vp9,opus';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/webm;codecs=vp8,opus';
      }
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/webm';
      }

      const recorder = new MediaRecorder(combinedStream, {
        mimeType,
        videoBitsPerSecond: 8000000, // 8 Mbps high quality
      });

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          recordedChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setRecordedBlobUrl(url);
        setIsRecording(false);
        setRecordProgress(100);
        if (recordIntervalRef.current) clearInterval(recordIntervalRef.current);
      };

      // Restart audio at specified offset
      audio.currentTime = startOffset;
      await audio.play();

      recorder.start(250);

      const startTime = Date.now();
      recordIntervalRef.current = setInterval(() => {
        const elapsed = (Date.now() - startTime) / 1000;
        const progress = Math.min(100, (elapsed / targetDuration) * 100);
        setRecordProgress(progress);

        if (elapsed >= targetDuration || audio.ended) {
          stopRecording();
        }
      }, 200);
    } catch (err: any) {
      console.error('Export error:', err);
      setErrorMessage(err.message || 'Failed to initialize video recorder.');
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (recordIntervalRef.current) {
      clearInterval(recordIntervalRef.current);
      recordIntervalRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsRecording(false);
  };

  const handleDownload = () => {
    if (!recordedBlobUrl) return;
    const a = document.createElement('a');
    a.href = recordedBlobUrl;
    const safeTitle = (trackTitle || 'emitywave-visualizer').toLowerCase().replace(/[^a-z0-9]/g, '-');
    a.download = `${safeTitle}-visualizer.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg rounded-2xl bg-surface-elevated border border-border/90 p-6 shadow-2xl flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-400">
              <Video className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Export Video</h3>
              <p className="text-xs text-text-muted font-mono">Hardware-accelerated client renderer</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isRecording}
            className="p-1.5 rounded-lg text-text-muted hover:text-white hover:bg-surface transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Options */}
        {!isRecording && !recordedBlobUrl && (
          <div className="flex flex-col gap-4">
            <div>
              <label className="text-xs font-semibold text-text-primary uppercase tracking-wider font-mono mb-2 block">
                Export Duration
              </label>
              <div className="grid grid-cols-3 gap-2">
                {isTrimEnabled && (
                  <button
                    type="button"
                    onClick={() => setExportMode('trimmed')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      exportMode === 'trimmed'
                        ? 'bg-surface border-white/50 text-white shadow-sm'
                        : 'bg-surface/50 border-border text-text-muted hover:text-white'
                    }`}
                  >
                    <div className="text-xs font-semibold">Trimmed Clip</div>
                    <div className="text-[10px] text-text-muted truncate">{Math.round(targetDuration)}s range</div>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setExportMode('short15')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    exportMode === 'short15'
                      ? 'bg-surface border-white/50 text-white shadow-sm'
                      : 'bg-surface/50 border-border text-text-muted hover:text-white'
                  }`}
                >
                  <div className="text-xs font-semibold">15 Seconds</div>
                  <div className="text-[10px] text-text-muted truncate">Story & Reel</div>
                </button>
                <button
                  type="button"
                  onClick={() => setExportMode('short30')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    exportMode === 'short30'
                      ? 'bg-surface border-white/50 text-white shadow-sm'
                      : 'bg-surface/50 border-border text-text-muted hover:text-white'
                  }`}
                >
                  <div className="text-xs font-semibold">30 Seconds</div>
                  <div className="text-[10px] text-text-muted truncate">Shorts & TikTok</div>
                </button>
                <button
                  type="button"
                  onClick={() => setExportMode('full')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    exportMode === 'full'
                      ? 'bg-surface border-white/50 text-white shadow-sm'
                      : 'bg-surface/50 border-border text-text-muted hover:text-white'
                  }`}
                >
                  <div className="text-xs font-semibold">Full Track</div>
                  <div className="text-[10px] text-text-muted truncate">{Math.round(duration)}s total</div>
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-text-primary uppercase tracking-wider font-mono mb-2 block">
                Frame Rate
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: 30, label: '30 FPS (Standard)', desc: 'Fast rendering, small file size' },
                  { value: 60, label: '60 FPS (Ultra Smooth)', desc: 'Cinematic high frame rate' },
                ].map((f) => (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => setFps(f.value as any)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      fps === f.value
                        ? 'bg-surface border-white/50 text-white shadow-sm'
                        : 'bg-surface/50 border-border text-text-muted hover:text-white'
                    }`}
                  >
                    <div className="text-xs font-semibold">{f.label}</div>
                    <div className="text-[10px] text-text-muted">{f.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={startRecording}
              leftIcon={<Video className="w-4 h-4" />}
              className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 mt-2"
            >
              Start Recording ({Math.round(targetDuration)}s)
            </Button>
          </div>
        )}

        {/* Recording in progress */}
        {isRecording && (
          <div className="flex flex-col items-center justify-center py-6 gap-4 text-center">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <Loader2 className="w-16 h-16 text-violet-500 animate-spin" />
              <div className="absolute text-xs font-mono font-bold text-white">
                {Math.round(recordProgress)}%
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white">Capturing Visualizer & Audio...</h4>
              <p className="text-xs text-text-muted mt-1 font-mono">
                Please do not switch tabs or minimize the window for optimal frame capture.
              </p>
            </div>

            <div className="w-full h-2 bg-surface rounded-full overflow-hidden border border-border">
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-200"
                style={{ width: `${recordProgress}%` }}
              />
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={stopRecording}
              className="text-rose-400 border-rose-500/30 hover:bg-rose-500/10 mt-2"
            >
              Stop & Save Now
            </Button>
          </div>
        )}

        {/* Finished Recording State */}
        {!isRecording && recordedBlobUrl && (
          <div className="flex flex-col items-center justify-center py-4 gap-4 text-center animate-fade-in">
            <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <div>
              <h4 className="text-base font-bold text-white">Video Ready for Download!</h4>
              <p className="text-xs text-text-muted mt-1">
                Your visualizer video with synchronized stereo audio has been rendered successfully.
              </p>
            </div>

            <div className="w-full flex flex-col gap-2 pt-2">
              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={handleDownload}
                leftIcon={<Download className="w-4 h-4" />}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold"
              >
                Download Video (.webm)
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={() => setRecordedBlobUrl(null)}
              >
                Record Another Clip
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
