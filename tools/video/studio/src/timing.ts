import type { Scene } from './spec';

/** When each item of a scene appears: given beats, or spread over the first 60% of the scene. */
export function beatsFor(n: number, start: number, end: number, beats?: number[]) {
    if (beats && beats.length >= n) return beats.slice(0, n);
    const span = (end - start) * 0.6;
    return Array.from({ length: n }, (_, i) => start + (n <= 1 ? 0 : (span * i) / (n - 1)));
}

/**
 * When each item of a scene appears (seconds on the video timeline). The scenes and the
 * sound effects both read this, so a "pop" always lands on its item.
 */
export function itemTimes(scene: Scene): number[] {
    switch (scene.type) {
        case 'chat':
            return beatsFor(scene.messages.length, scene.start + 0.25, scene.end, scene.beats);
        case 'dialog':
            return beatsFor(scene.lines.length, scene.start + 0.2, scene.end, scene.beats);
        case 'email':
            return beatsFor(scene.lines.length, scene.start + 0.35, scene.end, scene.beats);
        case 'list':
            return beatsFor(scene.items.length, scene.start + (scene.title ? 0.4 : 0.1), scene.end, scene.beats);
        case 'wrong-right':
            return beatsFor(3, scene.start, scene.end, scene.beats);
        case 'compare':
            return beatsFor(scene.rows.length, scene.start + 0.35, scene.end, scene.beats);
        case 'steps':
            return beatsFor(scene.steps.length, scene.start + (scene.title ? 0.4 : 0.15), scene.end, scene.beats);
        case 'definition':
            return beatsFor([scene.phonetic, scene.meaning, scene.example].filter(Boolean).length + 1, scene.start + 0.1, scene.end, scene.beats);
        case 'checklist':
            return beatsFor(scene.items.length, scene.start + (scene.title ? 0.4 : 0.15), scene.end, scene.beats);
        case 'timeline':
            return beatsFor(scene.steps.length, scene.start + (scene.title ? 0.4 : 0.15), scene.end, scene.beats);
        case 'grid':
            return beatsFor(scene.cells.length, scene.start + (scene.title ? 0.4 : 0.15), scene.end, scene.beats);
        case 'chart':
            return beatsFor(scene.bars.length, scene.start + (scene.title ? 0.4 : 0.15), scene.end, scene.beats);
        case 'quiz':
            return beatsFor(scene.options.length, scene.start + 0.5, scene.end, scene.beats);
        default:
            return [];
    }
}

/** When the right option of a quiz is lit: a moment after the last option, never past the end. */
export function revealAt(scene: Scene & { type: 'quiz' }): number {
    const at = itemTimes(scene);
    return Math.min(scene.end - 0.3, (at[at.length - 1] ?? scene.start) + 1.2);
}

export type SfxKind = 'scene' | 'item' | 'tap' | 'right' | 'wrong';
export type SfxEvent = { at: number; kind: SfxKind };

const markOf = (m?: 'wrong' | 'right'): SfxKind => m ?? 'item';

/** The sound effects for a whole video: a soft whoosh per scene, a pop per item, a click per tap. */
export function sfxEvents(scenes: Scene[]): SfxEvent[] {
    const out: SfxEvent[] = [];
    scenes.forEach((s, i) => {
        if (i > 0) out.push({ at: s.start, kind: 'scene' });
        const at = itemTimes(s);
        switch (s.type) {
            case 'chat':
                s.messages.forEach((m, j) => out.push({ at: at[j], kind: markOf(m.mark) }));
                break;
            case 'dialog':
            case 'email':
                s.lines.forEach((l, j) => out.push({ at: at[j], kind: markOf(l.mark) }));
                break;
            case 'list':
                s.items.forEach((_, j) => out.push({ at: at[j], kind: 'item' }));
                break;
            case 'definition':
                at.forEach(a => out.push({ at: a, kind: 'item' }));
                break;
            case 'checklist':
                s.items.forEach((it, j) => out.push({ at: at[j], kind: markOf(it.mark) }));
                break;
            case 'timeline':
                s.steps.forEach((_, j) => out.push({ at: at[j], kind: 'item' }));
                break;
            case 'grid':
                s.cells.forEach((_, j) => out.push({ at: at[j], kind: 'item' }));
                break;
            case 'callout':
                out.push({ at: s.start + 0.1, kind: markOf(s.mark) });
                break;
            case 'chart':
                s.bars.forEach((_, j) => out.push({ at: at[j], kind: 'item' }));
                break;
            case 'steps':
                s.steps.forEach((_, j) => out.push({ at: at[j], kind: 'item' }));
                break;
            case 'compare':
                s.rows.forEach((_, j) => out.push({ at: at[j], kind: 'item' }));
                break;
            case 'quiz':
                s.options.forEach((_, j) => out.push({ at: at[j], kind: 'item' }));
                if (s.options.some(o => o.mark === 'right')) out.push({ at: revealAt(s), kind: 'right' });
                break;
            case 'number':
            case 'quote':
                out.push({ at: s.start + 0.25, kind: 'item' });
                break;
            case 'wrong-right':
                out.push({ at: at[0], kind: 'wrong' }, { at: at[1], kind: 'right' });
                if (s.note) out.push({ at: at[2], kind: 'item' });
                break;
            case 'phone':
                s.steps.forEach(st => st.x !== undefined && out.push({ at: s.start + st.at, kind: 'tap' }));
                break;
        }
    });
    // Two sounds closer than 0.12 s blur into one: keep the first
    return out
        .filter(e => Number.isFinite(e.at))
        .sort((a, b) => a.at - b.at)
        .filter((e, i, all) => i === 0 || e.at - all[i - 1].at >= 0.12);
}
