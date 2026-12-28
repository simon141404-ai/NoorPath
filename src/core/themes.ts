export type ThemePresetId =
  | 'mint'
  | 'green'
  | 'sepia'
  | 'brown'
  | 'sky'
  | 'rose'
  | 'lavender'
  | 'olive'
  | 'plum'
  | 'wine'
  | 'indigo'
  | 'forest'
  | 'jamun'
  | 'river'
  | 'charcoal'
  | 'black';

export interface ThemePreset {
  id: ThemePresetId;
  labelBn: string;
  labelEn: string;
  bg: string;
  accent: string;
  isDark: boolean;
}

export const THEME_PRESETS: ThemePreset[] = [
  { id: 'mint', labelBn: 'মিন্ট', labelEn: 'Mint', bg: '#F7F6F0', accent: '#144530', isDark: false },
  { id: 'green', labelBn: 'সবুজ', labelEn: 'Green', bg: '#F2F8F4', accent: '#1B6B46', isDark: false },
  { id: 'sepia', labelBn: 'সেপিয়া', labelEn: 'Sepia', bg: '#F5EFE6', accent: '#7C5832', isDark: false },
  { id: 'brown', labelBn: 'ব্রাউন', labelEn: 'Brown', bg: '#F7F3EE', accent: '#5C3D2E', isDark: false },
  { id: 'sky', labelBn: 'আকাশ', labelEn: 'Sky', bg: '#F1F6FA', accent: '#1E5B8A', isDark: false },
  { id: 'rose', labelBn: 'রোজ', labelEn: 'Rose', bg: '#FAF2F4', accent: '#8A2B46', isDark: false },
  { id: 'lavender', labelBn: 'ল্যাভেন্ডার', labelEn: 'Lavender', bg: '#F5F3FA', accent: '#4E388A', isDark: false },
  { id: 'olive', labelBn: 'অলিভ', labelEn: 'Olive', bg: '#F5F6EF', accent: '#4B5826', isDark: false },
  { id: 'plum', labelBn: 'প্লাম', labelEn: 'Plum', bg: '#18111A', accent: '#B668D4', isDark: true },
  { id: 'wine', labelBn: 'ওয়াইন', labelEn: 'Wine', bg: '#1A1013', accent: '#D45B7A', isDark: true },
  { id: 'indigo', labelBn: 'ইন্ডিগো', labelEn: 'Indigo', bg: '#11141F', accent: '#5C7AEA', isDark: true },
  { id: 'forest', labelBn: 'ফরেস্ট', labelEn: 'Forest', bg: '#0F1714', accent: '#277A56', isDark: true },
  { id: 'jamun', labelBn: 'জামুন', labelEn: 'Jamun', bg: '#14111C', accent: '#8C68D4', isDark: true },
  { id: 'river', labelBn: 'রিভার', labelEn: 'River', bg: '#0E1719', accent: '#2E8B9A', isDark: true },
  { id: 'charcoal', labelBn: 'চারকোল', labelEn: 'Charcoal', bg: '#161718', accent: '#9AA0A6', isDark: true },
  { id: 'black', labelBn: 'ব্ল্যাক', labelEn: 'Black', bg: '#0A0A0A', accent: '#D4AF37', isDark: true },
];

export const LIGHT_PRESETS = THEME_PRESETS.filter((p) => !p.isDark);
export const DARK_PRESETS = THEME_PRESETS.filter((p) => p.isDark);
export const DEFAULT_LIGHT_PRESET: ThemePresetId = 'mint';
export const DEFAULT_DARK_PRESET: ThemePresetId = 'forest';

export function getPreset(id: string | undefined): ThemePreset {
  return THEME_PRESETS.find((p) => p.id === id) ?? THEME_PRESETS[0];
}

interface Rgb {
  r: number;
  g: number;
  b: number;
}

