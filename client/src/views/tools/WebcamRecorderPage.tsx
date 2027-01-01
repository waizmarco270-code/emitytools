'use client';

import React, { useState, useRef, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import {
  ArrowLeft,
  Camera,
  Video,
  Square,
  Pause,
  Play,
  Smartphone,
  FlipHorizontal,
  Download,
  Music,
  ShieldCheck,
  Zap,
  Crown,
  Loader2,
  RotateCcw,
  RefreshCw,
} from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { useToast } from '../../components/common/Toast';
import { recordToolHistoryMetadata } from '@/lib/sessionStore';
import {
  AudioStudioSettings,
  AvatarExpression,
  CAM_GRADIENTS,
  CamAspectRatio,
  CamFps,
  CamResolution,
  FaceMaskTemplate,
  LIVE_AVATAR_IDS,
  LightingFilter,
  TeleprompterSettings,
  VirtualBgMode,
} from '../../components/tools/webcam-recorder/types';
import {
  applyChromaKeyToFrame,
  drawFaceMask,
  extractFaceRig,
  loadFaceDetector,
  loadFaceLandmarker,
  loadSelfieSegmenter,
} from '../../components/tools/webcam-recorder/visionEngine';
import { FaceRigState, drawLiveAvatar } from '../../components/tools/webcam-recorder/liveAvatars';
import { MobileCamBridge, generateCamPin } from '../../components/tools/webcam-recorder/mobileCamBridge';
import { exportRecordedMedia } from '../../components/tools/webcam-recorder/exportUtils';
import { MobileCamModal } from '../../components/tools/webcam-recorder/MobileCamModal';
import { CamControlsPanel } from '../../components/tools/webcam-recorder/CamControlsPanel';

const WebcamRecorderInner: React.FC = () => {
  const { userId } = useAuth();
  const searchParams = useSearchParams();
  const mobilePinParam = searchParams?.get('cam')?.replace(/\D/g, '') || '';
  const { success, error, info } = useToast();

  // If opened on phone with ?cam=PIN -> Mobile Wireless Camera Sender UI
  const [activeMobilePin, setActiveMobilePin] = useState<string>(mobilePinParam);
  const [manualPinInput, setManualPinInput] = useState<string>(mobilePinParam);
  const [showQrRescan, setShowQrRescan] = useState(false);
  const [mobileFacing, setMobileFacing] = useState<'user' | 'environment'>('user');
  const [mobileStatus, setMobileStatus] = useState<'idle' | 'connecting' | 'streaming' | 'error'>('idle');
  const [mobileErrorMsg, setMobileErrorMsg] = useState<string>('');
  const mobileVideoRef = useRef<HTMLVideoElement>(null);
  const mobileBridgeRef = useRef<MobileCamBridge | null>(null);
  const mobileStreamRef = useRef<MediaStream | null>(null);

  // PC Studio Refs
  const sourceVideoRef = useRef<HTMLVideoElement>(null);
  const outputCanvasRef = useRef<HTMLCanvasElement>(null);
  const tempPersonCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const customBgImgRef = useRef<HTMLImageElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const pcBridgeRef = useRef<MobileCamBridge | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const teleprompterRef = useRef<HTMLDivElement>(null);

  // Camera & Recording State
  const [cameraActive, setCameraActive] = useState(false);
  const [sourceKind, setSourceKind] = useState<'local' | 'mobile'>('local');
  const [aspectRatio, setAspectRatio] = useState<CamAspectRatio>('16:9');
  const [resolution, setResolution] = useState<CamResolution>('1080p');
  const [fps, setFps] = useState<CamFps>(30);
  const [mirror, setMirror] = useState(true);

  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [recDuration, setRecDuration] = useState(0);

  // Recorded Clip & Export State
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string>('');
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState('');
  const [exportPct, setExportPct] = useState(0);

  // Mobile Bridge Modal
  const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);
  const [camPin, setCamPin] = useState('');
  const [bridgeStatus, setBridgeStatus] = useState('idle');

  // Virtual BG, Mask, Lighting, Audio, Teleprompter
  const [bgMode, setBgMode] = useState<VirtualBgMode>('none');
  const [bgBlur, setBgBlur] = useState(14);
  const [bgSolidColor, setBgSolidColor] = useState('#00b140');
  const [bgGradientId, setBgGradientId] = useState('cyber');
  const [customBgUrl, setCustomBgUrl] = useState<string | undefined>();
  const [chromaKeyColor, setChromaKeyColor] = useState('#00b140');
  const [chromaTolerance, setChromaTolerance] = useState(48);

  const [faceMask, setFaceMask] = useState<FaceMaskTemplate>('none');
  const [maskScale, setMaskScale] = useState(1.18);
  const [customEmoji, setCustomEmoji] = useState('😎');
  const [customMaskUrl, setCustomMaskUrl] = useState<string | undefined>();
  const customMaskImgRef = useRef<HTMLImageElement | null>(null);
  const [avatarExpression, setAvatarExpression] = useState<AvatarExpression>('auto');
  const [pngIdleUrl, setPngIdleUrl] = useState<string | undefined>('/avatars/handsome-anime/idle.svg');
  const [pngTalkUrl, setPngTalkUrl] = useState<string | undefined>('/avatars/handsome-anime/talk.svg');
  const [pngBlinkUrl, setPngBlinkUrl] = useState<string | undefined>('/avatars/handsome-anime/blink.svg');
  const pngIdleImgRef = useRef<HTMLImageElement | null>(null);
  const pngTalkImgRef = useRef<HTMLImageElement | null>(null);
  const pngBlinkImgRef = useRef<HTMLImageElement | null>(null);
  const audioLevelRef = useRef(0);
  const smoothFaceRef = useRef<FaceRigState | null>(null);
  const lastMaskRef = useRef<{ data: Uint8Array; w: number; h: number } | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const [lighting, setLighting] = useState<LightingFilter>({
    brightness: 102,
    contrast: 104,
    saturation: 106,
    warmth: 0,
  });

  const [audio, setAudio] = useState<AudioStudioSettings>({
    noiseSuppression: true,
    echoCancellation: true,
    autoGainControl: true,
    gainPercent: 100,
    muted: false,
  });
  const [audioLevelPct, setAudioLevelPct] = useState(0);

  const [teleprompter, setTeleprompter] = useState<TeleprompterSettings>({
    enabled: false,
    text: '',
    speed: 3,
    fontSize: 22,
    scrolling: false,
  });

  // Live Vision Models ref
  const segRef = useRef<import('@mediapipe/tasks-vision').ImageSegmenter | null>(null);
  const faceRef = useRef<import('@mediapipe/tasks-vision').FaceDetector | null>(null);
  const landmarkerRef = useRef<import('@mediapipe/tasks-vision').FaceLandmarker | null>(null);
  const lastVideoTimeRef = useRef(-1);

  // Cache custom backdrop image
  useEffect(() => {
    if (!customBgUrl) {
      customBgImgRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      customBgImgRef.current = img;
    };
    img.src = customBgUrl;
  }, [customBgUrl]);

  // Cache custom face mask image (anime character / avatar / PNG)
  useEffect(() => {
    if (!customMaskUrl) {
      customMaskImgRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      customMaskImgRef.current = img;
    };
    img.src = customMaskUrl;
  }, [customMaskUrl]);

  // Lazy-load AI Selfie Segmenter when Virtual BG enabled
  useEffect(() => {
    if (!['blur', 'solid', 'gradient', 'image'].includes(bgMode) || segRef.current) return;
    setAiLoading(true);
    loadSelfieSegmenter().then((seg) => {
      segRef.current = seg;
      setAiLoading(false);
      if (!seg) info('AI background model unavailable offline; Green Key mode works offline!');
    });
  }, [bgMode, info]);

  // Cache custom PNGTuber talking avatar images
  useEffect(() => {
    const load = (url: string | undefined, ref: React.MutableRefObject<HTMLImageElement | null>) => {
      if (!url) {
        ref.current = null;
        return;
      }
      const img = new Image();
      img.onload = () => {
        ref.current = img;
      };
      img.src = url;
    };
    load(pngIdleUrl, pngIdleImgRef);
    load(pngTalkUrl, pngTalkImgRef);
    load(pngBlinkUrl, pngBlinkImgRef);
  }, [pngIdleUrl, pngTalkUrl, pngBlinkUrl]);

  // Keyboard hotkeys 0–3 for instant live avatar expression switching
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === '0') setAvatarExpression('auto');
      else if (e.key === '1') setAvatarExpression('happy');
      else if (e.key === '2') setAvatarExpression('angry');
      else if (e.key === '3') setAvatarExpression('shocked');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Lazy-load AI Face Detector / Face Landmarker when any Mask or Live Avatar enabled
  useEffect(() => {
    if (faceMask === 'none') return;
    const isLiveAvatar = LIVE_AVATAR_IDS.includes(faceMask);
    if (isLiveAvatar && !landmarkerRef.current) {
      setAiLoading(true);
      loadFaceLandmarker().then((lm) => {
        landmarkerRef.current = lm;
        setAiLoading(false);
        if (!lm && !faceRef.current) {
          loadFaceDetector().then((det) => {
            faceRef.current = det;
          });
        }
      });
    } else if (!isLiveAvatar && !faceRef.current) {
      setAiLoading(true);
      loadFaceDetector().then((det) => {
        faceRef.current = det;
        setAiLoading(false);
      });
    }
  }, [faceMask]);

  // Cleanup everything on unmount
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      mobileStreamRef.current?.getTracks().forEach((t) => t.stop());
      pcBridgeRef.current?.cleanup();
      mobileBridgeRef.current?.cleanup();
      audioCtxRef.current?.close().catch(() => {});
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Recording duration ticker
  useEffect(() => {
    if (!isRecording || isPaused) return;
    const t = setInterval(() => setRecDuration((d) => d + 1), 1000);
    return () => clearInterval(t);
  }, [isRecording, isPaused]);

  // Teleprompter auto-scroll
  useEffect(() => {
    if (!teleprompter.enabled || !teleprompter.scrolling) return;
    const id = setInterval(() => {
      if (teleprompterRef.current) {
        teleprompterRef.current.scrollTop += teleprompter.speed * 0.65;
      }
    }, 30);
    return () => clearInterval(id);
  }, [teleprompter.enabled, teleprompter.scrolling, teleprompter.speed]);

  // Update Mic Gain live
  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = audio.muted ? 0 : audio.gainPercent / 100;
    }
  }, [audio.gainPercent, audio.muted]);

  // Attach AudioContext Gain + Live Level Meter to active stream
  const attachAudioMeter = useCallback((stream: MediaStream) => {
    if (stream.getAudioTracks().length === 0) return;
    try {
      audioCtxRef.current?.close().catch(() => {});
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      audioCtxRef.current = ctx;

      const src = ctx.createMediaStreamSource(stream);
      const gain = ctx.createGain();
      gain.gain.value = audio.muted ? 0 : audio.gainPercent / 100;
      gainNodeRef.current = gain;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      const data = new Uint8Array(analyser.frequencyBinCount);

      src.connect(gain);
      gain.connect(analyser);

      const tick = () => {
        if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') return;
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        const pct = Math.min(100, Math.round((avg / 140) * 100));
        audioLevelRef.current = pct / 100;
        setAudioLevelPct(pct);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    } catch {}
  }, [audio.muted, audio.gainPercent]);

  // Start local PC Webcam
  const startLocalCamera = async () => {
    try {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      const dims =
        resolution === '1080p' ? { width: { ideal: 1920 }, height: { ideal: 1080 } } : { width: { ideal: 1280 }, height: { ideal: 720 } };

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { ...dims, frameRate: { ideal: fps } },
        audio: {
          noiseSuppression: audio.noiseSuppression,
          echoCancellation: audio.echoCancellation,
          autoGainControl: audio.autoGainControl,
        },
      });
      streamRef.current = stream;
      if (sourceVideoRef.current) {
        sourceVideoRef.current.srcObject = stream;
        await sourceVideoRef.current.play();
      }
      setSourceKind('local');
      setCameraActive(true);
      attachAudioMeter(stream);
      success('Webcam connected! Pick a Virtual Background or Face Mask.');
    } catch {
      error('Could not access webcam/microphone. Please allow browser permissions.');
    }
  };

  // Start Mobile Bridge Host (PC side)
  const openMobileCamBridge = async () => {
    const pin = generateCamPin();
    setCamPin(pin);
    setBridgeStatus('waiting');
    setIsMobileModalOpen(true);

    if (!pcBridgeRef.current) pcBridgeRef.current = new MobileCamBridge();
    await pcBridgeRef.current.hostReceiver(
      pin,
      async (remoteStream) => {
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = remoteStream;
        if (sourceVideoRef.current) {
          sourceVideoRef.current.srcObject = remoteStream;
          await sourceVideoRef.current.play().catch(() => {});
        }
        setSourceKind('mobile');
        setCameraActive(true);
        setIsMobileModalOpen(false);
        attachAudioMeter(remoteStream);
        success('Mobile Phone Camera connected live via P2P!');
      },
      (st) => setBridgeStatus(st)
    );
  };

  // Real-time 30–60 FPS Compositor Loop (Lighting + Virtual BG + Face Mask)
  useEffect(() => {
    if (!cameraActive) return;
    let rafId = 0;

    if (!tempPersonCanvasRef.current) {
      tempPersonCanvasRef.current = document.createElement('canvas');
    }

    const renderFrame = () => {
      const video = sourceVideoRef.current;
      const out = outputCanvasRef.current;
      if (!video || !out || video.readyState < 2 || video.videoWidth === 0) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }

      const targetW =
        aspectRatio === '9:16'
          ? 720
          : aspectRatio === '1:1'
          ? 720
          : resolution === '1080p'
          ? 1280
          : 960;
      const targetH =
        aspectRatio === '9:16' ? 1280 : aspectRatio === '1:1' ? 720 : Math.round((targetW * 9) / 16);

      if (out.width !== targetW || out.height !== targetH) {
        out.width = targetW;
        out.height = targetH;
      }

      const ctx = out.getContext('2d')!;
      const pCanvas = tempPersonCanvasRef.current!;
      if (pCanvas.width !== targetW || pCanvas.height !== targetH) {
        pCanvas.width = targetW;
        pCanvas.height = targetH;
      }
      const pCtx = pCanvas.getContext('2d')!;

      // Cover-fit video coordinates
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      const vAspect = vw / vh;
      const cAspect = targetW / targetH;
      let dw = targetW;
      let dh = targetH;
      if (vAspect > cAspect) dw = dh * vAspect;
      else dh = dw / vAspect;
      const dx = (targetW - dw) / 2;
      const dy = (targetH - dh) / 2;

      const drawMirrored = (targetCtx: CanvasRenderingContext2D, filterStr = 'none') => {
        targetCtx.save();
        targetCtx.filter = filterStr;
        if (mirror) {
          targetCtx.translate(targetW, 0);
          targetCtx.scale(-1, 1);
        }
        targetCtx.drawImage(video, dx, dy, dw, dh);
        targetCtx.restore();
        targetCtx.filter = 'none';
      };

      const filterStr = `brightness(${lighting.brightness}%) contrast(${lighting.contrast}%) saturate(${lighting.saturation}%)`;

      const drawBackdropLayer = () => {
        if (bgMode === 'blur') {
          drawMirrored(ctx, `blur(${bgBlur}px) brightness(92%)`);
        } else if (bgMode === 'solid' || bgMode === 'chroma') {
          ctx.fillStyle = bgMode === 'chroma' ? '#0f172a' : bgSolidColor;
          ctx.fillRect(0, 0, targetW, targetH);
        } else if (bgMode === 'gradient') {
          const g = CAM_GRADIENTS.find((x) => x.id === bgGradientId) || CAM_GRADIENTS[0];
          const grad = ctx.createLinearGradient(0, 0, targetW, targetH);
          grad.addColorStop(0, g.stops[0]);
          grad.addColorStop(1, g.stops[1]);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, targetW, targetH);
        } else if (bgMode === 'image' && customBgImgRef.current) {
          const img = customBgImgRef.current;
          const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
          let bgW = targetW;
          let bgH = targetH;
          if (imgAspect > cAspect) bgW = bgH * imgAspect;
          else bgH = bgW / imgAspect;
          ctx.drawImage(img, (targetW - bgW) / 2, (targetH - bgH) / 2, bgW, bgH);
        }
      };

      // 1. Background & Person Compositing
      if (bgMode === 'none') {
        drawMirrored(ctx, filterStr);
      } else if (bgMode === 'chroma') {
        drawBackdropLayer();
        pCtx.clearRect(0, 0, targetW, targetH);
        drawMirrored(pCtx, filterStr);
        applyChromaKeyToFrame(pCtx, targetW, targetH, chromaKeyColor, chromaTolerance);
        ctx.drawImage(pCanvas, 0, 0);
      } else {
        // AI Virtual Background
        drawBackdropLayer();
        pCtx.clearRect(0, 0, targetW, targetH);
        drawMirrored(pCtx, filterStr);

        if (segRef.current && video.currentTime !== lastVideoTimeRef.current) {
          lastVideoTimeRef.current = video.currentTime;
          try {
            const res = segRef.current.segmentForVideo(video, performance.now());
            const mask = res.categoryMask;
            if (mask) {
              const maskArr = mask.getAsUint8Array();
              lastMaskRef.current = {
                data: new Uint8Array(maskArr),
                w: mask.width,
                h: mask.height,
              };
              mask.close();
            }
          } catch {}
        }

        const cachedMask = lastMaskRef.current;
        if (cachedMask) {
          const { data: maskArr, w: mW, h: mH } = cachedMask;
          const imgData = pCtx.getImageData(0, 0, targetW, targetH);
          const px = imgData.data;

          for (let y = 0; y < targetH; y++) {
            const normY = (y - dy) / dh;
            const my = Math.max(0, Math.min(mH - 1, Math.floor(normY * mH)));
            const rowOffset = my * mW;
            const pxRowOffset = y * targetW;
            for (let x = 0; x < targetW; x++) {
              const sx = mirror ? targetW - 1 - x : x;
              const normX = (sx - dx) / dw;
              const mx = Math.max(0, Math.min(mW - 1, Math.floor(normX * mW)));
              const val = maskArr[rowOffset + mx];
              // In MediaPipe selfie_segmenter.tflite, 0 = person/foreground, >0 (255) = background
              if (val !== 0) {
                px[(pxRowOffset + x) * 4 + 3] = 0;
              }
            }
          }
          pCtx.putImageData(imgData, 0, 0);
        }
        ctx.drawImage(pCanvas, 0, 0);
      }

      // 2. Warmth Tint
      if (lighting.warmth !== 0) {
        const alpha = Math.min(0.22, (Math.abs(lighting.warmth) / 30) * 0.18);
        ctx.fillStyle =
          lighting.warmth > 0 ? `rgba(255,165,60,${alpha})` : `rgba(56,189,248,${alpha})`;
        ctx.fillRect(0, 0, targetW, targetH);
      }

      // 3. AI Face-Tracking Privacy Mask OR 2.5D / PNGTuber Live Lip-Sync Avatar
      if (faceMask !== 'none') {
        const isLiveAvatar = LIVE_AVATAR_IDS.includes(faceMask);
        const nowMs = performance.now();
        const nowSec = nowMs / 1000;
        const micLvl = audio.muted ? 0 : audioLevelRef.current;

        if (isLiveAvatar && landmarkerRef.current) {
          try {
            const res = landmarkerRef.current.detectForVideo(out, nowMs);
            const lm = res.faceLandmarks?.[0];
            if (lm && lm.length > 0) {
              const bs = res.faceBlendshapes?.[0]?.categories;
              const target = extractFaceRig(lm, bs, targetW, targetH, micLvl, nowSec);
              const prev = smoothFaceRef.current;
              const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
              const rig: FaceRigState = prev
                ? {
                    cx: lerp(prev.cx, target.cx, 0.42),
                    cy: lerp(prev.cy, target.cy, 0.42),
                    w: lerp(prev.w, target.w, 0.38),
                    h: lerp(prev.h, target.h, 0.38),
                    roll: lerp(prev.roll, target.roll, 0.35),
                    mouthOpen: lerp(prev.mouthOpen, target.mouthOpen, 0.55),
                    blinkLeft: target.blinkLeft,
                    blinkRight: target.blinkRight,
                    smile: lerp(prev.smile, target.smile, 0.3),
                    browUp: lerp(prev.browUp, target.browUp, 0.3),
                    browDown: lerp(prev.browDown, target.browDown, 0.3),
                    mouthPucker: lerp(prev.mouthPucker, target.mouthPucker, 0.3),
                    time: nowSec,
                  }
                : target;
              smoothFaceRef.current = rig;
              drawLiveAvatar(ctx, rig, faceMask, maskScale, avatarExpression, {
                idle: pngIdleImgRef.current,
                talk: pngTalkImgRef.current,
                blink: pngBlinkImgRef.current,
              });
            }
          } catch {}
        } else if (faceRef.current) {
          try {
            const det = faceRef.current.detectForVideo(out, nowMs);
            if (det.detections && det.detections.length > 0) {
              det.detections.forEach((d) => {
                const bb = d.boundingBox;
                if (bb) {
                  if (isLiveAvatar) {
                    const fallbackRig: FaceRigState = {
                      cx: bb.originX + bb.width / 2,
                      cy: bb.originY + bb.height / 2,
                      w: bb.width,
                      h: bb.height,
                      roll: 0,
                      mouthOpen: micLvl,
                      blinkLeft: 0,
                      blinkRight: 0,
                      smile: 0,
                      browUp: 0,
                      browDown: 0,
                      mouthPucker: 0,
                      time: nowSec,
                    };
                    drawLiveAvatar(ctx, fallbackRig, faceMask, maskScale, avatarExpression, {
                      idle: pngIdleImgRef.current,
                      talk: pngTalkImgRef.current,
                      blink: pngBlinkImgRef.current,
                    });
                  } else {
                    drawFaceMask(
                      ctx,
                      out,
                      { x: bb.originX, y: bb.originY, w: bb.width, h: bb.height },
                      faceMask,
                      maskScale,
                      customEmoji,
                      customMaskImgRef.current
                    );
                  }
                }
              });
            }
          } catch {}
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [
    cameraActive,
    aspectRatio,
    resolution,
    mirror,
    bgMode,
    bgBlur,
    bgSolidColor,
    bgGradientId,
    chromaKeyColor,
    chromaTolerance,
    faceMask,
    maskScale,
    customEmoji,
    avatarExpression,
    audio.muted,
    lighting,
  ]);

  // Begin recording after 3-2-1 countdown
  const triggerRecord = () => {
    if (!cameraActive || !outputCanvasRef.current) return;
    setRecordedBlob(null);
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl('');
    }
    setCountdown(3);
    let c = 3;
    const timer = setInterval(() => {
      c -= 1;
      if (c <= 0) {
        clearInterval(timer);
        setCountdown(null);
        startActualRecording();
      } else {
        setCountdown(c);
      }
    }, 850);
  };

  const startActualRecording = () => {
    const out = outputCanvasRef.current;
    if (!out) return;
    const canvasStream = out.captureStream(fps);
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((t) => canvasStream.addTrack(t));
    }

    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
      ? 'video/webm;codecs=vp9,opus'
      : 'video/webm';
    const recorder = new MediaRecorder(canvasStream, { mimeType: mime, videoBitsPerSecond: 4500000 });
    chunksRef.current = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      setRecordedBlob(blob);
      setRecordedUrl(url);
      setIsRecording(false);
      setIsPaused(false);
      success('Recording complete! Download Video OR Audio-Only below.');
      if (userId) {
        recordToolHistoryMetadata(userId, {
          toolSlug: 'webcam-recorder',
          toolName: 'EmityCam Studio',
          action: 'Recorded Webcam Clip',
          fileSizeBytes: blob.size,
          summary: `${resolution} • ${aspectRatio} • ${sourceKind} cam`,
        });
      }
    };

    recorderRef.current = recorder;
    recorder.start(250);
    setRecDuration(0);
    setIsRecording(true);
    setIsPaused(false);
  };

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const togglePause = () => {
    const r = recorderRef.current;
    if (!r) return;
    if (r.state === 'recording') {
      r.pause();
      setIsPaused(true);
    } else if (r.state === 'paused') {
      r.resume();
      setIsPaused(false);
    }
  };

  const takeSnapshot = () => {
    const out = outputCanvasRef.current;
    if (!out) return;
    const url = out.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `emitycam_photo_${Date.now()}.png`;
    a.click();
    success('Snapshot saved as PNG!');
  };

  const handleExport = async (fmt: 'webm' | 'mp4' | 'mp3' | 'wav') => {
    if (!recordedBlob) return;
    if (fmt === 'webm') {
      const a = document.createElement('a');
      a.href = recordedUrl;
      a.download = `emitycam_${Date.now()}.webm`;
      a.click();
      return;
    }

    setIsExporting(true);
    setExportPct(5);
    setExportStatus(`Exporting ${fmt.toUpperCase()}...`);
    try {
      const outBlob = await exportRecordedMedia(
        recordedBlob,
        fmt,
        (p) => setExportPct(p),
        (m) => setExportStatus(m)
      );
      const url = URL.createObjectURL(outBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `emitycam_${Date.now()}.${fmt}`;
      a.click();
      URL.revokeObjectURL(url);
      success(`Downloaded ${fmt.toUpperCase()}!`);
    } catch {
      error('Export failed in this browser. Try WebM download.');
    } finally {
      setIsExporting(false);
      setExportPct(0);
      setExportStatus('');
    }
  };

  // ========================================================
  // MOBILE WIRELESS CAMERA SENDER VIEW (?cam=XXXXXX)
  // ========================================================
  if (mobilePinParam) {
    const effectivePin = (activeMobilePin || mobilePinParam).replace(/\D/g, '').slice(0, 6);

    const startMobileStream = async (facing: 'user' | 'environment', pinOverride?: string) => {
      const targetPin = (pinOverride || effectivePin).replace(/\D/g, '');
      if (targetPin.length !== 6) {
        setMobileErrorMsg('Please enter a valid 6-digit PIN from your PC screen.');
        setMobileStatus('error');
        return;
      }

      setActiveMobilePin(targetPin);
      setManualPinInput(targetPin);
      setMobileStatus('connecting');
      setMobileErrorMsg('');
      setShowQrRescan(false);

      try {
        mobileStreamRef.current?.getTracks().forEach((t) => t.stop());
        if (!mobileBridgeRef.current) mobileBridgeRef.current = new MobileCamBridge();
        const stream = await mobileBridgeRef.current.startMobileSender(
          targetPin,
          facing,
          (st) => {
            if (st === 'streaming') setMobileStatus('streaming');
          },
          (previewStream) => {
            mobileStreamRef.current = previewStream;
            if (mobileVideoRef.current) {
              mobileVideoRef.current.srcObject = previewStream;
              mobileVideoRef.current.play().catch(() => {});
            }
          }
        );
        mobileStreamRef.current = stream;
        if (mobileVideoRef.current) {
          mobileVideoRef.current.srcObject = stream;
          await mobileVideoRef.current.play().catch(() => {});
        }
        setMobileStatus('streaming');
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Could not connect to PC room. Check PIN or camera permission.';
        setMobileStatus('error');
        setMobileErrorMsg(msg);
        error(msg);
      }
    };

    return (
      <div
        data-allow-preview="true"
        className="min-h-screen bg-[#080808] text-white px-4 py-6 flex flex-col items-center justify-center gap-4"
      >
        <div className="text-center flex flex-col items-center gap-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/15 text-[11px] font-mono">
            <span
              className={`w-2 h-2 rounded-full ${
                mobileStatus === 'streaming'
                  ? 'bg-emerald-400 animate-pulse'
                  : mobileStatus === 'connecting'
                  ? 'bg-amber-400 animate-ping'
                  : mobileStatus === 'error'
                  ? 'bg-rose-500'
                  : 'bg-sky-400'
              }`}
            />
            <span className="uppercase font-bold tracking-wider">
              {mobileStatus === 'streaming'
                ? 'Live on PC'
                : mobileStatus === 'connecting'
                ? 'Connecting...'
                : mobileStatus === 'error'
                ? 'Connection Failed'
                : 'Ready to Stream'}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Room PIN: <span className="font-mono text-rose-400">{effectivePin}</span>
          </h1>
          <p className="text-xs text-text-muted max-w-xs">
            {mobileStatus === 'streaming'
              ? 'Your phone camera is streaming directly to EmityCam Studio on your PC.'
              : 'Direct encrypted P2P webcam — zero video ever touches a server.'}
          </p>
        </div>

        <div className="w-full max-w-xs aspect-[3/4] rounded-3xl overflow-hidden bg-black border border-white/15 shadow-2xl relative">
          <video
            ref={mobileVideoRef}
            muted
            playsInline
            autoPlay
            className="w-full h-full object-cover"
          />
          {mobileStatus === 'streaming' && (
            <button
              type="button"
              onClick={() => {
                const next = mobileFacing === 'user' ? 'environment' : 'user';
                setMobileFacing(next);
                startMobileStream(next);
              }}
              className="absolute bottom-3 right-3 px-3.5 py-2 rounded-xl bg-black/75 backdrop-blur-md text-white border border-white/20 font-bold text-xs flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Flip</span>
            </button>
          )}
        </div>

        {mobileErrorMsg && (
          <div className="w-full max-w-xs p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200 text-center">
            {mobileErrorMsg}
          </div>
        )}

        {/* Primary Action */}
        <div className="w-full max-w-xs flex flex-col gap-2.5">
          {mobileStatus !== 'streaming' ? (
            <button
              type="button"
              onClick={() => startMobileStream(mobileFacing)}
              disabled={mobileStatus === 'connecting'}
              className="w-full py-3.5 rounded-2xl bg-rose-500 hover:bg-rose-400 disabled:opacity-60 text-white font-extrabold text-sm shadow-lg transition-all"
            >
              {mobileStatus === 'connecting'
                ? 'Connecting Camera...'
                : mobileStatus === 'error'
                ? 'Retry Streaming'
                : 'Start Streaming to PC'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                mobileStreamRef.current?.getTracks().forEach((t) => t.stop());
                mobileBridgeRef.current?.cleanup();
                setMobileStatus('idle');
              }}
              className="w-full py-3 rounded-2xl bg-surface hover:bg-white/10 text-white border border-white/15 font-bold text-xs"
            >
              Disconnect Camera
            </button>
          )}

          {/* Try with another 6-digit PIN */}
          <div className="p-3 rounded-2xl bg-[#111214] border border-white/10 flex flex-col gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted font-semibold">
              Try with PIN Code
            </span>
            <div className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="6-digit PIN"
                value={manualPinInput}
                onChange={(e) => setManualPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="flex-1 px-3 py-2 rounded-xl bg-black border border-white/15 text-sm font-mono text-white tracking-widest text-center focus:outline-none focus:border-rose-400"
              />
              <button
                type="button"
                onClick={() => startMobileStream(mobileFacing, manualPinInput)}
                className="px-4 py-2 rounded-xl bg-white text-black font-extrabold text-xs"
              >
                Connect
              </button>
            </div>
          </div>

          {/* Quick Re-scan / Return helper */}
          <button
            type="button"
            onClick={() => setShowQrRescan((s) => !s)}
            className="w-full py-2.5 rounded-xl bg-surface hover:bg-white/10 text-text-secondary hover:text-white border border-white/10 text-xs font-bold transition-colors"
          >
            {showQrRescan ? 'Hide QR Instructions' : 'Scan QR Again'}
          </button>

          {showQrRescan && (
            <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-[11px] text-text-secondary text-center leading-relaxed">
              Refresh the QR code on your PC (&ldquo;Connect Mobile Cam&rdquo;), then scan it with your phone&apos;s Camera app — or type the new 6-digit PIN above and tap <strong className="text-white">Connect</strong>.
            </div>
          )}
        </div>
      </div>
    );
  }

  // ========================================================
  // PC FULL RECORDING STUDIO VIEW
  // ========================================================
  return (
    <>
      <SEOHead
        title="EmityCam Studio — Online Webcam Recorder with Virtual Background & Face Masks"
        description="Record high-quality webcam or wireless mobile-phone video with green-screen AI virtual backgrounds, face-tracking privacy masks, teleprompter, studio audio & audio-only MP3/WAV export."
        canonical="/tools/webcam-recorder"
      />

      <video ref={sourceVideoRef} muted playsInline className="hidden" />

      <div className="min-h-screen bg-[#080808] text-text-primary px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto flex flex-col gap-6">
        {/* Top Header */}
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
                <span>EmityCam Studio</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 font-bold uppercase inline-flex items-center gap-1">
                  <Crown className="w-3 h-3" />
                  <span>AI Recorder</span>
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-2xl">
                Record HD clips with <strong className="text-white">Virtual Background, Face-Tracking Privacy Masks, Wireless Mobile Camera</strong>, Teleprompter &amp; Video/Audio-Only export.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={openMobileCamBridge}
                className="px-3.5 py-2 rounded-xl bg-surface hover:bg-white/10 text-white border border-white/15 text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Smartphone className="w-3.5 h-3.5 text-rose-400" />
                <span>Connect Mobile Cam</span>
              </button>
              <span className="px-2.5 py-2 rounded-xl bg-surface border border-white/[0.06] text-[11px] text-text-muted flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Zero Uploads</span>
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: LIVE CAMERA STAGE + RECORDING BAR + EXPORT */}
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-4">
            {/* Top Format Bar */}
            <div className="p-2.5 rounded-2xl bg-[#111214] border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                {(['16:9', '9:16', '1:1'] as CamAspectRatio[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setAspectRatio(r)}
                    className={`px-2.5 py-1 rounded-lg font-mono font-bold border ${
                      aspectRatio === r ? 'bg-white text-black border-white' : 'bg-surface text-text-muted border-white/10'
                    }`}
                  >
                    {r}
                  </button>
                ))}
                <select
                  value={resolution}
                  onChange={(e) => setResolution(e.target.value as CamResolution)}
                  className="px-2 py-1 rounded-lg bg-surface border border-white/10 font-mono text-white"
                >
                  <option value="1080p">1080p</option>
                  <option value="720p">720p</option>
                </select>
                <select
                  value={fps}
                  onChange={(e) => setFps(Number(e.target.value) as CamFps)}
                  className="px-2 py-1 rounded-lg bg-surface border border-white/10 font-mono text-white"
                >
                  <option value={30}>30 FPS</option>
                  <option value={60}>60 FPS</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => setMirror((m) => !m)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 ${
                  mirror ? 'bg-rose-500/20 text-rose-300 border-rose-400/40' : 'bg-surface text-text-muted border-white/10'
                }`}
              >
                <FlipHorizontal className="w-3.5 h-3.5" />
                <span>Mirror</span>
              </button>
            </div>

            {/* Camera Stage */}
            <div className="relative w-full min-h-[360px] max-h-[580px] rounded-3xl bg-black border border-white/10 overflow-hidden flex items-center justify-center shadow-2xl">
              {!cameraActive ? (
                <div className="p-10 text-center flex flex-col items-center gap-4">
                  <div className="p-4 rounded-2xl bg-rose-500/15 text-rose-300 border border-rose-400/30">
                    <Video className="w-8 h-8" />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-white">Start Your Studio Camera</h2>
                    <p className="text-xs text-text-secondary max-w-md mt-1">
                      Use your PC webcam OR connect your mobile phone wirelessly over encrypted P2P.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={startLocalCamera}
                      className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-extrabold text-xs sm:text-sm shadow-lg"
                    >
                      Enable PC Webcam
                    </button>
                    <button
                      type="button"
                      onClick={openMobileCamBridge}
                      className="px-5 py-2.5 rounded-xl bg-surface hover:bg-white/10 text-white border border-white/15 font-bold text-xs sm:text-sm flex items-center gap-1.5"
                    >
                      <Smartphone className="w-4 h-4 text-rose-400" />
                      <span>Use Phone as Webcam</span>
                    </button>
                  </div>
                </div>
              ) : (
                <canvas
                  ref={outputCanvasRef}
                  className="max-w-full max-h-[560px] object-contain"
                />
              )}

              {/* Live Teleprompter Overlay */}
              {cameraActive && teleprompter.enabled && teleprompter.text.trim() && (
                <div
                  ref={teleprompterRef}
                  className="absolute top-3 left-1/2 -translate-x-1/2 w-4/5 max-h-28 overflow-y-auto px-4 py-2 rounded-xl bg-black/65 backdrop-blur-sm border border-white/15 text-center text-white font-semibold pointer-events-none"
                  style={{ fontSize: teleprompter.fontSize }}
                >
                  {teleprompter.text}
                </div>
              )}

              {/* Recording Status Badge */}
              {isRecording && (
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/80 border border-rose-500/50 text-xs font-mono font-bold text-rose-400 flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full bg-rose-500 ${isPaused ? '' : 'animate-ping'}`} />
                  <span>{isPaused ? 'PAUSED' : 'REC'} {Math.floor(recDuration / 60)}:{(recDuration % 60).toString().padStart(2, '0')}</span>
                </div>
              )}

              {/* Countdown Overlay */}
              {countdown !== null && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                  <span className="text-8xl font-black text-white animate-pulse">{countdown}</span>
                </div>
              )}
            </div>

            {/* Record Controls Bar */}
            {cameraActive && (
              <div className="p-3.5 rounded-2xl bg-[#111214] border border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {!isRecording ? (
                    <button
                      type="button"
                      onClick={triggerRecord}
                      disabled={countdown !== null}
                      className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all"
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-white" />
                      <span>Start Recording</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={togglePause}
                        className="px-4 py-2.5 rounded-xl bg-surface hover:bg-white/10 text-white border border-white/15 font-bold text-xs flex items-center gap-1.5"
                      >
                        {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                        <span>{isPaused ? 'Resume' : 'Pause'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={stopRecording}
                        className="px-5 py-2.5 rounded-xl bg-white text-black hover:bg-neutral-200 font-extrabold text-xs flex items-center gap-1.5"
                      >
                        <Square className="w-3.5 h-3.5 fill-black" />
                        <span>Stop &amp; Save</span>
                      </button>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={takeSnapshot}
                    className="px-3 py-2 rounded-xl bg-surface hover:bg-white/10 text-white border border-white/10 text-xs font-bold flex items-center gap-1.5"
                  >
                    <Camera className="w-3.5 h-3.5 text-rose-400" />
                    <span>Snap Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      streamRef.current?.getTracks().forEach((t) => t.stop());
                      setCameraActive(false);
                    }}
                    className="p-2 rounded-xl bg-surface text-text-muted hover:text-white border border-white/10"
                    title="Stop camera"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Recorded Clip Export Card (Video OR Audio-Only!) */}
            {recordedBlob && recordedUrl && (
              <div className="p-5 rounded-3xl bg-gradient-to-b from-[#141a14] to-[#0d0e11] border border-emerald-400/35 flex flex-col gap-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-white">
                    Recording Ready ({(recordedBlob.size / (1024 * 1024)).toFixed(2)} MB)
                  </h3>
                  <span className="text-[10px] font-mono text-emerald-300">Video + Audio-Only Export</span>
                </div>

                <video src={recordedUrl} controls className="w-full max-h-64 rounded-2xl bg-black border border-white/10" />

                {isExporting && (
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-xs text-white">
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                      <span>{exportStatus}</span>
                    </span>
                    <span className="font-mono">{exportPct}%</span>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => handleExport('webm')}
                    className="py-2.5 rounded-xl bg-white text-black font-extrabold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>WebM</span>
                  </button>
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => handleExport('mp4')}
                    className="py-2.5 rounded-xl bg-emerald-500 text-black font-extrabold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>MP4</span>
                  </button>
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => handleExport('mp3')}
                    className="py-2.5 rounded-xl bg-amber-400 text-black font-extrabold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Music className="w-3.5 h-3.5" />
                    <span>Audio MP3</span>
                  </button>
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => handleExport('wav')}
                    className="py-2.5 rounded-xl bg-surface hover:bg-white/10 text-white border border-white/15 font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    <span>Audio WAV</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: PRO STUDIO INSPECTOR */}
          <div className="lg:col-span-5 xl:col-span-4">
            <CamControlsPanel
              bgMode={bgMode}
              bgBlur={bgBlur}
              bgSolidColor={bgSolidColor}
              bgGradientId={bgGradientId}
              customBgUrl={customBgUrl}
              chromaKeyColor={chromaKeyColor}
              chromaTolerance={chromaTolerance}
              faceMask={faceMask}
              maskScale={maskScale}
              customEmoji={customEmoji}
              customMaskUrl={customMaskUrl}
              avatarExpression={avatarExpression}
              pngIdleUrl={pngIdleUrl}
              pngTalkUrl={pngTalkUrl}
              pngBlinkUrl={pngBlinkUrl}
              lighting={lighting}
              audio={audio}
              audioLevelPct={audioLevelPct}
              teleprompter={teleprompter}
              aiLoading={aiLoading}
              onBgModeChange={setBgMode}
              onBgBlurChange={setBgBlur}
              onBgSolidChange={setBgSolidColor}
              onBgGradientChange={setBgGradientId}
              onCustomBgChange={setCustomBgUrl}
              onChromaChange={(hex, tol) => {
                setChromaKeyColor(hex);
                setChromaTolerance(tol);
              }}
              onFaceMaskChange={setFaceMask}
              onMaskScaleChange={setMaskScale}
              onCustomEmojiChange={setCustomEmoji}
              onCustomMaskUrlChange={setCustomMaskUrl}
              onAvatarExpressionChange={setAvatarExpression}
              onPngSlotChange={(slot, url) => {
                if (slot === 'idle') setPngIdleUrl(url);
                else if (slot === 'talk') setPngTalkUrl(url);
                else setPngBlinkUrl(url);
              }}
              onLightingChange={(patch) => setLighting((p) => ({ ...p, ...patch }))}
              onAudioChange={(patch) => setAudio((p) => ({ ...p, ...patch }))}
              onTeleprompterChange={(patch) => setTeleprompter((p) => ({ ...p, ...patch }))}
            />
          </div>
        </div>
      </div>

      <MobileCamModal
        isOpen={isMobileModalOpen}
        pin={camPin}
        bridgeStatus={bridgeStatus}
        onRefreshPin={openMobileCamBridge}
        onClose={() => setIsMobileModalOpen(false)}
      />
    </>
  );
};

export const WebcamRecorderPage: React.FC = () => (
  <Suspense
    fallback={
      <div className="min-h-screen bg-[#080808] flex items-center justify-center text-xs text-text-muted">
        Loading EmityCam Studio...
      </div>
    }
  >
    <WebcamRecorderInner />
  </Suspense>
);
