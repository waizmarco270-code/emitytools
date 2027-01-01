import { FaceMaskTemplate } from './types';
import { FaceRigState } from './liveAvatars';

export interface DetectedFaceBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

type VisionModule = typeof import('@mediapipe/tasks-vision');

let visionMod: VisionModule | null = null;
let segmenter: import('@mediapipe/tasks-vision').ImageSegmenter | null = null;
let faceDetector: import('@mediapipe/tasks-vision').FaceDetector | null = null;
let faceLandmarker: import('@mediapipe/tasks-vision').FaceLandmarker | null = null;
let segLoading: Promise<import('@mediapipe/tasks-vision').ImageSegmenter | null> | null = null;
let faceLoading: Promise<import('@mediapipe/tasks-vision').FaceDetector | null> | null = null;
let landmarkerLoading: Promise<import('@mediapipe/tasks-vision').FaceLandmarker | null> | null = null;

async function getVisionFileset() {
  if (!visionMod) {
    visionMod = await import('@mediapipe/tasks-vision');
  }
  return visionMod.FilesetResolver.forVisionTasks(
    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
  );
}

/**
 * Lazy-load on-device MediaPipe Selfie Image Segmenter for green-screen-free virtual backgrounds
 */
export async function loadSelfieSegmenter() {
  if (segmenter) return segmenter;
  if (segLoading) return segLoading;

  segLoading = (async () => {
    try {
      const fileset = await getVisionFileset();
      const mod = visionMod!;
      segmenter = await mod.ImageSegmenter.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        outputCategoryMask: true,
        outputConfidenceMasks: false,
      });
      return segmenter;
    } catch {
      try {
        const fileset = await getVisionFileset();
        const mod = visionMod!;
        segmenter = await mod.ImageSegmenter.createFromOptions(fileset, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite',
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          outputCategoryMask: true,
          outputConfidenceMasks: false,
        });
        return segmenter;
      } catch {
        return null;
      }
    } finally {
      segLoading = null;
    }
  })();

  return segLoading;
}

/**
 * Lazy-load on-device MediaPipe Face Detector for smooth tracking privacy masks
 */
export async function loadFaceDetector() {
  if (faceDetector) return faceDetector;
  if (faceLoading) return faceLoading;

  faceLoading = (async () => {
    try {
      const fileset = await getVisionFileset();
      const mod = visionMod!;
      faceDetector = await mod.FaceDetector.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/latest/blaze_face_short_range.tflite',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        minDetectionConfidence: 0.45,
      });
      return faceDetector;
    } catch {
      try {
        const fileset = await getVisionFileset();
        const mod = visionMod!;
        faceDetector = await mod.FaceDetector.createFromOptions(fileset, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/latest/blaze_face_short_range.tflite',
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          minDetectionConfidence: 0.45,
        });
        return faceDetector;
      } catch {
        return null;
      }
    } finally {
      faceLoading = null;
    }
  })();

  return faceLoading;
}

/**
 * Lazy-load on-device MediaPipe Face Landmarker (478 landmarks + 52 ARKit blendshapes)
 * Powers real-time lip-sync, eye blinking, eyebrow emotions, and 3D head tilt for 2.5D/PNGTuber avatars.
 */
export async function loadFaceLandmarker() {
  if (faceLandmarker) return faceLandmarker;
  if (landmarkerLoading) return landmarkerLoading;

  landmarkerLoading = (async () => {
    const modelUrl =
      'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
    try {
      const fileset = await getVisionFileset();
      const mod = visionMod!;
      faceLandmarker = await mod.FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: modelUrl, delegate: 'GPU' },
        runningMode: 'VIDEO',
        outputFaceBlendshapes: true,
        numFaces: 1,
      });
      return faceLandmarker;
    } catch {
      try {
        const fileset = await getVisionFileset();
        const mod = visionMod!;
        faceLandmarker = await mod.FaceLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: modelUrl, delegate: 'CPU' },
          runningMode: 'VIDEO',
          outputFaceBlendshapes: true,
          numFaces: 1,
        });
        return faceLandmarker;
      } catch {
        return null;
      }
    } finally {
      landmarkerLoading = null;
    }
  })();

  return landmarkerLoading;
}

/**
 * Convert MediaPipe FaceLandmarker result + live mic amplitude into a smooth rig state
 */
