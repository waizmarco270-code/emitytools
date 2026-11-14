import { ColorThemePreset, ThemeColors } from './types';

export const THEME_PRESETS: Record<ColorThemePreset, ThemeColors> = {
  monochrome: {
    primary: '#FFFFFF',
    secondary: '#A1A1AA',
    glow: 'rgba(255, 255, 255, 0.45)',
    background: '#080808',
  },
  violet: {
    primary: '#C084FC',
    secondary: '#818CF8',
    glow: 'rgba(192, 132, 252, 0.55)',
    background: '#090514',
  },
  cyberpunk: {
    primary: '#22D3EE',
    secondary: '#F472B6',
    glow: 'rgba(34, 211, 238, 0.55)',
    background: '#040B14',
  },
  sunset: {
    primary: '#FBBF24',
    secondary: '#F87171',
    glow: 'rgba(251, 191, 36, 0.55)',
    background: '#120805',
  },
  emerald: {
    primary: '#34D399',
    secondary: '#2DD4BF',
    glow: 'rgba(52, 211, 153, 0.55)',
    background: '#04130D',
  },
  custom: {
    primary: '#8B5CF6',
    secondary: '#06B6D4',
    glow: 'rgba(139, 92, 246, 0.55)',
    background: '#080808',
  },
};

export const PRESET_OPTIONS = [
  { id: 'radial-halo', label: 'Radial Halo', desc: 'Pulsing circular frequency ring' },
  { id: 'linear-bars', label: 'Linear Spectrum', desc: 'Classic audio equalizer bars' },
  { id: 'neon-oscilloscope', label: 'Neon Waves', desc: 'Glowing sine audio waveform' },
  { id: 'cosmic-particles', label: 'Cosmic Field', desc: 'Bass-reactive starry particles' },
  { id: 'vinyl-turntable', label: 'Vinyl Turntable', desc: 'Spinning 33 RPM grooved record' },
  { id: 'matrix-dots', label: 'Matrix Dots', desc: 'Modern LED frequency matrix' },
] as const;

export const ASPECT_RATIOS = [
  { id: '16:9', label: '16:9 Landscape', desc: 'YouTube, Desktop (1920×1080)', width: 1920, height: 1080 },
  { id: '9:16', label: '9:16 Vertical', desc: 'Reels, Shorts, TikTok (1080×1920)', width: 1080, height: 1920 },
  { id: '1:1', label: '1:1 Square', desc: 'Instagram, Spotify (1080×1080)', width: 1080, height: 1080 },
] as const;
