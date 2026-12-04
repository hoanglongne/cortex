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
