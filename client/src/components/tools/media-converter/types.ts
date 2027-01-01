export type ConvertMode = 'compress' | 'convert' | 'extract';

export type VideoOutFormat = 'mp4' | 'webm' | 'mov' | 'gif';
export type AudioOutFormat = 'mp3' | 'wav' | 'm4a' | 'ogg';
export type OutputFormat = VideoOutFormat | AudioOutFormat;

export type ResolutionOption = 'original' | '1080' | '720' | '480' | '360';
export type FpsOption = 'original' | '60' | '30' | '24' | '15';

export interface TargetPreset {
  id: string;
  label: string;
  sizeMB: number;
  tag: string;
}

export interface ConvertSettings {
  mode: ConvertMode;
  outputFormat: OutputFormat;
  /** Target file size in MB (used in Smart Compress mode) */
  targetSizeMB: number;
  /** 16 (highest) to 34 (smallest) for Convert mode */
  videoQualityCrf: number;
  audioBitrateKbps: number; // 96 | 128 | 192 | 256 | 320
  resolution: ResolutionOption;
  fps: FpsOption;
  gifFps: number; // 8 - 20
  muteAudio: boolean;
  volumePercent: number; // 50 - 200
  trimStart: number;
  trimEnd: number;
}

export interface BitrateEstimate {
  totalBitrateKbps: number;
  videoBitrateKbps: number;
  audioBitrateKbps: number;
  qualityRating: 'Near Lossless' | 'High Quality' | 'Balanced' | 'Aggressive';
  ratingColor: string;
  alreadyFits: boolean;
}

export const TARGET_SIZE_PRESETS: TargetPreset[] = [
  { id: 'discord-20', label: '20 MB', sizeMB: 20, tag: 'Discord' },
  { id: 'discord-10', label: '10 MB', sizeMB: 10, tag: 'Discord Free' },
  { id: 'whatsapp-16', label: '16 MB', sizeMB: 16, tag: 'WhatsApp' },
  { id: 'email-25', label: '25 MB', sizeMB: 25, tag: 'Email' },
  { id: 'mini-8', label: '8 MB', sizeMB: 8, tag: 'Ultra Small' },
  { id: 'hd-50', label: '50 MB', sizeMB: 50, tag: 'High Bitrate' },
];

export const VIDEO_FORMATS: { id: VideoOutFormat; label: string; desc: string }[] = [
  { id: 'mp4', label: 'MP4', desc: 'Universal H.264' },
  { id: 'webm', label: 'WebM', desc: 'Web Optimized' },
  { id: 'mov', label: 'MOV', desc: 'Apple / Editors' },
  { id: 'gif', label: 'GIF', desc: 'Animated Loop' },
];

export const AUDIO_FORMATS: { id: AudioOutFormat; label: string; desc: string }[] = [
  { id: 'mp3', label: 'MP3', desc: 'Up to 320 kbps' },
  { id: 'wav', label: 'WAV', desc: 'Lossless PCM' },
  { id: 'm4a', label: 'M4A', desc: 'Crisp AAC' },
  { id: 'ogg', label: 'OGG', desc: 'Open Vorbis' },
];

export function isAudioFormat(fmt: OutputFormat): fmt is AudioOutFormat {
  return fmt === 'mp3' || fmt === 'wav' || fmt === 'm4a' || fmt === 'ogg';
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
