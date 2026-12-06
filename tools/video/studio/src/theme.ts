/** Style C, the same tokens as apps/dashboard/app/globals.css. */
export const C = {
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
} as const;

/** Accent presets. C.lime is the accent everywhere (right answers, English captions, tags). */
export const ACCENTS = { lime: '#C6F432', sky: '#B9D8FF', peach: '#FFB86B', mint: '#B8F0D0', violet: '#D8C8FF' } as const;
export type Accent = keyof typeof ACCENTS;
/** Set before a composition draws; each render (a process or a browser call) uses one spec. */
export function applyAccent(accent: Accent = 'lime') {
    (C as { lime: string }).lime = ACCENTS[accent];
}

export const FONT = "'Inter', system-ui, sans-serif";

export type Size = '9:16' | '16:9' | '1:1';
export const DIMENSIONS: Record<Size, { width: number; height: number }> = {
    '9:16': { width: 1080, height: 1920 },
    '16:9': { width: 1920, height: 1080 },
    '1:1': { width: 1080, height: 1080 },
};
