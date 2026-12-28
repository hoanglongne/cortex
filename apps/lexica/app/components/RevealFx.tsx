'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useSoundEffects } from '../hooks/useSoundEffects';
import { useLexicaStore } from '../store/lexicaStore';
import { HAPTIC, vibrate } from '../lib/engagement/haptics';
import { EASE } from '../lib/motion';
import type { Edition } from '../lib/engagement/economy';

/**
 * The feel of opening a box or minting a card (#342): a short build-up (the object shakes
 * and ticks faster), the reel, then a burst of light, a tune and a buzz that grow with
 * the rarity. The result is decided by the server before any of this starts; this is only
 * the show. Everything here is silent and still for people who turned motion or sound off.
 */
export type Grade = 'plain' | 'good' | 'rare' | 'epic';

export const GRADE_OF_EDITION: Record<Edition, Grade> = { common: 'plain', silver: 'good', holo: 'rare', legendary: 'epic' };
export const GRADE_COLOR: Record<Grade, string> = { plain: 'var(--color-subtle)', good: 'var(--color-ink-2)', rare: 'var(--accent-ink, var(--color-accent))', epic: '#C9A24D' };
const GRADE_PARTS: Record<Grade, number> = { plain: 6, good: 10, rare: 16, epic: 24 };

/** False for the first `ms` milliseconds, ticking faster and faster, then true. True at once when motion is reduced. */
export function useBuildUp(ms = 1100): boolean {
    const reduce = useReducedMotion();
    const [lifted, setLifted] = useState(false);
    const { comboTick } = useSoundEffects();
    const tick = useRef(comboTick);
    useEffect(() => {
        tick.current = comboTick;
    });
    useEffect(() => {
        if (reduce) return;
        let n = 0;
        const beat = setInterval(() => tick.current(3 + n++), ms / 8);
        const t = setTimeout(() => {
            clearInterval(beat);
            setLifted(true);
        }, ms);
        return () => {
            clearInterval(beat);
            clearTimeout(t);
        };
    }, [ms, reduce]);
    return reduce ? true : lifted;
}

/** A tick for every face the reel shows. */
export function useReelTick(face: unknown, running: boolean) {
    const { comboTick } = useSoundEffects();
    const first = useRef(true);
    useEffect(() => {
        if (first.current) {
            first.current = false;
            return;
        }
        if (running) comboTick(2);
    }, [face, running, comboTick]);
}

/** The result lands: a tune and a buzz, bigger for a rarer result. Once. */
export function useLanding(done: boolean, grade: Grade) {
    const s = useSoundEffects();
    const on = useLexicaStore((x) => x.soundEnabled);
    const played = useRef(false);
    useEffect(() => {
        if (!done || played.current) return;
        played.current = true;
        if (grade === 'epic') {
            s.levelUp();
            vibrate(HAPTIC.lucky, on);
        } else if (grade === 'rare') {
            s.unlock();
            vibrate(HAPTIC.lucky, on);
        } else if (grade === 'good') {
            s.sparkle();
            vibrate(HAPTIC.milestone, on);
        } else {
            s.quizCorrect();
            vibrate(HAPTIC.known, on);
        }
    }, [done, grade, s, on]);
}

/** Shakes harder and harder while it waits (the box or card back before it opens). */
export function Shaker({ children, className = '', ms = 1.1 }: { children: React.ReactNode; className?: string; ms?: number }) {
    return (
        <motion.div
            animate={{ rotate: [0, -3, 3, -5, 5, -7, 7, -9, 0], scale: [1, 1.01, 1.02, 1.03, 1.05, 1.07, 1.1] }}
            transition={{ duration: ms, ease: EASE.inOut }}
            className={`relative ${className}`}
        >
            <motion.span
                aria-hidden
                className="pointer-events-none absolute -inset-2 rounded-[22px] border-2"
                style={{ borderColor: 'var(--accent-ink, var(--color-accent))' }}
                animate={{ opacity: [0.1, 0.7, 0.2, 0.9] }}
                transition={{ duration: ms, ease: 'linear' }}
            />
            {children}
        </motion.div>
    );
}

/** A ring and a spray of flat pieces from the middle, in the colour of the result. */
export function Burst({ grade }: { grade: Grade }) {
    const reduce = useReducedMotion();
    if (reduce) return null;
    const color = GRADE_COLOR[grade];
    const count = GRADE_PARTS[grade];
    return (
        <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <motion.span
                className="absolute h-24 w-24 rounded-full border-4"
                style={{ borderColor: color }}
                initial={{ scale: 0.3, opacity: 0.9 }}
                animate={{ scale: 2.6, opacity: 0 }}
                transition={{ duration: 0.7, ease: EASE.out }}
            />
            {Array.from({ length: count }, (_, i) => {
                const a = (i / count) * Math.PI * 2;
                const d = i % 2 ? 120 : 80;
                return (
                    <motion.span
                        key={i}
                        className={`absolute ${i % 3 ? 'h-2 w-2 rounded-full' : 'h-3 w-3 rotate-45'}`}
                        style={{ background: color }}
                        initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                        animate={{ x: Math.cos(a) * d, y: Math.sin(a) * d, scale: 1, opacity: [1, 1, 0] }}
                        transition={{ duration: 0.9, ease: EASE.out, opacity: { times: [0, 0.6, 1], duration: 0.9 } }}
                    />
                );
            })}
        </div>
    );
}