export function extractFaceRig(
  landmarks: { x: number; y: number }[],
  blendshapes: { categoryName: string; score: number }[] | undefined,
  canvasW: number,
  canvasH: number,
  micLevel: number,
  timeSec: number
): FaceRigState {
  let minX = 1;
  let maxX = 0;
  let minY = 1;
  let maxY = 0;
  for (let i = 0; i < landmarks.length; i++) {
    const lm = landmarks[i];
    if (lm.x < minX) minX = lm.x;
    if (lm.x > maxX) maxX = lm.x;
    if (lm.y < minY) minY = lm.y;
    if (lm.y > maxY) maxY = lm.y;
  }

  const w = (maxX - minX) * canvasW;
  const h = (maxY - minY) * canvasH;
  const cx = ((minX + maxX) / 2) * canvasW;
  const cy = ((minY + maxY) / 2) * canvasH;

  // Head tilt (roll) from outer eye corners (#33 left, #263 right)
  const lEye = landmarks[33];
  const rEye = landmarks[263];
  const roll =
    lEye && rEye ? Math.atan2((rEye.y - lEye.y) * canvasH, (rEye.x - lEye.x) * canvasW) : 0;

  const bs = (name: string) => {
    if (!blendshapes) return 0;
    const found = blendshapes.find((b) => b.categoryName === name);
    return found ? found.score : 0;
  };

  const jawOpen = bs('jawOpen');
  const mouthOpen = Math.min(1, Math.max(jawOpen * 1.25, micLevel * 0.92));

  return {
    cx,
    cy,
    w,
    h,
    roll,
    mouthOpen,
    blinkLeft: bs('eyeBlinkLeft'),
    blinkRight: bs('eyeBlinkRight'),
    smile: (bs('mouthSmileLeft') + bs('mouthSmileRight')) / 2,
    browUp: bs('browInnerUp'),
    browDown: (bs('browDownLeft') + bs('browDownRight')) / 2,
    mouthPucker: bs('mouthPucker'),
    time: timeSec,
  };
}

// Cache emoji glyphs rendered onto small offscreen canvases so large-scale
// color emoji never disappear on Windows/Chrome DirectWrite at >200px font sizes
const emojiCanvasCache = new Map<string, HTMLCanvasElement>();

