/**
 * Build options set in the dashboard (tab Nội dung → Tuỳ chỉnh dựng). The same names, defaults and
 * limits as tools/video/lexvid/options.py; the video package carries them as "options".
 */
export const ACCENTS = ['lime', 'sky', 'peach', 'mint', 'violet'] as const;
export const CAPTIONS = ['word', 'line', 'off'] as const;
export type Accent = (typeof ACCENTS)[number];
export type CaptionMode = (typeof CAPTIONS)[number];

export type VideoOptions = {
    /** English voice speed */
    speed: number;
    /** Seconds between the parts of a scene */
    gap: number;
    /** Seconds after each scene */
    sceneGap: number;
    /** Quiet before the first word */
    lead: number;
    captions: CaptionMode;
    sfx: boolean;
    progress: boolean;
    aiLabel: boolean;
    tag: string;
    accent: Accent;
};

export const DEFAULT_OPTIONS: VideoOptions = { speed: 0.92, gap: 0.15, sceneGap: 0.45, lead: 0.25, captions: 'word', sfx: true, progress: true, aiLabel: true, tag: 'câu chêm', accent: 'lime' };

export const LIMITS = { speed: [0.6, 1.3], gap: [0, 1.5], sceneGap: [0, 2], lead: [0, 2] } as const;

/** Rhythm presets: voice speed and the quiet between parts and scenes. */
export const PACES: { id: string; label: string; speed: number; gap: number; sceneGap: number }[] = [
    { id: 'cham', label: 'Chậm rãi', speed: 0.8, gap: 0.35, sceneGap: 0.9 },
    { id: 'chuan', label: 'Chuẩn', speed: DEFAULT_OPTIONS.speed, gap: DEFAULT_OPTIONS.gap, sceneGap: DEFAULT_OPTIONS.sceneGap },
    { id: 'nhanh', label: 'Nhanh', speed: 1.05, gap: 0.1, sceneGap: 0.3 },
];

/** Anything missing or out of range falls back to the default; unknown keys are dropped. */
export function normalizeOptions(raw: unknown): VideoOptions {
    const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const o = { ...DEFAULT_OPTIONS };
    for (const k of Object.keys(LIMITS) as (keyof typeof LIMITS)[]) {
        const x = Number(r[k]);
        if (k in r && Number.isFinite(x)) o[k] = Math.round(Math.min(LIMITS[k][1], Math.max(LIMITS[k][0], x)) * 1000) / 1000;
    }
    if ((CAPTIONS as readonly unknown[]).includes(r.captions)) o.captions = r.captions as CaptionMode;
    if ((ACCENTS as readonly unknown[]).includes(r.accent)) o.accent = r.accent as Accent;
    for (const k of ['sfx', 'progress', 'aiLabel'] as const) if (typeof r[k] === 'boolean') o[k] = r[k];
    if (typeof r.tag === 'string' && r.tag.trim()) o.tag = r.tag.trim().slice(0, 24);
    return o;
}
