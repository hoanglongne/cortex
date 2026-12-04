import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

/** 0 → 1 spring from a time (seconds, absolute on the video timeline). */
export function useAppear(at: number, damping = 14) {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    return spring({ frame: frame - Math.round(at * fps), fps, config: { damping, mass: 0.6 } });
}

/** Seconds since the start of the video (Sequences are not used, so time stays absolute). */
export function useTime() {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    return frame / fps;
}

export const pop = (p: number) => ({ opacity: Math.min(1, p * 1.5), transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px) scale(${interpolate(p, [0, 1], [0.92, 1])})` });

/** When each item of a scene appears: given beats, or spread over the first 60% of the scene. */
export function beatsFor(n: number, start: number, end: number, beats?: number[]) {
    if (beats && beats.length >= n) return beats.slice(0, n);
    const span = (end - start) * 0.6;
    return Array.from({ length: n }, (_, i) => start + (n <= 1 ? 0 : (span * i) / (n - 1)));
}
