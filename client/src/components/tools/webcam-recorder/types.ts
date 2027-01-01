export type VirtualBgMode = 'none' | 'blur' | 'solid' | 'gradient' | 'image' | 'chroma';

export type FaceMaskTemplate =
  | 'none'
  | 'blur-face'
  | 'pixelate'
  | 'censor-bar'
  | 'cyber-visor'
  | 'anonymous'
  | 'skull'
  | 'emoji'
  | 'custom-emoji'
  | 'custom-image'
  | 'kitsune-fox'
  | 'cyber-samurai'
  | 'neon-bot'
  | 'oni-demon'
  | 'glitch-anon'
  | 'pngtuber-custom';

export type AvatarExpression = 'auto' | 'happy' | 'angry' | 'shocked';

export const LIVE_AVATAR_IDS: FaceMaskTemplate[] = [
  'kitsune-fox',
  'cyber-samurai',
  'neon-bot',
  'oni-demon',
  'glitch-anon',
  'pngtuber-custom',
];

export const LIVE_AVATAR_LIST: { id: FaceMaskTemplate; label: string; emoji: string; tag: string }[] = [
  { id: 'kitsune-fox', label: 'Kitsune Fox', emoji: '🦊', tag: 'Lip-Sync' },
  { id: 'cyber-samurai', label: 'Cyber Samurai', emoji: '⚔️', tag: 'Lip-Sync' },
  { id: 'neon-bot', label: 'Neon Bot', emoji: '🤖', tag: 'LED Sync' },
  { id: 'oni-demon', label: 'Oni Demon', emoji: '👹', tag: 'Lip-Sync' },
  { id: 'glitch-anon', label: 'Glitch Anon', emoji: '🎭', tag: 'Live FX' },
  { id: 'pngtuber-custom', label: 'My PNGTuber', emoji: '🗣️', tag: 'Custom' },
];

export const AVATAR_EXPRESSIONS: { id: AvatarExpression; label: string; key: string }[] = [
  { id: 'auto', label: 'Auto', key: '0' },
  { id: 'happy', label: 'Happy', key: '1' },
  { id: 'angry', label: 'Angry', key: '2' },
  { id: 'shocked', label: 'Shock', key: '3' },
];

export type CamAspectRatio = '16:9' | '9:16' | '1:1';
export type CamResolution = '1080p' | '720p';
export type CamFps = 30 | 60;

export interface CamGradient {
  id: string;
  name: string;
  stops: [string, string];
}

export interface LightingFilter {
  brightness: number; // 70 - 140
  contrast: number; // 80 - 140
  saturation: number; // 60 - 150
  warmth: number; // -30 to 30
}

export interface AudioStudioSettings {
  noiseSuppression: boolean;
  echoCancellation: boolean;
  autoGainControl: boolean;
  gainPercent: number; // 0 - 200
  muted: boolean;
}

export interface TeleprompterSettings {
  enabled: boolean;
  text: string;
  speed: number; // 1 - 10
  fontSize: number; // 16 - 40
  scrolling: boolean;
}

export const CAM_GRADIENTS: CamGradient[] = [
  { id: 'studio-dark', name: 'Studio Dark', stops: ['#111827', '#030712'] },
  { id: 'cyber', name: 'Cyber Neon', stops: ['#06b6d4', '#7c3aed'] },
  { id: 'sunset', name: 'Sunset Glow', stops: ['#f97316', '#db2777'] },
  { id: 'office', name: 'Clean Office', stops: ['#334155', '#0f172a'] },
  { id: 'emerald', name: 'Emerald', stops: ['#10b981', '#064e3b'] },
  { id: 'crimson', name: 'Crimson', stops: ['#dc2626', '#18181b'] },
];

export const FACE_MASK_LIST: { id: FaceMaskTemplate; label: string; emoji: string }[] = [
  { id: 'none', label: 'Off', emoji: '👤' },
  { id: 'blur-face', label: 'Blur Face', emoji: '🌫️' },
  { id: 'pixelate', label: 'Pixelate', emoji: '🟩' },
  { id: 'censor-bar', label: 'Censor Bar', emoji: '▬' },
  { id: 'cyber-visor', label: 'Cyber Visor', emoji: '🤖' },
  { id: 'anonymous', label: 'Anon Mask', emoji: '🎭' },
  { id: 'skull', label: 'Skull', emoji: '💀' },
  { id: 'emoji', label: 'Cool Emoji', emoji: '😎' },
];

export const QUICK_EMOJI_MASKS: string[] = [
  '😎',
  '💀',
  '🤡',
  '👽',
  '👹',
  '🦊',
  '🐱',
  '🤖',
  '🔥',
  '👻',
  '🐸',
  '🥷',
  '😈',
  '🐼',
  '🎃',
  '🦁',
];
