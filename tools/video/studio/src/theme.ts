import { createContext, useContext } from 'react';

/** Style C, the same tokens as apps/dashboard/app/globals.css. `lime` is the accent everywhere (right answers, English captions, tags). */
export const BASE = {
    bg: '#FFF8EE',
    surface: '#FFFFFF',
    surface2: '#FFF1DC',
    line: '#151515',
    ink: '#151515',
    muted: '#4A4A4A',
    subtle: '#6B6B6B',
    lime: '#C6F432',
    sky: '#B9D8FF',
    pink: '#FFD6E8',
    peach: '#FFB86B',
    rose: '#FF9C9C',
    ok: '#146C2E',
    danger: '#B42318',
};
/** Look names, same list as lexvid/options.py (THEMES) and the dashboard (video-options.ts) */
export const THEMES = ['kem', 'toi', 'toi-gian', 'so-tay', 'pastel', 'tuong-phan'] as const;
export type ThemeName = (typeof THEMES)[number];
/** Block shapes (`auto` = whatever the look says), backdrops and fonts; same lists as lexvid/options.py and the dashboard */
export const SHAPES = ['auto', 'khoi', 'mem', 'vuong', 'vien'] as const;
export type Shape = (typeof SHAPES)[number];
export const BACKDROPS = ['doi-mau', 'tron', 'cham', 'ke-dong', 'luoi', 'vet-mau', 'hat'] as const;
export type Backdrop = (typeof BACKDROPS)[number];
/** How much detail scenes get: `goc` is the original look, `dep` adds typing dots, count-up numbers and the like */
export const SCENE_STYLES = ['goc', 'dep'] as const;
/** Layout variants: `tat` always draws the original, `tu-dong` picks one per scene (stable for one video) */
export const VARIETIES = ['tat', 'tu-dong', 'da-dang'] as const;
export const LOOKS_OF_SCENE = ['toi', 'nen-nhan', 'to', 'nghieng', 'chip', 'xep', 'that', 'tran'] as const;
export const DECORS = ['khong', 'it', 'nhieu'] as const;
export const PROGRESS_STYLES = ['thanh', 'doan', 'cham'] as const;
export const WATERMARK_POS = ['duoi-trai', 'tren-phai', 'tren-trai', 'duoi-phai'] as const;
export const FILLS = ['chuan', 'day'] as const;
export const MUSIC_LEVELS = ['nho', 'vua', 'to'] as const;
export const QUALITIES = ['cao', 'nhe'] as const;
export const COVER_LAYOUTS = ['khoi', 'chu-lon'] as const;
export const FONTS = ['inter', 'be-vietnam', 'lexend', 'nunito', 'mono'] as const;
export type FontId = (typeof FONTS)[number];
/** CSS family of each font, with the fallback */
export const FONT_FAMILY: Record<FontId, string> = {
    inter: "'Inter', system-ui, sans-serif",
    'be-vietnam': "'Be Vietnam Pro', 'Inter', system-ui, sans-serif",
    lexend: "'Lexend', 'Inter', system-ui, sans-serif",
    nunito: "'Nunito', 'Inter', system-ui, sans-serif",
    mono: "'JetBrains Mono', 'Inter', system-ui, monospace",
};

/** The palette, plus how the look is built. Scenes read it with useTheme(). */
export type Theme = { [K in keyof typeof BASE]: string } & {
    /** Text that sits straight on the canvas (cards keep `ink`, they are light in every look) */
    fg: string;
    fgMuted: string;
    /** Quietest text on the canvas (the small labels) */
    fgSubtle: string;
    /** Colour of a block's shadow */
    shadowColor: string;
    /** Multiplies outline widths */
    lineK: number;
    /** Multiplies the offset or blur of shadows (0 = none) */
    shadowK: number;
    /** Dots, grid and grain of the patterned backdrops */
    pattern: string;
    /** CSS font-family of the whole video */
    font: string;
    /** Multiplies corner radii */
    radiusK: number;
    /** Shadows are soft blurs instead of hard offsets */
    soft: boolean;
    /** Backgrounds, one per scene in turn (one entry = the same all the way) */
    tints: string[];
    /** Lined notebook paper behind everything */
    paper: boolean;
};

const BASE_THEME: Theme = {
    ...BASE,
    fg: BASE.ink,
    fgMuted: BASE.muted,
    fgSubtle: BASE.subtle,
    shadowColor: BASE.line,
    shadowK: 1,
    pattern: '#151515',
    font: FONT_FAMILY.inter,
    lineK: 1,
    radiusK: 1,
    soft: false,
    tints: ['#FFF8EE', '#EEF5FF', '#F3FBE4', '#FFF0F5', '#FFF1DC'],
    paper: false,
};

/** The default look. Kept for code outside React; scenes read the theme with useTheme(). */
export const C: Theme = BASE_THEME;

/** Accent presets: the colour the accent (`lime`) takes. */
export const ACCENTS = {
    lime: '#C6F432',
    sky: '#B9D8FF',
    peach: '#FFB86B',
    mint: '#B8F0D0',
    violet: '#D8C8FF',
    vang: '#FFE45C',
    cam: '#FF8A3D',
    hong: '#FF9EC7',
    'xanh-duong': '#6AA8FF',
    do: '#FF6B6B',
} as const;
export type Accent = keyof typeof ACCENTS;

/**
 * Looks other than the default. Cards (surface, ink, the pastel fills) stay light and dark-on-light in
 * every look, so text on them always reads; a look changes the canvas, the outlines and the shadows.
 */
