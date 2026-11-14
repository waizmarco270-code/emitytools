export type VisualizerPreset =
  | 'radial-halo'
  | 'linear-bars'
  | 'neon-oscilloscope'
  | 'cosmic-particles'
  | 'vinyl-turntable'
  | 'matrix-dots';

export type AspectRatio = '16:9' | '9:16' | '1:1';

export type CoverMode = 'card' | 'circle' | 'vinyl' | 'backdrop';

export type ColorThemePreset =
  | 'monochrome'
  | 'violet'
  | 'cyberpunk'
  | 'sunset'
  | 'emerald'
  | 'custom';

export interface ThemeColors {
  primary: string;
  secondary: string;
  glow: string;
  background: string;
}

export interface TrackMeta {
  title: string;
  artist: string;
  album: string;
  fontFamily: 'sans' | 'mono' | 'serif';
  showProgressBar: boolean;
  showTimestamp: boolean;
  showWatermark: boolean;
  watermarkText: string;
}

export interface VisualizerConfig {
  preset: VisualizerPreset;
  aspectRatio: AspectRatio;
  coverMode: CoverMode;
  themePreset: ColorThemePreset;
  customPrimary: string;
  customSecondary: string;
  barCount: number;
  sensitivity: number;
  backgroundBlur: number;
  spinSpeed: number;
  pulseIntensity: number;
}

export interface AudioState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  audioName: string;
  coverUrl: string | null;
}
