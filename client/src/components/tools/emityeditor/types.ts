export type TemplateCategory =
  | 'All'
  | 'My Templates'
  | 'Gaming & Viral'
  | 'Social Posts'
  | 'Viral Hooks'
  | 'Podcasts'
  | 'Broadcast'
  | 'Aesthetic & Tech';

export type AspectRatio = '9:16' | '16:9' | '1:1' | '4:5';

export type TemplateCardStyle =
  | 'twitter-light'
  | 'twitter-dark'
  | 'linkedin-pro'
  | 'viral-hook'
  | 'split-cam'
  | 'podcast'
  | 'broadcast'
  | 'ambient-blur'
  | 'cinematic';

export type SubtitleStyle = 'hormozi' | 'mrbeast' | 'cyberpunk' | 'clean' | 'none';
export type CardThemeMode = 'auto' | 'oled' | 'light' | 'glass' | 'neon';
export type SubtitlePosition = 'bottom' | 'center' | 'top';

export interface SubtitleCue {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
}

export interface VideoTemplate {
  id: string;
  name: string;
  category: Exclude<TemplateCategory, 'All'>;
  platformBadge: string;
  description: string;
  aspectRatio: AspectRatio;
  cardStyle: TemplateCardStyle;
  defaultHook: string;
  defaultHandle: string;
  defaultAuthorTitle: string;
  badgeText?: string;
  badgeColor?: string;
  subtitleStyle: SubtitleStyle;
  isCustom?: boolean;
  cardTheme?: CardThemeMode;
  accentColor?: string;
}

export interface ColorGradeSettings {
  preset: string;
  brightness: number; // 70 - 140
  contrast: number; // 70 - 160
  saturation: number; // 50 - 180
  sharpness: number; // 0 - 100
  warmth: number; // -40 to +40
  vignette: number; // 0 - 80
}

export interface EditorSettings {
  templateId: string;
  aspectRatio: AspectRatio;
  handle: string;
  authorTitle: string;
  avatarDataUrl?: string;
  hookText: string;
  subtitleText: string;
  subtitleCues: SubtitleCue[];
  subtitleStyle: SubtitleStyle;
  subtitlePosition: SubtitlePosition;
  subtitleScale: number; // 75 - 140
  verified: boolean;
  showProgressBar: boolean;
  showEngagementBar: boolean;
  engagementText: string;
  footerTag: string;
  cardTheme: CardThemeMode;
  accentColor: string;
  cornerRadius: number; // 0 - 32
  badgeText: string;
  trimStart: number;
  trimEnd: number;
  speed: number;
  volumeBoost: number; // 0 - 100
  zoomPunch: boolean;
  videoZoom: number; // 100 - 150
  flipHorizontal: boolean;
  facecamCrop: { x: number; y: number; w: number; h: number };
  gameplayCrop: { x: number; y: number; w: number; h: number };
}

export const COLOR_PRESETS: Record<
  string,
  { name: string; badge: string; settings: Omit<ColorGradeSettings, 'preset'> }
> = {
  '4k-crisp': {
    name: '4K Crisp Boost',
    badge: 'HD+',
    settings: { brightness: 105, contrast: 118, saturation: 115, sharpness: 65, warmth: 4, vignette: 18 },
  },
  'hdr-gaming': {
    name: 'HDR Gaming Punch',
    badge: 'Gaming',
    settings: { brightness: 108, contrast: 126, saturation: 132, sharpness: 80, warmth: 6, vignette: 24 },
  },
  'gta-vice': {
    name: 'GTA Vice Neon',
    badge: 'Neon',
    settings: { brightness: 104, contrast: 122, saturation: 145, sharpness: 55, warmth: -8, vignette: 32 },
  },
  'teal-orange': {
    name: 'Cinematic Teal',
    badge: 'Film',
    settings: { brightness: 98, contrast: 120, saturation: 112, sharpness: 40, warmth: 12, vignette: 35 },
  },
  cyberpunk: {
    name: 'Cyberpunk Glow',
    badge: 'Sci-Fi',
    settings: { brightness: 102, contrast: 130, saturation: 140, sharpness: 60, warmth: -18, vignette: 40 },
  },
  'moody-noir': {
    name: 'Moody Dark',
    badge: 'OLED',
    settings: { brightness: 92, contrast: 132, saturation: 78, sharpness: 45, warmth: -6, vignette: 52 },
  },
  natural: {
    name: 'Original Natural',
    badge: 'Reset',
    settings: { brightness: 100, contrast: 100, saturation: 100, sharpness: 0, warmth: 0, vignette: 0 },
  },
};