function getEmojiCanvas(glyph: string): HTMLCanvasElement {
  const cached = emojiCanvasCache.get(glyph);
  if (cached) return cached;

  const size = 180;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const eCtx = c.getContext('2d')!;
  eCtx.clearRect(0, 0, size, size);
  eCtx.font = `128px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
  eCtx.textAlign = 'center';
  eCtx.textBaseline = 'middle';
  eCtx.fillText(glyph, size / 2, size / 2 + 6);

  if (emojiCanvasCache.size > 40) {
    const firstKey = emojiCanvasCache.keys().next().value;
    if (firstKey) emojiCanvasCache.delete(firstKey);
  }
  emojiCanvasCache.set(glyph, c);
  return c;
}

/**
 * Render any selected privacy face mask cleanly over a detected face bounding box
 */
export function drawFaceMask(
  ctx: CanvasRenderingContext2D,
  sourceCanvasOrVideo: CanvasImageSource,
  box: DetectedFaceBox,
  template: FaceMaskTemplate,
  scale = 1.15,
  customEmoji?: string,
  customMaskImg?: HTMLImageElement | null
) {
  if (template === 'none') return;

  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const mw = box.w * scale;
  const mh = box.h * scale * 1.12;
  const mx = cx - mw / 2;
  const my = cy - mh / 2;

  ctx.save();

  if (template === 'blur-face') {
    ctx.beginPath();
    ctx.ellipse(cx, cy, mw / 2, mh / 2, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.filter = 'blur(22px)';
    ctx.drawImage(sourceCanvasOrVideo, 0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.filter = 'none';
  } else if (template === 'pixelate') {
    const pixelBlock = Math.max(8, Math.round(mw / 10));
    const temp = document.createElement('canvas');
    const tw = Math.max(2, Math.round(mw / pixelBlock));
    const th = Math.max(2, Math.round(mh / pixelBlock));
    temp.width = tw;
    temp.height = th;
    const tCtx = temp.getContext('2d')!;
    tCtx.imageSmoothingEnabled = false;
    tCtx.drawImage(sourceCanvasOrVideo, mx, my, mw, mh, 0, 0, tw, th);

    ctx.beginPath();
    ctx.ellipse(cx, cy, mw / 2, mh / 2, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(temp, mx, my, mw, mh);
    ctx.imageSmoothingEnabled = true;
  } else if (template === 'censor-bar') {
    const barH = mh * 0.24;
    const barY = cy - barH * 0.85;
    ctx.fillStyle = '#050505';
    ctx.fillRect(mx, barY, mw, barH);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = `900 ${Math.round(barH * 0.45)}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('REDACTED', cx, barY + barH / 2);
  } else if (template === 'cyber-visor') {
    // Sleek futuristic neon visor over eyes + dark lower shield
    const grad = ctx.createLinearGradient(mx, cy - mh * 0.2, mx + mw, cy + mh * 0.2);
    grad.addColorStop(0, '#06b6d4');
    grad.addColorStop(0.5, '#8b5cf6');
    grad.addColorStop(1, '#ec4899');
    ctx.fillStyle = 'rgba(9, 9, 14, 0.92)';
    ctx.beginPath();
    ctx.roundRect(mx, my + mh * 0.08, mw, mh * 0.84, mw * 0.28);
    ctx.fill();
    ctx.strokeStyle = grad;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Glowing eye visor strip
    ctx.fillStyle = grad;
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.roundRect(mx + mw * 0.1, cy - mh * 0.18, mw * 0.8, mh * 0.18, 12);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Lower jaw vent lines
    ctx.strokeStyle = 'rgba(34,211,238,0.6)';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - mw * 0.2, cy + mh * 0.18 + i * 10);
      ctx.lineTo(cx + mw * 0.2, cy + mh * 0.18 + i * 10);
      ctx.stroke();
    }
  } else if (template === 'anonymous') {
    // Stylized matte ivory anonymous mask
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.ellipse(cx, cy, mw * 0.44, mh * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(cx - mw * 0.16, cy - mh * 0.1, mw * 0.09, mh * 0.055, -0.12, 0, Math.PI * 2);
    ctx.ellipse(cx + mw * 0.16, cy - mh * 0.1, mw * 0.09, mh * 0.055, 0.12, 0, Math.PI * 2);
    ctx.fill();

    // Iconic mustache & smile curve
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - mw * 0.22, cy + mh * 0.12);
    ctx.quadraticCurveTo(cx, cy + mh * 0.02, cx + mw * 0.22, cy + mh * 0.12);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - mw * 0.16, cy + mh * 0.22);
    ctx.quadraticCurveTo(cx, cy + mh * 0.3, cx + mw * 0.16, cy + mh * 0.22);
    ctx.stroke();
  } else if (template === 'skull' || template === 'emoji' || template === 'custom-emoji') {
    const glyph =
      template === 'skull'
        ? '💀'
        : template === 'emoji'
        ? '😎'
        : (customEmoji || '😎').trim() || '😎';
    const eCanvas = getEmojiCanvas(glyph);
    const drawSize = Math.max(mw, mh) * 1.12;
    ctx.drawImage(eCanvas, cx - drawSize / 2, cy - drawSize / 2, drawSize, drawSize);
  } else if (template === 'custom-image' && customMaskImg && customMaskImg.complete && customMaskImg.naturalWidth > 0) {
    const imgAspect = customMaskImg.naturalWidth / customMaskImg.naturalHeight;
    let drawW = mw * 1.18;
    let drawH = drawW / imgAspect;
    if (drawH < mh * 1.05) {
      drawH = mh * 1.05;
      drawW = drawH * imgAspect;
    }
    ctx.drawImage(customMaskImg, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
  }

  ctx.restore();
}

/**
 * Physical Green-Screen / Chroma Key helper (fast pixel-level alpha cutout)
 */
export function applyChromaKeyToFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  keyHex: string,
  tolerance: number
) {
  const clean = keyHex.replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  const kr = (num >> 16) & 255;
  const kg = (num >> 8) & 255;
  const kb = num & 255;
  const tol = tolerance * 2.1;

  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const dist = Math.hypot(d[i] - kr, d[i + 1] - kg, d[i + 2] - kb);
    if (dist < tol) {
      d[i + 3] = 0;
    } else if (dist < tol + 28) {
      d[i + 3] = Math.round(d[i + 3] * ((dist - tol) / 28));
    }
  }
  ctx.putImageData(img, 0, 0);
}
