export type BgRemovalMode = 'ai' | 'chroma';

export type BgBackdropMode = 'transparent' | 'solid' | 'gradient' | 'blur' | 'image';

export type BrushTool = 'none' | 'erase' | 'restore';

export type BgExportFormat = 'png' | 'webp' | 'jpeg';

export interface GradientPreset {
  id: string;
  name: string;
  stops: [string, string];
  angleDeg: number;
}

export interface BgSubjectFx {
  outlineEnabled: boolean;
  outlineColor: string;
  outlineWidth: number; // 2 - 24 px
  shadowEnabled: boolean;
  shadowBlur: number; // 0 - 45 px
  shadowOpacity: number; // 0 - 100
  shadowOffsetY: number; // 0 - 30 px
  blurAmount: number; // 4 - 36 px (for DSLR blur backdrop)
}

export interface ChromaSettings {
  keyColor: string; // hex e.g. #00ff00
  tolerance: number; // 10 - 140
  softness: number; // 0 - 50
}

export interface BgBackdropSettings {
  mode: BgBackdropMode;
  solidColor: string;
  gradientId: string;
  customBgDataUrl?: string;
}

export interface BgExportSettings {
  format: BgExportFormat;
  quality: number; // 20 - 100
  scale: number; // 0.5 - 2
}

export const GRADIENT_PRESETS: GradientPreset[] = [
  { id: 'studio-dark', name: 'Studio Dark', stops: ['#0f172a', '#020617'], angleDeg: 135 },
  { id: 'sunset', name: 'Sunset', stops: ['#f97316', '#ec4899'], angleDeg: 135 },
  { id: 'cyber', name: 'Cyber Neon', stops: ['#06b6d4', '#8b5cf6'], angleDeg: 135 },
  { id: 'emerald', name: 'Emerald', stops: ['#10b981', '#0f766e'], angleDeg: 135 },
  { id: 'royal', name: 'Royal Gold', stops: ['#f59e0b', '#7c2d12'], angleDeg: 135 },
  { id: 'ice', name: 'Clean Ice', stops: ['#f8fafc', '#cbd5e1'], angleDeg: 180 },
];
