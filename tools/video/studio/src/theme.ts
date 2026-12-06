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
export const THEMES = ['kem', 'toi', 'toi-gian', 'so-tay'] as const;
export type ThemeName = (typeof THEMES)[number];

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
    lineK: 1,
    radiusK: 1,
    soft: false,
    tints: ['#FFF8EE', '#EEF5FF', '#F3FBE4', '#FFF0F5', '#FFF1DC'],
    paper: false,
};

/** The default look. Kept for code outside React; scenes read the theme with useTheme(). */
export const C: Theme = BASE_THEME;

/** Accent presets: the colour the accent (`lime`) takes. */
export const ACCENTS = { lime: '#C6F432', sky: '#B9D8FF', peach: '#FFB86B', mint: '#B8F0D0', violet: '#D8C8FF' } as const;
export type Accent = keyof typeof ACCENTS;

/**
 * Looks other than the default. Cards (surface, ink, the pastel fills) stay light and dark-on-light in
 * every look, so text on them always reads; a look changes the canvas, the outlines and the shadows.
 */
const LOOKS: Record<Exclude<ThemeName, 'kem'>, (accent: string) => Partial<Theme>> = {
    // Dark canvas, light cards, shadows in the accent colour
    toi: accent => ({ bg: '#141414', fg: '#F5F1E8', fgMuted: '#B8B2A5', fgSubtle: '#9A9488', shadowColor: accent, tints: ['#141414', '#16181D', '#131A17', '#1A1416', '#1A1713'] }),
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
        lineK: 0.75,
        radiusK: 0.7,
        tints: ['#FBF7EA'],
        paper: true,
    }),
};

/** The theme a spec asks for. A fresh object per call, so several videos on one page do not share colours. */
export function makeTheme(spec: { accent?: Accent; theme?: ThemeName }): Theme {
    const lime = ACCENTS[spec.accent ?? 'lime'];
    const t: Theme = { ...BASE_THEME, lime };
    const look = spec.theme && spec.theme !== 'kem' ? LOOKS[spec.theme] : null;
    return look ? { ...t, ...look(lime) } : t;
}

/** Outline of a block, n px at the 1080 design size. */
export const edge = (C: Theme, px: (n: number) => number, n: number) => `${px(n * C.lineK)}px solid ${C.line}`;

/** Shadow of a block: a hard offset, or a soft blur in the looks that ask for it. */
export const shadowOf = (C: Theme, px: (n: number) => number, n: number) => (C.soft ? `0 ${px(n * 1.2)}px ${px(n * 3.5)}px ${C.shadowColor}` : `${px(n)}px ${px(n)}px 0 ${C.shadowColor}`);

const ThemeContext = createContext<Theme>(BASE_THEME);
export const ThemeProvider = ThemeContext.Provider;
export const useTheme = () => useContext(ThemeContext);

export const FONT = "'Inter', system-ui, sans-serif";

export type Size = '9:16' | '16:9' | '1:1';
export const DIMENSIONS: Record<Size, { width: number; height: number }> = {
    '9:16': { width: 1080, height: 1920 },
    '16:9': { width: 1920, height: 1080 },
    '1:1': { width: 1080, height: 1080 },
};
