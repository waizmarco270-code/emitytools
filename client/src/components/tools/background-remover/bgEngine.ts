import { ChromaSettings } from './types';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/**
 * Run on-device AI background removal via @imgly/background-removal (ONNX/WASM).
 * Dynamically imported so Next.js SSR stays clean and fast.
 */
export async function removeBackgroundWithAI(
  imageFileOrBlob: File | Blob,
  onProgress?: (label: string, pct: number) => void
): Promise<Blob> {
  onProgress?.('Initializing on-device AI model...', 5);

  const imgly = await import('@imgly/background-removal');
  const removeBackground = imgly.removeBackground;

  const resultBlob = await removeBackground(imageFileOrBlob, {
    model: 'isnet_fp16',
    output: {
      format: 'image/png',
      quality: 0.95,
    },
    progress: (key: string, current: number, total: number) => {
      if (!total) return;
      const pct = Math.max(5, Math.min(99, Math.round((current / total) * 100)));
      if (key.includes('fetch')) {
        onProgress?.('Caching AI model locally (first time only)...', pct);
      } else {
        onProgress?.('Segmenting subject & refining hair edges...', pct);
      }
    },
  });

  onProgress?.('Done!', 100);
  return resultBlob;
}

/**
 * Ultra-fast (5ms) client-side Chroma / Solid Color-Key Background Remover.
 * Perfect for green screens, white product studios, and solid backdrops.
 */
export async function removeBackgroundChromaKey(
  img: HTMLImageElement,
  chroma: ChromaSettings
): Promise<Blob> {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const [kr, kg, kb] = hexToRgb(chroma.keyColor);

  const tol = chroma.tolerance * 1.8;
  const soft = Math.max(1, chroma.softness * 1.8);

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const dist = Math.hypot(r - kr, g - kg, b - kb);
    if (dist <= tol) {
      data[i + 3] = 0;
    } else if (dist < tol + soft) {
      const alpha = (dist - tol) / soft;
      data[i + 3] = Math.round(data[i + 3] * alpha);
    }
  }

  ctx.putImageData(imgData, 0, 0);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to encode chroma-keyed PNG'));
    }, 'image/png');
  });
}

/**
 * Generate a crisp high-contrast sample subject on a solid studio backdrop
 * so users can test AI removal, Chroma Key, Outline, and Blur in 1 click.
 */
export function generateSampleSubjectDataUrl(): string {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 900;
  const ctx = canvas.getContext('2d')!;

  // Vivid emerald green screen backdrop (works great for BOTH AI & Chroma Key!)
  ctx.fillStyle = '#00b140';
  ctx.fillRect(0, 0, 900, 900);

  // Subtle floor shadow
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(450, 775, 220, 32, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stylized Creator Bust / Avatar
  // Shoulders / Hoodie
  const hoodie = ctx.createLinearGradient(250, 480, 650, 820);
  hoodie.addColorStop(0, '#1e293b');
  hoodie.addColorStop(1, '#09090b');
  ctx.fillStyle = hoodie;
  ctx.beginPath();
  ctx.roundRect(230, 500, 440, 290, [140, 140, 40, 40]);
  ctx.fill();

  // Accent stripe on hoodie
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(420, 505, 60, 220);

  // Neck
  ctx.fillStyle = '#d4a373';
  ctx.fillRect(402, 430, 96, 95);

  // Head
  ctx.fillStyle = '#e6b88a';
  ctx.beginPath();
  ctx.arc(450, 325, 130, 0, Math.PI * 2);
  ctx.fill();

  // Hair / Cap
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(450, 290, 136, Math.PI * 0.92, Math.PI * 2.08);
  ctx.fill();
  // Cap brim
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(350, 240, 220, 32, 16);
  ctx.fill();

  // Cool glowing sunglasses
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.roundRect(365, 305, 72, 46, 12);
  ctx.roundRect(463, 305, 72, 46, 12);
  ctx.fill();
  ctx.fillRect(435, 320, 30, 8);
  // Lens reflections
  ctx.fillStyle = 'rgba(56,189,248,0.55)';
  ctx.fillRect(378, 315, 18, 22);
  ctx.fillRect(476, 315, 18, 22);

  // Confident smile
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(450, 378, 34, 0.2, Math.PI - 0.2);
  ctx.stroke();

  // Headphones
  ctx.strokeStyle = '#a855f7';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(450, 315, 148, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.roundRect(284, 295, 42, 95, 18);
  ctx.roundRect(574, 295, 42, 95, 18);
  ctx.fill();
  ctx.fillStyle = '#a855f7';
  ctx.fillRect(298, 318, 12, 48);
  ctx.fillRect(590, 318, 12, 48);

  return canvas.toDataURL('image/png');
}
