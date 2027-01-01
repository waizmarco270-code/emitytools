export type MediaKind = 'image' | 'gif' | 'video';

export type CropShape = 'rectangle' | 'rounded' | 'circle' | 'ellipse' | 'squircle';

export type GridOverlay = 'thirds' | 'golden' | 'crosshair' | 'none';

export type ImageExportFormat = 'png' | 'jpeg' | 'webp';
export type AnimatedExportFormat = 'mp4' | 'gif' | 'webm';

export interface CropRectPct {
  /** 0 - 100 percentage of rendered media width */
  x: number;
  /** 0 - 100 percentage of rendered media height */
  y: number;
  /** 1 - 100 percentage of rendered media width */
  width: number;
  /** 1 - 100 percentage of rendered media height */
  height: number;
}

export interface AspectPreset {
  id: string;
  label: string;
  ratio: number | null; // width / height, null = Free
  category: string;
}

export interface TransformSettings {
  rotation: number; // -180 to 180 degrees
  flipH: boolean;
  flipV: boolean;
  zoom: number; // 100 to 250 (%)
}

export interface ExportSettings {
  imageFormat: ImageExportFormat;
  animatedFormat: AnimatedExportFormat;
  quality: number; // 10 to 100
  scale: number; // 0.5 to 2
  backgroundColor: string; // hex or 'transparent'
  gifFps: number; // 8 to 20
  trimStart: number;
  trimEnd: number;
}

export interface CropHistorySnapshot {
  crop: CropRectPct;
  transform: TransformSettings;
  shape: CropShape;
  cornerRadius: number;
}

export const ASPECT_PRESETS: AspectPreset[] = [
  { id: 'free', label: 'Free', ratio: null, category: 'Any' },
  { id: '1:1', label: '1:1', ratio: 1, category: 'Square / Avatar' },
  { id: '4:5', label: '4:5', ratio: 4 / 5, category: 'IG Portrait' },
  { id: '9:16', label: '9:16', ratio: 9 / 16, category: 'Reels / Shorts' },
  { id: '16:9', label: '16:9', ratio: 16 / 9, category: 'YouTube' },
  { id: '4:3', label: '4:3', ratio: 4 / 3, category: 'Classic' },
  { id: '3:2', label: '3:2', ratio: 3 / 2, category: 'DSLR Photo' },
  { id: '2:3', label: '2:3', ratio: 2 / 3, category: 'Poster' },
  { id: '21:9', label: '21:9', ratio: 21 / 9, category: 'Cinema' },
  { id: '3:1', label: '3:1', ratio: 3 / 1, category: 'X / Banner' },
];
