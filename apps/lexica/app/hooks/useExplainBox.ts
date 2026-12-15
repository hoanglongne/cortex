'use client';

import { useEffect, useState } from 'react';
import { explainInbox, type ExplainBox } from '../lib/explain';

const TTL = 5 * 60 * 1000;
let cache: { at: number; box: ExplainBox } | null = null;

/** Forget what was loaded (after rating or reporting), so the next read asks again. */
export function resetExplainBox() {
    cache = null;
}

/**
 * The explanations buddies wrote for me (issue #281), loaded once and kept for
 * 5 minutes so every review card can look one up. Null while loading or when
 * signed out or offline: nothing breaks without it.
 */
export function useExplainBox(enabled = true): ExplainBox | null {
    const [box, setBox] = useState<ExplainBox | null>(() => (cache && Date.now() - cache.at < TTL ? cache.box : null));
    useEffect(() => {
        if (!enabled || box) return;
        let live = true;
        explainInbox().then(
            (b) => {
                cache = { at: Date.now(), box: b };
                if (live) setBox(b);
            },
            () => undefined,
        );
        return () => {
            live = false;
        };
    }, [enabled, box]);
    return box;
}
