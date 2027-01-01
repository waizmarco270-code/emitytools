import { VisualizerConfig, AspectRatio, VisualizerPreset, CoverMode, BackgroundStyle, ColorThemePreset } from './types';

export interface StudioTemplate {
  id: string;
  name: string;
  category: 'Social' | 'Genre' | 'Retro' | 'Minimal' | 'Custom';
  description: string;
  badge: string;
  iconName: string;
  config: Partial<VisualizerConfig>;
}

export const PRO_TEMPLATES: StudioTemplate[] = [
  {
    id: 'cyberpunk-drop',
    name: 'Cyberpunk Drop',
    category: 'Genre',
    description: '3D wireframe tunnel on moving cyber grid for high-energy drops.',
    badge: 'Trending',
    iconName: 'Box',
    config: {
      preset: 'cyber-tunnel',
      aspectRatio: '9:16',
      coverMode: 'card',
      backgroundStyle: 'cyber-grid',
      themePreset: 'cyberpunk',
      bassShake: true,
      lensFlares: true,
      crtScanlines: false,
      sensitivity: 1.4,
      pulseIntensity: 1.4,
      barCount: 64,
    },
  },
  {
    id: 'lofi-chill',
    name: 'Lo-Fi Vinyl Chill',
    category: 'Genre',
    description: 'Rotating 33 RPM black vinyl record with warm golden ambient dust.',
    badge: 'Popular',
    iconName: 'Disc',
    config: {
      preset: 'vinyl-turntable',
      aspectRatio: '16:9',
      coverMode: 'vinyl',
      backgroundStyle: 'stardust',
      themePreset: 'sunset',
      spinSpeed: 0.9,
      bassShake: false,
      lensFlares: false,
      crtScanlines: false,
      sensitivity: 1.1,
      pulseIntensity: 0.8,
    },
  },
  {
    id: 'cassette-80s',
    name: '80s Retro Cassette',
    category: 'Retro',
    description: 'Spinning dual tape reels with waving aurora lights and CRT scanlines.',
    badge: 'Retro',
    iconName: 'Tv',
    config: {
      preset: 'neon-oscilloscope',
      aspectRatio: '16:9',
      coverMode: 'cassette',
      backgroundStyle: 'aurora-smoke',
      themePreset: 'emerald',
      crtScanlines: true,
      bassShake: false,
      lensFlares: true,
      sensitivity: 1.2,
      spinSpeed: 1.2,
    },
  },
  {
    id: 'spotify-loop',
    name: 'Spotify Canvas Loop',
    category: 'Social',
    description: 'Fluid organic liquid blob with soft bokeh light bubbles.',
    badge: '9:16',
    iconName: 'Zap',
    config: {
      preset: 'fluid-blob',
      aspectRatio: '9:16',
      coverMode: 'circle',
      backgroundStyle: 'bokeh-lights',
      themePreset: 'violet',
      bassShake: false,
      lensFlares: true,
      crtScanlines: false,
      sensitivity: 1.3,
      pulseIntensity: 1.2,
    },
  },
  {
    id: 'cosmic-trap',
    name: 'Cosmic Trap Drop',
    category: 'Genre',
    description: 'Bursting radial halo with heavy bass camera punch and flares.',
    badge: 'High Energy',
    iconName: 'CircleDot',
    config: {
      preset: 'radial-halo',
      aspectRatio: '9:16',
      coverMode: 'card',
      backgroundStyle: 'stardust',
      themePreset: 'violet',
      bassShake: true,
      lensFlares: true,
      crtScanlines: false,
      sensitivity: 1.4,
      pulseIntensity: 1.6,
      barCount: 80,
    },
  },
  {
    id: 'podcast-voice',
    name: 'Podcast & Vocals',
    category: 'Minimal',
    description: 'Clean linear spectrum bars with pure luxury obsidian background.',
    badge: 'Clean',
    iconName: 'BarChart2',
    config: {
      preset: 'linear-bars',
      aspectRatio: '1:1',
      coverMode: 'card',
      backgroundStyle: 'pure-void',
      themePreset: 'monochrome',
      bassShake: false,
      lensFlares: false,
      crtScanlines: false,
      sensitivity: 1.1,
      pulseIntensity: 0.7,
      barCount: 48,
    },
  },
  {
    id: 'y2k-holo-cd',
    name: 'Y2K Holographic CD',
    category: 'Retro',
    description: 'Iridescent rainbow CD disc spinning with glowing bokeh reflections.',
    badge: 'Y2K',
    iconName: 'Disc',
    config: {
      preset: 'audio-aura',
      aspectRatio: '1:1',
      coverMode: 'cd-jewel',
      backgroundStyle: 'bokeh-lights',
      themePreset: 'cyberpunk',
      spinSpeed: 1.1,
      bassShake: false,
      lensFlares: true,
      crtScanlines: false,
      sensitivity: 1.2,
    },
  },
  {
    id: 'infinity-laser',
    name: 'Infinity Laser Rave',
    category: 'Genre',
    description: 'Dual-mirrored infinity waves with falling digital matrix rain.',
    badge: 'Club Rave',
    iconName: 'Repeat',
    config: {
      preset: 'infinity-mirror',
      aspectRatio: '16:9',
      coverMode: 'backdrop',
      backgroundStyle: 'digital-rain',
      themePreset: 'cyberpunk',
      bassShake: true,
      lensFlares: true,
      crtScanlines: false,
      sensitivity: 1.3,
      pulseIntensity: 1.3,
      barCount: 64,
    },
  },
];

const STORAGE_KEY = 'emitywave_custom_templates';

export function getCustomTemplates(): StudioTemplate[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function saveCustomTemplate(name: string, config: VisualizerConfig): StudioTemplate {
  const current = getCustomTemplates();
  const newTemplate: StudioTemplate = {
    id: 'custom-' + Date.now(),
    name: name.trim() || 'Custom Preset',
    category: 'Custom',
    description: `${config.preset} • ${config.aspectRatio} • ${config.backgroundStyle}`,
    badge: 'Saved',
    iconName: 'Sparkles',
    config: { ...config },
  };

  const updated = [newTemplate, ...current.slice(0, 15)];
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }
  return newTemplate;
}

export function deleteCustomTemplate(id: string): void {
  if (typeof window === 'undefined') return;
  const current = getCustomTemplates();
  const updated = current.filter((t) => t.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

