import { ColorThemePreset, ThemeColors, VisualizerPreset, BackgroundStyle, CoverMode } from './types';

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

export const PRESET_OPTIONS: { id: VisualizerPreset; label: string; desc: string }[] = [
  { id: 'radial-halo', label: 'Radial Halo', desc: 'Pulsing circular frequency ring' },
  { id: 'linear-bars', label: 'Linear Spectrum', desc: 'Classic audio equalizer bars' },
  { id: 'neon-oscilloscope', label: 'Neon Waves', desc: 'Glowing sine audio waveform' },
  { id: 'cosmic-particles', label: 'Cosmic Field', desc: 'Bass-reactive starry particles' },
  { id: 'vinyl-turntable', label: 'Vinyl Turntable', desc: 'Spinning 33 RPM grooved record' },
  { id: 'matrix-dots', label: 'Matrix Dots', desc: 'Modern LED frequency matrix' },
  { id: 'infinity-mirror', label: 'Infinity Mirror', desc: 'Symmetrical double-mirrored wave' },
  { id: 'cyber-tunnel', label: 'Cyber Tunnel', desc: '3D perspective wireframe soundwave' },
  { id: 'audio-aura', label: 'Audio Aura', desc: 'Kaleidoscopic frequency mandala' },
  { id: 'fluid-blob', label: 'Liquid Blob', desc: 'Organic morphing reactive fluid orb' },
];

export const BACKGROUND_STYLES: { id: BackgroundStyle; label: string; desc: string }[] = [
  { id: 'stardust', label: 'Stardust Nebula', desc: 'Floating cosmic particles & stellar dust' },
  { id: 'cyber-grid', label: 'Cyber Synth Grid', desc: '3D perspective moving horizon grid' },
  { id: 'aurora-smoke', label: 'Fluid Aurora', desc: 'Waving atmospheric color curtains' },
  { id: 'bokeh-lights', label: 'Bokeh Orbs', desc: 'Dreamy floating blurred lens light blooms' },
  { id: 'digital-rain', label: 'Digital Matrix Rain', desc: 'Subtle glowing cyber particle streams' },
  { id: 'pure-void', label: 'Minimal Void', desc: 'Deep obsidian luxury gradient' },
];

export const COVER_MODES: { id: CoverMode; label: string; desc: string }[] = [
  { id: 'card', label: 'Glass Card', desc: 'Beveled modern luxury card' },
  { id: 'circle', label: 'Circular Disc', desc: 'Circular spinning artwork' },
  { id: 'vinyl', label: 'Vinyl Turntable', desc: 'Rotating 33 RPM record' },
  { id: 'cassette', label: 'Retro Cassette', desc: 'Vintage tape with spinning reels' },
  { id: 'cd-jewel', label: 'Holo CD Disc', desc: 'Iridescent reflective CD disc' },
  { id: 'backdrop', label: 'Backdrop Only', desc: 'Full-bleed blurred background' },
  { id: 'minimal-none', label: 'Pure Typography', desc: 'No cover, clean visualizer focus' },
];

export const ASPECT_RATIOS = [
  { id: '16:9', label: '16:9 Landscape', desc: 'YouTube, Desktop (1920×1080)', width: 1920, height: 1080 },
  { id: '9:16', label: '9:16 Vertical', desc: 'Reels, Shorts, TikTok (1080×1920)', width: 1080, height: 1920 },
  { id: '1:1', label: '1:1 Square', desc: 'Instagram, Spotify (1080×1080)', width: 1080, height: 1080 },
] as const;