function parseHex(hex: string): Rgb {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function toHex({ r, g, b }: Rgb): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${[clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** amount = 0 keeps `a`, amount = 1 returns `b`. */
function mix(a: string, b: string, amount: number): string {
  const ca = parseHex(a);
  const cb = parseHex(b);
  return toHex({
    r: ca.r + (cb.r - ca.r) * amount,
    g: ca.g + (cb.g - ca.g) * amount,
    b: ca.b + (cb.b - ca.b) * amount,
  });
}

/** Positive amount lightens, negative darkens. */
function shade(hex: string, amount: number): string {
  return amount >= 0 ? mix(hex, '#FFFFFF', amount) : mix(hex, '#000000', -amount);
}

function luminance(hex: string): number {
  const { r, g, b } = parseHex(hex);
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

const INK = '#101413';

function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a) + 0.05, luminance(b) + 0.05].sort((x, y) => y - x);
  return hi / lo;
}

function readableOn(hex: string): string {
  return contrastRatio(hex, INK) >= contrastRatio(hex, '#FFFFFF') ? INK : '#FFFFFF';
}

export interface ThemeTokens {
  '--np-bg': string;
  '--np-surface': string;
  '--np-surface-soft': string;
  '--np-surface-muted': string;
  '--np-border': string;
  '--np-border-strong': string;
  '--np-text': string;
  '--np-text-secondary': string;
  '--np-text-muted': string;
  '--np-primary': string;
  '--np-primary-hover': string;
  '--np-primary-soft': string;
  '--np-primary-text': string;
  '--np-secondary': string;
  '--np-gold': string;
  '--np-gold-soft': string;
  '--np-arabic': string;
  '--np-danger': string;
  '--np-danger-soft': string;
  '--np-success': string;
  '--np-success-soft': string;
  '--np-shadow-sm': string;
  '--np-shadow-md': string;
  '--bg-main': string;
  '--bg-card': string;
  '--primary': string;
  '--primary-hover': string;
  '--text-main': string;
  '--text-secondary': string;
  '--border-color': string;
}

/** Derives the full token set from a preset's two anchor colours. */
export function buildThemeTokens(preset: ThemePreset): ThemeTokens {
  const { bg, accent, isDark } = preset;
  const text = isDark ? mix('#EDF2EF', accent, 0.07) : mix('#0F1512', accent, 0.1);
  const textSecondary = mix(text, bg, isDark ? 0.26 : 0.24);
  const textMuted = mix(text, bg, isDark ? 0.46 : 0.44);
  const surface = isDark ? mix(bg, '#FFFFFF', 0.07) : mix(bg, '#FFFFFF', 0.74);
  const surfaceSoft = isDark ? mix(bg, '#FFFFFF', 0.05) : mix(bg, text, 0.05);
  const surfaceMuted = isDark ? mix(bg, '#FFFFFF', 0.09) : mix(bg, text, 0.095);
  const border = isDark ? mix(bg, text, 0.16) : mix(bg, text, 0.13);
  const borderStrong = isDark ? mix(bg, text, 0.28) : mix(bg, text, 0.24);
  const primaryHover = isDark ? shade(accent, 0.12) : shade(accent, -0.14);

  return {
    '--np-bg': bg,
    '--np-surface': surface,
    '--np-surface-soft': surfaceSoft,
    '--np-surface-muted': surfaceMuted,
    '--np-border': border,
    '--np-border-strong': borderStrong,
    '--np-text': text,
    '--np-text-secondary': textSecondary,
    '--np-text-muted': textMuted,
    '--np-primary': accent,
    '--np-primary-hover': primaryHover,
    '--np-primary-soft': mix(bg, accent, isDark ? 0.2 : 0.12),
    '--np-primary-text': readableOn(accent),
    '--np-secondary': isDark ? shade(accent, 0.18) : shade(accent, 0.1),
    '--np-gold': isDark ? accent : mix(accent, '#9E7822', 0.35),
    '--np-gold-soft': mix(bg, accent, isDark ? 0.22 : 0.14),
    '--np-arabic': isDark ? accent : text,
    '--np-danger': isDark ? '#F87171' : '#9B2C2C',
    '--np-danger-soft': isDark ? '#2B1414' : '#FBECEC',
    '--np-success': isDark ? '#4ADE80' : '#14532D',
    '--np-success-soft': isDark ? '#102618' : '#E8F4EC',
    '--np-shadow-sm': isDark ? '0 1px 2px rgba(0, 0, 0, 0.3)' : '0 1px 2px rgba(20, 42, 32, 0.05), 0 1px 1px rgba(20, 42, 32, 0.03)',
    '--np-shadow-md': isDark
      ? '0 12px 28px -12px rgba(0, 0, 0, 0.5)'
      : '0 8px 24px -10px rgba(20, 69, 48, 0.14), 0 2px 6px rgba(20, 69, 48, 0.05)',
    '--bg-main': bg,
    '--bg-card': surface,
    '--primary': accent,
    '--primary-hover': primaryHover,
    '--text-main': text,
    '--text-secondary': textSecondary,
    '--border-color': border,
  };
}

export function prefersDarkScheme(): boolean {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches);
}

/** Auto mode keeps a same-mode preset, otherwise falls back to that mode's default. */
export function resolvePresetId(presetId: string, autoTheme: boolean, dark = prefersDarkScheme()): ThemePresetId {
  const preset = getPreset(presetId);
  if (!autoTheme) return preset.id;
  return preset.isDark === dark ? preset.id : dark ? DEFAULT_DARK_PRESET : DEFAULT_LIGHT_PRESET;
}