const LOOKS: Record<Exclude<ThemeName, 'kem'>, (accent: string) => Partial<Theme>> = {
    // Dark canvas, light cards, shadows in the accent colour
    toi: accent => ({ bg: '#141414', fg: '#F5F1E8', fgMuted: '#B8B2A5', fgSubtle: '#9A9488', shadowColor: accent, pattern: '#F5F1E8', tints: ['#141414', '#16181D', '#131A17', '#1A1416', '#1A1713'] }),
    // Clean and quiet: hairline grey outlines, soft shadows
    'toi-gian': () => ({
        bg: '#FAF9F6',
        surface2: '#F4F1EA',
        line: '#D2CCBE',
        muted: '#555555',
        fgMuted: '#555555',
        shadowColor: 'rgba(20,20,20,0.16)',
        lineK: 0.4,
        radiusK: 0.85,
        soft: true,
        shadowK: 1,
        tints: ['#FAF9F6', '#F6F8FA', '#F7F9F4', '#FAF6F8', '#FAF7F2'],
    }),
    // Lined paper, blue ink
    'so-tay': () => ({
        bg: '#FBF7EA',
        surface: '#FFFEF7',
        surface2: '#F4EFD9',
        line: '#24407A',
        ink: '#1D2B50',
        fg: '#1D2B50',
        muted: '#46557E',
        fgMuted: '#46557E',
        fgSubtle: '#5C6890',
        subtle: '#5C6890',
        shadowColor: '#24407A',
        pattern: '#24407A',
        lineK: 0.75,
        radiusK: 0.7,
        tints: ['#FBF7EA'],
        paper: true,
    }),
    // Soft violet-tinted paper, plum outlines, pale shadows
    pastel: () => ({
        bg: '#FDF6FF',
        surface2: '#F7EEFA',
        line: '#3A3350',
        ink: '#2A2540',
        fg: '#2A2540',
        muted: '#4F4868',
        fgMuted: '#4F4868',
        subtle: '#6A6385',
        fgSubtle: '#6A6385',
        shadowColor: 'rgba(58,51,80,0.28)',
        pattern: '#3A3350',
        tints: ['#FDF6FF', '#F3F1FF', '#F1FBF6', '#FFF3F7', '#FFF7EC'],
    }),
    // White, thick black outlines, yellow accent (when no other accent is chosen)
    'tuong-phan': accent => ({
        bg: '#FFFFFF',
        surface2: '#F2F2F2',
        line: '#000000',
        ink: '#000000',
        fg: '#000000',
        muted: '#1F1F1F',
        fgMuted: '#1F1F1F',
        subtle: '#2E2E2E',
        fgSubtle: '#2E2E2E',
        shadowColor: '#000000',
        pattern: '#000000',
        lineK: 1.33,
        lime: accent === ACCENTS.lime ? '#FFE600' : accent,
        tints: ['#FFFFFF'],
    }),
};

/** A block shape, over whatever the look set. `auto` leaves the look alone. */
const SHAPE_STYLE: Record<Exclude<Shape, 'auto'>, Partial<Theme>> = {
    khoi: { lineK: 1, radiusK: 1, soft: false, shadowK: 1 },
    mem: { lineK: 0.3, radiusK: 0.78, soft: true, shadowK: 0.8 },
    vuong: { lineK: 0.85, radiusK: 0.22, soft: false, shadowK: 1.25 },
    vien: { lineK: 0.65, radiusK: 1, soft: false, shadowK: 0 },
};

/** The theme a spec asks for. A fresh object per call, so several videos on one page do not share colours. */
export function makeTheme(spec: { accent?: Accent; theme?: ThemeName; shape?: Shape; font?: FontId }): Theme {
    const lime = ACCENTS[spec.accent ?? 'lime'];
    let t: Theme = { ...BASE_THEME, lime, font: FONT_FAMILY[spec.font ?? 'inter'] };
    const look = spec.theme && spec.theme !== 'kem' ? LOOKS[spec.theme] : null;
    if (look) t = { ...t, ...look(lime) };
    if (spec.shape && spec.shape !== 'auto') t = { ...t, ...SHAPE_STYLE[spec.shape] };
    return t;
}

/** Outline of a block, n px at the 1080 design size. */
export const edge = (C: Theme, px: (n: number) => number, n: number) => `${px(n * C.lineK)}px solid ${C.line}`;

/** Shadow of a block: a hard offset, or a soft blur in the looks that ask for it. */
export const shadowOf = (C: Theme, px: (n: number) => number, n: number) => {
    if (C.shadowK === 0) return 'none';
    return C.soft ? `0 ${px(n * 1.2 * C.shadowK)}px ${px(n * 3.5 * C.shadowK)}px ${C.shadowColor}` : `${px(n * C.shadowK)}px ${px(n * C.shadowK)}px 0 ${C.shadowColor}`;
};

const ThemeContext = createContext<Theme>(BASE_THEME);
export const ThemeProvider = ThemeContext.Provider;
export const useTheme = () => useContext(ThemeContext);

/** The default font; the video itself reads `useTheme().font` */
export const FONT = FONT_FAMILY.inter;

export type Size = '9:16' | '16:9' | '1:1';
export const DIMENSIONS: Record<Size, { width: number; height: number }> = {
    '9:16': { width: 1080, height: 1920 },
    '16:9': { width: 1920, height: 1080 },
    '1:1': { width: 1080, height: 1080 },
};
