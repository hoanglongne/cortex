import { createContext, useContext } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

/** How lively things arrive: nhe (soft), vua (default), vui (bouncy), manh (strong). Same ids as lexvid/options.py (MOTIONS). */
import { MOTIONS, type Motion } from './transitions';

export { MOTIONS, type Motion };

const MotionContext = createContext<Motion>('vua');
export const MotionProvider = MotionContext.Provider;
export const useMotion = () => useContext(MotionContext);

/** Polished scene details (typing dots, count-up numbers, ...): on when the spec's sceneStyle is `dep`. Off keeps the original look. */
const DepContext = createContext(false);
export const DepProvider = DepContext.Provider;
export const useDep = () => useContext(DepContext);

/** Which layout variant (0, 1, 2) the scene being drawn uses; 0 is the original. Set per scene by SceneLayer. */
const VariantContext = createContext(0);
export const VariantProvider = VariantContext.Provider;
export const useVariant = () => useContext(VariantContext);

/** Whether the spec asks for decoration (so scenes add their own rings); `khong` is off. */
const DecorContext = createContext(false);
export const DecorProvider = DecorContext.Provider;
export const useDecorOn = () => useContext(DecorContext);

/** Spring damping for a motion: lower bounces more */
const dampingFor = (motion: Motion, d: number) => (motion === 'nhe' ? d + 14 : motion === 'vui' ? Math.max(8, d * 0.62) : motion === 'manh' ? Math.max(7, d * 0.5) : d);

/** 0 → 1 spring from a time (seconds, absolute on the video timeline). */
export function useAppear(at: number, damping = 14) {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const motion = useMotion();
    return spring({ frame: frame - Math.round(at * fps), fps, config: { damping: dampingFor(motion, damping), mass: 0.6 } });
}

/** Seconds since the start of the video (Sequences are not used, so time stays absolute). */
export function useTime() {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    return frame / fps;
}

/** The style of something that is arriving, for spring progress p (it may pass 1 and settle back, which is the bounce). */
export const popStyle = (motion: Motion, p: number) => {
    const o = Math.min(1, p * 1.5);
    switch (motion) {
        case 'nhe':
            return { opacity: o, transform: `translateY(${interpolate(p, [0, 1], [16, 0])}px)` };
        case 'vui':
            return { opacity: o, transform: `translateY(${interpolate(p, [0, 1], [56, 0])}px) scale(${interpolate(p, [0, 1], [0.84, 1])}) rotate(${interpolate(p, [0, 1], [-3, 0])}deg)` };
        case 'manh':
            return { opacity: o, transform: `translateY(${interpolate(p, [0, 1], [130, 0])}px) scale(${interpolate(p, [0, 1], [0.78, 1])})` };
        default:
            return { opacity: o, transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px) scale(${interpolate(p, [0, 1], [0.92, 1])})` };
    }
};

/** pop(p) for the current motion: `const pop = usePop();` then `...pop(p)` */
export function usePop() {
    const motion = useMotion();
    return (p: number) => popStyle(motion, p);
}
