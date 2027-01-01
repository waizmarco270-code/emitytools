export type SourceType = 'youtube' | 'file' | 'screen' | 'demo';

export interface VideoSourceInfo {
  type: SourceType;
  title: string;
  url?: string;
  youtubeId?: string;
  file?: File;
  duration: number; // in seconds
  width: number;
  height: number;
}

export interface GeneratedClip {
  id: string;
  title: string;
  startTime: number;
  endTime: number;
  duration: number;
  score: number; // Hype Score 0-100
  tag: string; // e.g. "Hype Screaming", "Action Peak", "Epic Climax", "Funny Fail"
  suggestedCaption: string;
  selected: boolean;
  waveform?: number[];
}

export type FacecamLayout =
  | 'split-classic' // Streamer top 35%, gameplay bottom 65%
  | 'pip-floating'  // Full gameplay background with floating facecam box
  | 'cinematic-crop' // Center action 9:16 dynamic crop
  | 'ambient-blur';  // 16:9 centered with blurred background fill

export interface BoundingBox {
  x: number;      // 0 - 100 percentage
  y: number;      // 0 - 100 percentage
  width: number;  // percentage
  height: number; // percentage
}

export interface FacecamConfig extends BoundingBox {
  shape: 'rounded' | 'circle' | 'square';
  borderGlow: 'cyan' | 'pink' | 'emerald' | 'amber' | 'violet' | 'none';
  borderWidth: number;
  pipPosition: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
}

export interface GameplayConfig extends BoundingBox {}

export type CaptionPreset = 'hormozi' | 'mrbeast' | 'cyberpunk' | 'neon' | 'none';

export type ColorGradePreset = 'none' | 'gta-vice' | 'cyberpunk' | 'vibrant' | 'dramatic';

export interface ViralOverlayConfig {
  streamerTag: string; // e.g. "@WaizStreamer"
  gameTitle: string;   // e.g. "GTA VI — Vice City"
  showLiveBadge: boolean;
  showProgressBar: boolean;
  captionPreset: CaptionPreset;
  captionText: string;
  colorGrade: ColorGradePreset;
}

export interface ExportSettings {
  resolution: '1080x1920' | '720x1280';
  fps: 30 | 60;
  quality: 'high' | 'ultra';
}

export const formatTimestamp = (secs: number): string => {
  const total = Math.max(0, Math.floor(secs));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;

  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};


