'use client';

import { useEffect } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { DUR } from '../lib/motion';

/** A number that counts up when it appears (jumps straight to the value when motion is reduced). */
export function CountUp({ to, from = 0, className }: { to: number; from?: number; className?: string }) {
    const still = useReducedMotion();
    const v = useMotionValue(still ? to : from);
    const text = useTransform(v, (n) => Math.round(n).toString());
    useEffect(() => {
        if (still) {
            v.set(to);
            return;
        }
        const a = animate(v, to, { duration: DUR.count, ease: 'easeOut' });
        return () => a.stop();
    }, [to, still, v]);
    return <motion.span className={className}>{text}</motion.span>;
}
