'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import jsQR from 'jsqr';
import { Camera, ChevronDown, ChevronUp, QrCode, X, AlertCircle } from 'lucide-react';

interface CollapsibleQrScannerProps {
  onScanPin: (pin: string) => void;
  disabled?: boolean;
}

export const CollapsibleQrScanner: React.FC<CollapsibleQrScannerProps> = ({
  onScanPin,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const extractPinFromQr = (raw: string): string | null => {
    const trimmed = raw.trim();
    // Match ?room=123456
    const urlMatch = trimmed.match(/[?&]room=(\d{4,8})/i);
    if (urlMatch) return urlMatch[1];
    // Match plain 4-8 digit PIN
    if (/^\d{4,8}$/.test(trimmed)) return trimmed;
    return null;
  };

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setCamError(null);
      return;
    }

    let cancelled = false;

    const startScanner = async () => {
      setIsStarting(true);
      setCamError(null);

      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setCamError('Camera requires HTTPS or localhost in your browser.');
        setIsStarting(false);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setIsStarting(false);

        const scanFrame = () => {
          if (cancelled || !videoRef.current || !canvasRef.current) return;
          const video = videoRef.current;

          if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
              const code = jsQR(imgData.data, imgData.width, imgData.height, {
                inversionAttempts: 'dontInvert',
              });
              if (code?.data) {
                const pin = extractPinFromQr(code.data);
                if (pin) {
                  stopCamera();
                  setIsOpen(false);
                  onScanPin(pin);
                  return;
                }
              }
            }
          }
          rafRef.current = requestAnimationFrame(scanFrame);
        };

        rafRef.current = requestAnimationFrame(scanFrame);
      } catch {
        if (!cancelled) {
          setCamError('Could not access camera. Check permissions or use HTTPS.');
          setIsStarting(false);
        }
      }
    };

    startScanner();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [isOpen, onScanPin, stopCamera]);

  return (
    <div className="w-full rounded-xl bg-[#15151a] border border-white/10 overflow-hidden transition-all">
      {/* Collapsible Toggle Header */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-semibold text-white hover:bg-white/[0.04] transition-colors disabled:opacity-40"
      >
        <span className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-sky-500/15 text-sky-300">
            <QrCode className="w-3.5 h-3.5" />
          </span>
          <span>{isOpen ? 'Close QR Scanner' : 'Scan Room QR Code'}</span>
        </span>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-text-muted" />
        ) : (
          <ChevronDown className="w-4 h-4 text-text-muted" />
        )}
      </button>

      {/* Expandable Scanner Viewfinder */}
      {isOpen && (
        <div className="p-3 pt-0 flex flex-col gap-2.5 border-t border-white/[0.06] animate-fade-in">
          {camError ? (
            <div className="mt-2.5 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-[11px] text-rose-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <span>{camError}</span>
            </div>
          ) : (
            <div className="relative mt-2.5 w-full aspect-video rounded-xl overflow-hidden bg-black border border-white/15">
              <video
                ref={videoRef}
                muted
                playsInline
                className="w-full h-full object-cover"
              />
              <canvas ref={canvasRef} className="hidden" />

              {/* Scanning Reticle Overlay */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="w-32 h-32 rounded-2xl border-2 border-sky-400/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)] flex items-center justify-center">
                  <div className="w-full h-0.5 bg-sky-400/80 animate-pulse" />
                </div>
              </div>

              {isStarting && (
                <div className="absolute inset-0 bg-black/80 flex items-center justify-center gap-2 text-xs text-text-secondary">
                  <Camera className="w-4 h-4 animate-pulse text-sky-400" />
                  <span>Starting camera...</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white hover:bg-black border border-white/20"
                aria-label="Close scanner"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <p className="text-[10px] text-text-muted text-center">
            Point your camera at the other device&apos;s EmityDrop QR code to pair instantly.
          </p>
        </div>
      )}
    </div>
  );
};

