'use client';

import { motion } from 'framer-motion';
import { useState, type ReactNode } from 'react';
import { DUR, EASE } from './lib/motion';

// The first page paints at once (no fade, so it does not hold back LCP, #178);
// later route changes fade in. Opacity only: a transform here would break
// fixed-position bars inside the page while the fade runs.
const painted = { client: false };

function shouldSkip(): boolean {
    if (typeof window === 'undefined') return true; // server HTML never starts hidden
    const skip = !painted.client;
    painted.client = true;
    return skip;
}

export default function Template({ children }: { children: ReactNode }) {
    const [skip] = useState(shouldSkip);
    return (
        <motion.div
            className="flex flex-1 flex-col"
            initial={skip ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: DUR.quick, ease: EASE.out }}
        >
            {children}
        </motion.div>
    );
}
