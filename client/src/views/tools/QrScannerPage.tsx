'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import jsQR from 'jsqr';
import {
  Scan,
  Camera,
  Upload,
  ExternalLink,
  Copy,
  Check,
  Wifi,
  Mail,
  Phone,
  Contact,
  Globe,
  ShieldCheck,
  SwitchCamera,
  History,
  AlertCircle,
  FileImage,
} from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { Breadcrumbs } from '../../components/seo/Breadcrumbs';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { useToast } from '../../components/common/Toast';

type ScanMode = 'camera' | 'upload';

interface ParsedQrResult {
  raw: string;
  type: 'url' | 'wifi' | 'email' | 'phone' | 'vcard' | 'text';
  timestamp: string;
  metadata?: Record<string, string>;
}

export const QrScannerPage: React.FC = () => {
  const { success, error } = useToast();
  const [scanMode, setScanMode] = useState<ScanMode>('camera');

  // Camera State
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Result State
  const [currentResult, setCurrentResult] = useState<ParsedQrResult | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  // History State (stored in localStorage)
  const [history, setHistory] = useState<ParsedQrResult[]>(() => {
    try {
      const stored = localStorage.getItem('emity_qr_scan_history');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Helper sound generator for successful scan using Web Audio API
  const playBeep = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // High pitch notification ping
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch {
      // Audio autoplay policy fallback
    }
  }, []);

  // Parse raw QR string into structured types
  const parseQrData = useCallback((data: string): ParsedQrResult => {
    const trimmed = data.trim();
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // URL detection
    if (/^https?:\/\//i.test(trimmed)) {
      return { raw: trimmed, type: 'url', timestamp };
    }

    // Wi-Fi detection (WIFI:S:ssid;T:WPA;P:password;;)
    if (/^WIFI:/i.test(trimmed)) {
      const ssidMatch = trimmed.match(/S:([^;]+)/i);
      const passMatch = trimmed.match(/P:([^;]+)/i);
      const typeMatch = trimmed.match(/T:([^;]+)/i);
      return {
        raw: trimmed,
        type: 'wifi',
        timestamp,
        metadata: {
          ssid: ssidMatch ? ssidMatch[1] : 'Unknown Network',
          password: passMatch ? passMatch[1] : '',
          encryption: typeMatch ? typeMatch[1] : 'WPA',
        },
      };
    }

    // Email (mailto:...)
    if (/^mailto:/i.test(trimmed)) {
      const email = trimmed.replace(/^mailto:/i, '').split('?')[0];
      return {
        raw: trimmed,
        type: 'email',
        timestamp,
        metadata: { email },
      };
    }

    // Phone (tel:...)
    if (/^tel:/i.test(trimmed)) {
      const phone = trimmed.replace(/^tel:/i, '');
      return {
        raw: trimmed,
        type: 'phone',
        timestamp,
        metadata: { phone },
      };
    }

    // vCard
    if (/^BEGIN:VCARD/i.test(trimmed)) {
      const nameMatch = trimmed.match(/FN:([^\n\r]+)/i);
      const telMatch = trimmed.match(/TEL[;:][^\n\r]*:?([^\n\r]+)/i);
      const emailMatch = trimmed.match(/EMAIL[;:][^\n\r]*:?([^\n\r]+)/i);
      const orgMatch = trimmed.match(/ORG:([^\n\r]+)/i);
      return {
        raw: trimmed,
        type: 'vcard',
        timestamp,
        metadata: {
          name: nameMatch ? nameMatch[1].trim() : 'Contact',
          phone: telMatch ? telMatch[1].trim() : '',
          email: emailMatch ? emailMatch[1].trim() : '',
          org: orgMatch ? orgMatch[1].trim() : '',
        },
      };
    }

    // Default to plain text
    return { raw: trimmed, type: 'text', timestamp };
  }, []);

  const handleNewScanResult = useCallback((rawData: string) => {
    playBeep();
    const parsed = parseQrData(rawData);
    setCurrentResult(parsed);

    // Persist to scan history (max 20 items)
    setHistory((prev) => {
      const updated = [parsed, ...prev.filter((i) => i.raw !== parsed.raw)].slice(0, 20);
      localStorage.setItem('emity_qr_scan_history', JSON.stringify(updated));
      return updated;
    });

    success('QR Code detected successfully!');
  }, [parseQrData, playBeep, success]);

  // CAMERA SCANNING ENGINE
  const stopCamera = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const scanFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || videoRef.current.readyState !== videoRef.current.HAVE_ENOUGH_DATA) {
      animationFrameRef.current = requestAnimationFrame(scanFrame);
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (!ctx) {
      animationFrameRef.current = requestAnimationFrame(scanFrame);
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: 'dontInvert',
    });

    if (code && code.data) {
      handleNewScanResult(code.data);
      // Brief pause before scanning next frame
      setTimeout(() => {
        if (cameraActive) {
          animationFrameRef.current = requestAnimationFrame(scanFrame);
        }
      }, 1500);
      return;
    }

    animationFrameRef.current = requestAnimationFrame(scanFrame);
  }, [cameraActive, handleNewScanResult]);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    stopCamera();

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        await videoRef.current.play();
        setCameraActive(true);
        animationFrameRef.current = requestAnimationFrame(scanFrame);
      }
    } catch (err) {
      console.error(err);
      setCameraError('Unable to access camera. Please allow camera permissions in your browser.');
      setCameraActive(false);
    }
  }, [facingMode, scanFrame, stopCamera]);

  useEffect(() => {
    if (scanMode === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [scanMode, facingMode, startCamera, stopCamera]);

  // FILE UPLOAD & CLIPBOARD PASTE ENGINE
  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      error('Please select an image file (PNG, JPG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);

        if (code && code.data) {
          handleNewScanResult(code.data);
        } else {
          error('No readable QR code found in this image. Ensure the code is clear and not blurry.');
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Clipboard Paste Event Listener
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (!e.clipboardData || !e.clipboardData.items) return;
      for (let i = 0; i < e.clipboardData.items.length; i++) {
        const item = e.clipboardData.items[i];
        if (item.type.indexOf('image') !== -1) {
          const blob = item.getAsFile();
          if (blob) {
            processImageFile(blob);
          }
          break;
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  });

  const handleCopyText = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setIsCopied(true);
    success('Copied to clipboard!');
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleClearHistory = () => {
    localStorage.removeItem('emity_qr_scan_history');
    setHistory([]);
    success('Scan history cleared.');
  };

  return (
    <>
      <SEOHead
        title="QR Code Scanner — Free Live Camera & Image QR Reader"
        description="Fast client-side QR code scanner with live camera viewfinder, image upload, and clipboard paste. Decode URLs, Wi-Fi credentials, and contact cards instantly."
        canonical="/tools/qr-scanner"
        breadcrumbs={[
          { label: 'Explore Tools', href: '/tools' },
          { label: 'QR Code Scanner' },
        ]}
      />

      {/* Hidden processing canvas */}
      <canvas ref={canvasRef} className="hidden" />

      <div className="max-w-5xl 2xl:max-w-6xl 3xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8 sm:py-12">
        <Breadcrumbs
          items={[
            { label: 'Explore Tools', href: '/tools' },
            { label: 'QR Code Scanner' },
          ]}
        />

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-mono uppercase tracking-wider text-text-muted bg-surface px-2.5 py-1 rounded-md border border-border">
              Productivity
            </span>
            <Badge variant="subtle">Live Camera + File Decoder</Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            QR Code Scanner
          </h1>
          <p className="text-sm sm:text-base text-text-secondary mt-1.5 max-w-2xl leading-relaxed">
            High-speed, privacy-first QR code reader. Scan instantly using your live camera or upload/paste an image from your clipboard.
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 no-scrollbar border-b border-border">
          <button
            type="button"
            onClick={() => setScanMode('camera')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
              scanMode === 'camera'
                ? 'bg-white text-black font-semibold shadow-sm'
                : 'bg-surface text-text-secondary border border-border hover:border-border-hover hover:text-white'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Live Camera Scanner</span>
          </button>
          <button
            type="button"
            onClick={() => setScanMode('upload')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
              scanMode === 'upload'
                ? 'bg-white text-black font-semibold shadow-sm'
                : 'bg-surface text-text-secondary border border-border hover:border-border-hover hover:text-white'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Upload Image or Paste</span>
          </button>
        </div>

        {/* Workspace: 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Viewfinder / Upload (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* CAMERA MODE */}
            {scanMode === 'camera' && (
              <Card variant="elevated" padding="none" className="overflow-hidden relative bg-black">
                {/* Video feed container */}
                <div className="relative aspect-video sm:aspect-[4/3] w-full flex items-center justify-center bg-black/95 overflow-hidden">
                  <video
                    ref={videoRef}
                    className="w-full h-full object-cover"
                    muted
                  />

                  {/* Luxury Monochrome Viewfinder Overlay */}
                  {cameraActive && (
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                      {/* Darkened vignette around target */}
                      <div className="relative w-64 h-64 sm:w-72 sm:h-72">
                        {/* 4 Corner brackets */}
                        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-white rounded-tl-lg shadow-[0_0_8px_rgba(255,255,255,0.4)]" />
                        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-white rounded-tr-lg shadow-[0_0_8px_rgba(255,255,255,0.4)]" />
                        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-white rounded-bl-lg shadow-[0_0_8px_rgba(255,255,255,0.4)]" />
                        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-white rounded-br-lg shadow-[0_0_8px_rgba(255,255,255,0.4)]" />

                        {/* Animated Laser Scanning Line */}
                        <div className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-white to-transparent shadow-[0_0_12px_rgba(255,255,255,0.9)] animate-pulse-subtle top-1/2 -translate-y-1/2" />
                      </div>
                    </div>
                  )}

                  {/* Camera Permission / Error Fallback */}
                  {cameraError && (
                    <div className="absolute inset-0 bg-surface/95 flex flex-col items-center justify-center p-6 text-center">
                      <AlertCircle className="w-10 h-10 text-red-400 mb-3" />
                      <h3 className="text-sm font-bold text-white mb-1">Camera Inactive</h3>
                      <p className="text-xs text-text-secondary max-w-xs mb-4 leading-relaxed">
                        {cameraError}
                      </p>
                      <Button variant="primary" size="sm" onClick={startCamera}>
                        Retry Camera
                      </Button>
                    </div>
                  )}
                </div>

                {/* Viewfinder Controls Bar */}
                <div className="p-3.5 bg-surface-elevated border-t border-border flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-text-muted font-mono">
                      {cameraActive ? 'Scanning Active' : 'Initializing camera...'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border hover:border-border-hover text-text-secondary hover:text-white transition-colors"
                  >
                    <SwitchCamera className="w-3.5 h-3.5" />
                    <span>Flip Camera</span>
                  </button>
                </div>
              </Card>
            )}

            {/* UPLOAD / PASTE MODE */}
            {scanMode === 'upload' && (
              <Card variant="elevated" padding="lg">
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                      processImageFile(e.dataTransfer.files[0]);
                    }
                  }}
                  className="p-8 sm:p-12 border-2 border-dashed border-border hover:border-border-hover rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer transition-colors"
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.onchange = (e) => {
                      const files = (e.target as HTMLInputElement).files;
                      if (files && files[0]) processImageFile(files[0]);
                    };
                    input.click();
                  }}
                >
                  <div className="w-12 h-12 rounded-2xl bg-white/[0.08] flex items-center justify-center text-white mb-4">
                    <FileImage className="w-6 h-6 text-neutral-300" />
                  </div>
                  <h3 className="text-base font-semibold text-white">
                    Select a QR Image or Drag &amp; Drop
                  </h3>
                  <p className="text-xs text-text-secondary mt-1 max-w-sm">
                    Supports JPG, PNG, and WebP. You can also press <kbd className="font-mono bg-surface px-1.5 py-0.5 rounded border border-border">Ctrl+V</kbd> to paste from clipboard.
                  </p>
                  <Button variant="secondary" size="sm" className="mt-4">
                    Browse File
                  </Button>
                </div>
              </Card>
            )}
          </div>

          {/* Right Column: Active Result & Action Details (5 cols) */}
          <div className="lg:col-span-5 space-y-5 sticky top-24">
            {/* Decoded Result Card */}
            <Card variant="elevated" padding="lg" className="border-white/20">
              <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-text-muted">
                  Scanned Result
                </span>
                {currentResult && (
                  <Badge variant="glow" size="sm">
                    {currentResult.type.toUpperCase()}
                  </Badge>
                )}
              </div>

              {currentResult ? (
                <div className="space-y-4">
                  {/* Dynamic Payload Content Rendering */}
                  {currentResult.type === 'url' && (
                    <div className="space-y-3">
                      <div className="p-3.5 rounded-xl bg-surface border border-border">
                        <div className="flex items-center gap-2 text-xs text-text-muted mb-1">
                          <Globe className="w-3.5 h-3.5" />
                          <span>Website Link</span>
                        </div>
                        <a
                          href={currentResult.raw}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-semibold text-white hover:underline break-all block"
                        >
                          {currentResult.raw}
                        </a>
                      </div>

                      <a
                        href={currentResult.raw}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full block"
                      >
                        <Button
                          type="button"
                          variant="primary"
                          size="md"
                          className="w-full"
                          rightIcon={<ExternalLink className="w-4 h-4" />}
                        >
                          Open Website
                        </Button>
                      </a>
                    </div>
                  )}

                  {currentResult.type === 'wifi' && currentResult.metadata && (
                    <div className="space-y-3">
                      <div className="p-3.5 rounded-xl bg-surface border border-border space-y-2 text-xs">
                        <div className="flex items-center gap-2 text-text-muted">
                          <Wifi className="w-3.5 h-3.5" />
                          <span>Wi-Fi Network</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-secondary">Network (SSID):</span>
                          <strong className="text-white font-mono">{currentResult.metadata.ssid}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-secondary">Password:</span>
                          <strong className="text-white font-mono">
                            {currentResult.metadata.password || '(Open / None)'}
                          </strong>
                        </div>
                      </div>

                      {currentResult.metadata.password && (
                        <Button
                          type="button"
                          variant="primary"
                          size="md"
                          className="w-full"
                          onClick={() => handleCopyText(currentResult.metadata?.password || '')}
                          leftIcon={isCopied ? <Check className="w-4 h-4 text-black" /> : <Copy className="w-4 h-4" />}
                        >
                          {isCopied ? 'Password Copied' : 'Copy Wi-Fi Password'}
                        </Button>
                      )}
                    </div>
                  )}

                  {currentResult.type === 'vcard' && currentResult.metadata && (
                    <div className="space-y-3">
                      <div className="p-3.5 rounded-xl bg-surface border border-border space-y-2 text-xs">
                        <div className="flex items-center gap-2 text-text-muted">
                          <Contact className="w-3.5 h-3.5" />
                          <span>Contact Card</span>
                        </div>
                        <div className="text-sm font-bold text-white">{currentResult.metadata.name}</div>
                        {currentResult.metadata.org && (
                          <div className="text-text-secondary">{currentResult.metadata.org}</div>
                        )}
                        {currentResult.metadata.phone && (
                          <div className="text-text-muted font-mono">{currentResult.metadata.phone}</div>
                        )}
                        {currentResult.metadata.email && (
                          <div className="text-text-muted">{currentResult.metadata.email}</div>
                        )}
                      </div>

                      <Button
                        type="button"
                        variant="primary"
                        size="md"
                        className="w-full"
                        onClick={() => handleCopyText(currentResult.raw)}
                        leftIcon={isCopied ? <Check className="w-4 h-4 text-black" /> : <Copy className="w-4 h-4" />}
                      >
                        Copy vCard Data
                      </Button>
                    </div>
                  )}

                  {currentResult.type === 'text' && (
                    <div className="space-y-3">
                      <div className="p-3.5 rounded-xl bg-surface border border-border text-xs">
                        <span className="text-[11px] font-mono uppercase text-text-muted block mb-1">
                          Decoded Text
                        </span>
                        <p className="text-white font-mono break-all leading-relaxed max-h-48 overflow-y-auto">
                          {currentResult.raw}
                        </p>
                      </div>

                      <Button
                        type="button"
                        variant="primary"
                        size="md"
                        className="w-full"
                        onClick={() => handleCopyText(currentResult.raw)}
                        leftIcon={isCopied ? <Check className="w-4 h-4 text-black" /> : <Copy className="w-4 h-4" />}
                      >
                        {isCopied ? 'Text Copied' : 'Copy Text'}
                      </Button>
                    </div>
                  )}

                  {currentResult.type === 'email' && (
                    <div className="space-y-3">
                      <div className="p-3.5 rounded-xl bg-surface border border-border text-xs space-y-1">
                        <div className="flex items-center gap-2 text-text-muted">
                          <Mail className="w-3.5 h-3.5" />
                          <span>Email Address</span>
                        </div>
                        <div className="text-sm font-bold text-white break-all">{currentResult.metadata?.email}</div>
                      </div>
                      <a href={currentResult.raw} className="block w-full">
                        <Button variant="primary" size="md" className="w-full" rightIcon={<ExternalLink className="w-4 h-4" />}>
                          Compose Email
                        </Button>
                      </a>
                    </div>
                  )}

                  {currentResult.type === 'phone' && (
                    <div className="space-y-3">
                      <div className="p-3.5 rounded-xl bg-surface border border-border text-xs space-y-1">
                        <div className="flex items-center gap-2 text-text-muted">
                          <Phone className="w-3.5 h-3.5" />
                          <span>Phone Number</span>
                        </div>
                        <div className="text-sm font-bold font-mono text-white">{currentResult.metadata?.phone}</div>
                      </div>
                      <a href={currentResult.raw} className="block w-full">
                        <Button variant="primary" size="md" className="w-full" rightIcon={<Phone className="w-4 h-4" />}>
                          Call Number
                        </Button>
                      </a>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-12 text-center text-text-muted text-xs">
                  <Scan className="w-8 h-8 text-neutral-600 mx-auto mb-2 animate-pulse" />
                  Point your camera at a QR code or drop an image to inspect results.
                </div>
              )}
            </Card>

            {/* Scan History Card */}
            {history.length > 0 && (
              <Card variant="default" padding="md">
                <div className="flex items-center justify-between pb-3 border-b border-border mb-3">
                  <div className="flex items-center gap-2">
                    <History className="w-3.5 h-3.5 text-text-muted" />
                    <span className="text-xs font-semibold text-white">Recent Scans ({history.length})</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    className="text-[11px] text-text-muted hover:text-red-400 transition-colors"
                  >
                    Clear History
                  </button>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {history.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => setCurrentResult(item)}
                      className="p-2.5 rounded-lg bg-surface hover:bg-surface-elevated border border-border cursor-pointer transition-colors flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-white truncate font-mono text-[11px]">{item.raw}</p>
                        <span className="text-[10px] text-text-muted uppercase font-mono">
                          {item.type} • {item.timestamp}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyText(item.raw);
                        }}
                        className="text-text-muted hover:text-white p-1 rounded"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            <div className="p-3.5 rounded-xl bg-surface border border-border flex items-center gap-2.5 text-xs text-text-muted">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Camera frames are processed in local memory. No video or images are stored or uploaded.</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
