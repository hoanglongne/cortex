import type { CSSProperties } from 'react';

/** How one scene leaves and the next arrives. Same ids as lexvid/options.py (TRANSITIONS) and the dashboard. */
export const TRANSITIONS = ['mo', 'truot', 'day-len', 'phong', 'lat', 'quet', 'cat', 'tu-dong'] as const;
/** One concrete kind, as a single scene can name (tu-dong, which changes kind at every cut, is only an option for the whole video) */
export const KINDS = ['mo', 'truot', 'day-len', 'phong', 'lat', 'quet', 'cat'] as const;
export type Transition = (typeof KINDS)[number];
export type TransitionOption = (typeof TRANSITIONS)[number];

/** What tu-dong cycles through: lively but not dizzy, never the same kind twice in a row */
export const AUTO_CYCLE: readonly Transition[] = ['truot', 'day-len', 'phong', 'quet'];

/**
 * The kind used at each scene's arrival (index 0 is the first scene: nothing arrives). A scene that names its own
 * kind (CHUYỂN:) uses it; otherwise the video's choice, where tu-dong walks AUTO_CYCLE over the scenes that did not choose.
 * The scene before leaves with the same kind, so both sides of a cut agree.
 */
export function resolveTransitions(mode: TransitionOption, scenes: readonly { transition?: Transition }[]): Transition[] {
    let n = 0;
    return scenes.map((s, i) => {
        if (i === 0) return 'mo';
        if (s.transition) return s.transition;
        return mode === 'tu-dong' ? AUTO_CYCLE[n++ % AUTO_CYCLE.length] : mode;
    });
}

/** How bouncy things appear. Same ids as lexvid/options.py (MOTIONS) and the dashboard. */
export const MOTIONS = ['nhe', 'vua', 'vui', 'manh'] as const;
export type Motion = (typeof MOTIONS)[number];

/** Seconds: a scene arrives over `enter` after waiting `delay`, and the one before it leaves over `exit` (it stays on screen that long) */
export const TIMING: Record<Transition, { enter: number; delay: number; exit: number }> = {
    mo: { enter: 0, delay: 0, exit: 0.2 }, // the original: the old scene fades out, the new one pops in by itself
    truot: { enter: 0.35, delay: 0, exit: 0.35 },
    'day-len': { enter: 0.35, delay: 0, exit: 0.3 },
    phong: { enter: 0.35, delay: 0, exit: 0.3 },
    lat: { enter: 0.18, delay: 0.18, exit: 0.18 }, // one after the other: the old card turns away, then the new one turns in
    quet: { enter: 0, delay: 0, exit: 0 }, // scenes cut; a colour band sweeps over the cut (Wipe)
    cat: { enter: 0, delay: 0, exit: 0 },
};

const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** Ease out: quick start, soft landing */
const out = (x: number) => 1 - (1 - clamp(x)) ** 3;

/** Progress 0 → 1 of a scene arriving at time t (1 when it has no arrival animation or is the first scene). */
export function enterProgress(kind: Transition, t: number, start: number, first: boolean): number {
    const m = TIMING[kind];
    if (first || m.enter === 0) return 1;
    return out((t - start - m.delay) / m.enter);
}

/** Progress 0 → 1 of a scene leaving, from the time `until` when the next one starts. */
export function exitProgress(kind: Transition, t: number, until: number): number {
    const m = TIMING[kind];
    return m.exit === 0 ? 0 : clamp((t - until) / m.exit);
}

/** Layer style for a scene given its arrival (e) and exit (x) progress, on a frame of width w and height h. */
export function layerStyle(kind: Transition, e: number, x: number, w: number, h: number): CSSProperties {
    switch (kind) {
        case 'mo':
            return { opacity: 1 - x };
        case 'truot':
            return { transform: `translateX(${(1 - e) * w - x * w}px)` };
        case 'day-len':
            return { opacity: Math.min(e, 1 - x), transform: `translateY(${(1 - e) * h * 0.18 - x * h * 0.12}px)` };
        case 'phong':
            return { opacity: Math.min(e, 1 - x), transform: `scale(${0.94 + 0.06 * e + 0.08 * x})` };
        case 'lat': {
            // Squeezed to a line at the turn: a scale of exactly 0 is skipped so the layer never has zero width
            const s = Math.max(0.001, Math.min(e, 1 - x));
            return { opacity: e <= 0 ? 0 : 1, transform: `scaleX(${s})` };
        }
        default:
            return {};
    }
}

/** The colour band of `quet`, as a position (fraction of the width, left edge) while it sweeps over a cut at `at`. Null when no sweep is on. */
export const WIPE = 0.35;
export function wipePosition(t: number, at: number): number | null {
    const p = (t - (at - WIPE / 2)) / WIPE;
    if (p <= 0 || p >= 1) return null;
    // From fully left of the frame to fully right of it; at p = 0.5 the band sits exactly on the frame, so the cut is hidden
    return -1 + 2 * p;
}
