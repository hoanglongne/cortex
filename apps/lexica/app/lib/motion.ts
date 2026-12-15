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

/** Answer feedback on the option that was picked: a short shake when wrong, a pulse when right. */
export const ANSWER = {
    wrong: { x: [0, -8, 8, -6, 6, 0] },
    right: { scale: [1, 1.04, 1] },
    transition: { duration: DUR.base, ease: EASE.out },
} as const;
/** Animate props for one answer option, or none while it is still unanswered. */
export const answerAnim = (state: 'right' | 'wrong' | null) => (state ? ANSWER[state] : {});
/** The question card sliding in, one after another. */
export const slideIn = { initial: { opacity: 0, x: 32 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -32 }, transition: { duration: DUR.quick, ease: EASE.out } } as const;