export const VIDEO_TEMPLATES: VideoTemplate[] = [
  {
    id: 'twitter-light',
    name: 'Twitter / X (Light)',
    category: 'Social Posts',
    platformBadge: 'X / Light',
    description: 'Crisp white card, DP avatar, verified check & centered clip',
    aspectRatio: '9:16',
    cardStyle: 'twitter-light',
    defaultHook: 'No way this clutch actually worked at 1 HP 💀🔥',
    defaultHandle: '@EmityCreator',
    defaultAuthorTitle: 'Verified Creator',
    subtitleStyle: 'clean',
  },
  {
    id: 'twitter-dark',
    name: 'Twitter / X (Dark)',
    category: 'Social Posts',
    platformBadge: 'X / OLED',
    description: 'OLED black card, DP avatar, verified check & bold hook',
    aspectRatio: '9:16',
    cardStyle: 'twitter-dark',
    defaultHook: 'Watch until the very end… insane reaction! 😱',
    defaultHandle: '@EmityCreator',
    defaultAuthorTitle: 'Pro Gamer',
    subtitleStyle: 'hormozi',
  },
  {
    id: 'linkedin-pro',
    name: 'LinkedIn Post (Pro)',
    category: 'Social Posts',
    platformBadge: 'LinkedIn',
    description: 'Executive card with DP, author title & insight hook',
    aspectRatio: '4:5',
    cardStyle: 'linkedin-pro',
    defaultHook: 'How we engineered zero-latency workflows in 2026:',
    defaultHandle: 'Alex Rivera',
    defaultAuthorTitle: 'Founder & Product Architect',
    subtitleStyle: 'clean',
  },
  {
    id: 'threads-minimal',
    name: 'Threads Minimal Card',
    category: 'Social Posts',
    platformBadge: 'Threads',
    description: 'Clean dark Threads layout with reply bar & crisp video',
    aspectRatio: '9:16',
    cardStyle: 'twitter-dark',
    defaultHook: 'Unpopular opinion: client-side tools are taking over 🚀',
    defaultHandle: '@emitygate',
    defaultAuthorTitle: 'Threads Creator',
    subtitleStyle: 'clean',
  },
  {
    id: 'reddit-story',
    name: 'Reddit Story Card',
    category: 'Social Posts',
    platformBadge: 'Reddit',
    description: 'Dark story post card with upvote vibe & caption sync',
    aspectRatio: '9:16',
    cardStyle: 'twitter-dark',
    defaultHook: 'POV: You hit the craziest shot of your career…',
    defaultHandle: 'r/GamingHighlights',
    defaultAuthorTitle: 'Top Post • 14.2k upvotes',
    badgeText: 'TRENDING',
    badgeColor: '#f97316',
    subtitleStyle: 'hormozi',
  },
  {
    id: 'gaming-split-cam',
    name: 'Gaming Split-Cam (9:16)',
    category: 'Gaming & Viral',
    platformBadge: 'Shorts / Reels',
    description: 'Top streamer facecam + bottom zoomed gameplay with hype captions',
    aspectRatio: '9:16',
    cardStyle: 'split-cam',
    defaultHook: '1V4 CLUTCH IN RANKED?! 🔥',
    defaultHandle: '@CarryGaming',
    defaultAuthorTitle: 'GTA VI / Valorant',
    badgeText: '● LIVE CLIP',
    badgeColor: '#ef4444',
    subtitleStyle: 'hormozi',
  },
  {
    id: 'gta-vice-viral',
    name: 'Vice Neon Gaming Short',
    category: 'Gaming & Viral',
    platformBadge: 'GTA 6 Style',
    description: 'Neon pink/cyan ambient glow, kinetic subtitles & retention bar',
    aspectRatio: '9:16',
    cardStyle: 'ambient-blur',
    defaultHook: '5-STAR POLICE CHASE ESCAPE 🚔💨',
    defaultHandle: '@ViceRunner',
    defaultAuthorTitle: 'Vice City',
    badgeText: 'GTA VI',
    badgeColor: '#ec4899',
    subtitleStyle: 'cyberpunk',
  },
  {
    id: 'esports-finals',
    name: 'Esports Match Highlight',
    category: 'Gaming & Viral',
    platformBadge: 'Esports',
    description: 'Tournament HUD bar, MVP badge & sharp gameplay framing',
    aspectRatio: '16:9',
    cardStyle: 'broadcast',
    defaultHook: 'GRAND FINALS • ROUND 24 ACE CLUTCH',
    defaultHandle: '@ProLeague',
    defaultAuthorTitle: 'Championship',
    badgeText: 'FINALS MVP',
    badgeColor: '#f59e0b',
    subtitleStyle: 'hormozi',
  },
  {
    id: 'rage-reaction',
    name: 'Streamer Rage Reaction',
    category: 'Gaming & Viral',
    platformBadge: 'Reaction',
    description: 'Split-cam focus with bold red alert & bouncing captions',
    aspectRatio: '9:16',
    cardStyle: 'split-cam',
    defaultHook: 'HE ACTUALLY BROKE HIS KEYBOARD 💀',
    defaultHandle: '@StreamClips',
    defaultAuthorTitle: 'Live Moment',
    badgeText: 'RAGE 100%',
    badgeColor: '#dc2626',
    subtitleStyle: 'mrbeast',
  },
  {
    id: 'wait-for-it',
    name: 'Wait For It (Viral Hook)',
    category: 'Viral Hooks',
    platformBadge: 'TikTok / Shorts',
    description: 'High-retention red alert badge, bold hook & bouncing subtitles',
    aspectRatio: '9:16',
    cardStyle: 'viral-hook',
    defaultHook: 'Nobody expected what happened next…',
    defaultHandle: '@ViralClips',
    defaultAuthorTitle: 'Highlights',
    badgeText: 'WAIT FOR IT',
    badgeColor: '#ef4444',
    subtitleStyle: 'mrbeast',
  },
  {
    id: 'mrbeast-impact',
    name: 'MrBeast Pop Short',
    category: 'Viral Hooks',
    platformBadge: 'High Retention',
    description: 'Ambient blurred backdrop with ultra-bold pop-in word captions',
    aspectRatio: '9:16',
    cardStyle: 'ambient-blur',
    defaultHook: 'I SURVIVED 100 SECONDS ON 1 HP!',
    defaultHandle: '@BeastGaming',
    defaultAuthorTitle: 'Challenge',
    badgeText: 'INSANE',
    badgeColor: '#0ea5e9',
    subtitleStyle: 'mrbeast',
  },
  {
    id: 'watch-till-end',
    name: '99% Fail This Hook',
    category: 'Viral Hooks',
    platformBadge: 'Reels Hook',
    description: 'Yellow caution badge + clean center frame for max watch time',
    aspectRatio: '9:16',
    cardStyle: 'viral-hook',
    defaultHook: '99% of players miss this secret trick 👀',
    defaultHandle: '@ProTips',
    defaultAuthorTitle: 'Daily Guide',
    badgeText: 'SECRET TRICK',
    badgeColor: '#eab308',
    subtitleStyle: 'hormozi',
  },
  {
    id: 'podcast-ep',
    name: 'Podcast Studio Card',
    category: 'Podcasts',
    platformBadge: 'Podcast',
    description: 'Episode badge, speaker DP, names & crisp vertical framing',
    aspectRatio: '9:16',
    cardStyle: 'podcast',
    defaultHook: 'The secret behind building viral creator tools…',
    defaultHandle: 'Alex & Jordan',
    defaultAuthorTitle: 'The Creator Show',
    badgeText: 'PODCAST • EP. 42',
    badgeColor: '#84cc16',
    subtitleStyle: 'hormozi',
  },
  {
    id: 'podcast-clip-square',
    name: 'Podcast 1:1 Clip',
    category: 'Podcasts',
    platformBadge: '1:1 Feed',
    description: 'Square social feed card tailored for deep podcast moments',
    aspectRatio: '1:1',
    cardStyle: 'podcast',
    defaultHook: 'Why most creators quit right before blowing up:',
    defaultHandle: 'Founder Cast',
    defaultAuthorTitle: 'Episode 18',
    badgeText: 'CLIP',
    badgeColor: '#a855f7',
    subtitleStyle: 'clean',
  },
  {
    id: 'breaking-broadcast',
    name: 'Breaking Broadcast',
    category: 'Broadcast',
    platformBadge: 'Live News',
    description: 'Live ticker banner, urgent red badge & high-contrast frame',
    aspectRatio: '16:9',
    cardStyle: 'broadcast',
    defaultHook: 'BREAKING: GTA VI LIVE GAMEPLAY FOOTAGE REVEALED',
    defaultHandle: '@EmityNews',
    defaultAuthorTitle: 'Gaming Desk',
    badgeText: 'BREAKING NEWS',
    badgeColor: '#dc2626',
    subtitleStyle: 'clean',
  },
  {
    id: 'dev-update-live',
    name: 'Live Update Briefing',
    category: 'Broadcast',
    platformBadge: 'Briefing',
    description: 'Clean studio news frame with verified handle & progress bar',
    aspectRatio: '9:16',
    cardStyle: 'broadcast',
    defaultHook: 'NEW PATCH NOTES: Everything changed in Season 4',
    defaultHandle: '@PatchWatch',
    defaultAuthorTitle: 'Live Update',
    badgeText: 'PATCH NOTES',
    badgeColor: '#2563eb',
    subtitleStyle: 'hormozi',
  },
  {
    id: 'cinematic-letterbox',
    name: 'Cinematic Letterbox',
    category: 'Aesthetic & Tech',
    platformBadge: 'Cinema 21:9',
    description: 'Widescreen film bars with crisp subtle captioning & vignette',
    aspectRatio: '16:9',
    cardStyle: 'cinematic',
    defaultHook: 'THE FINAL CHAPTER',
    defaultHandle: '@EmityFilms',
    defaultAuthorTitle: '4K Master',
    subtitleStyle: 'clean',
  },
  {
    id: 'aesthetic-tech',
    name: 'Aesthetic Blur Square',
    category: 'Aesthetic & Tech',
    platformBadge: 'Instagram 1:1',
    description: 'Frosted ambient video backdrop ideal for Reels & tech demos',
    aspectRatio: '1:1',
    cardStyle: 'ambient-blur',
    defaultHook: 'Cleanest setup upgrade of 2026 ✨',
    defaultHandle: '@TechMinimal',
    defaultAuthorTitle: 'Workspace',
    badgeText: 'TECH',
    badgeColor: '#8b5cf6',
    subtitleStyle: 'clean',
  },
];
