/**
 * One set of motion values for the whole app (issue #216): the same durations
 * and easing everywhere, instead of a different feel on every screen. Use these
 * with framer-motion; the root `MotionRoot` turns motion off for people whose
 * device asks for reduced motion.
 */
export const DUR = { tap: 0.12, quick: 0.2, base: 0.35, slow: 0.6, count: 0.9 } as const;
export const EASE = { out: [0.22, 1, 0.36, 1], inOut: [0.65, 0, 0.35, 1] } as const;
export const SPRING = { pop: { type: 'spring', stiffness: 520, damping: 24 }, soft: { type: 'spring', stiffness: 260, damping: 26 } } as const;

/** A small pop when something appears or is earned. */
export const popIn = { initial: { opacity: 0, scale: 0.92 }, animate: { opacity: 1, scale: 1 }, transition: SPRING.pop } as const;
/** A short rise for cards that enter a list. */
export const riseIn = (i = 0) => ({ initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { duration: DUR.base, ease: EASE.out, delay: Math.min(i, 6) * 0.04 } }) as const;
