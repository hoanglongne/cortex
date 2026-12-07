'use client';

import { useCallback, useEffect, useState } from 'react';
import { mnemonicTop, type Mnemonic } from '../lib/mnemonic';

const TTL = 5 * 60 * 1000;
const cache = new Map<string, { at: number; list: Mnemonic[] }>();

/** Forget one word (after adding, voting or reporting), so the next read asks again. */
export function resetMnemonics(cardId?: string) {
    if (cardId) cache.delete(cardId);
    else cache.clear();
}

/**
 * The top memory tricks for a word (issue #282), kept 5 minutes per word.
 * Null while loading, signed out or offline: the card works without them.
 */
export function useMnemonics(cardId: string, enabled = true): { list: Mnemonic[] | null; reload: () => void } {
    const fresh = () => {
        const hit = cache.get(cardId);
        return hit && Date.now() - hit.at < TTL ? hit.list : null;
    };
    const [state, setState] = useState<{ cardId: string; list: Mnemonic[] | null }>(() => ({ cardId, list: fresh() }));
    const [tick, setTick] = useState(0);
    const list = state.cardId === cardId ? state.list : fresh();
    useEffect(() => {
        if (!enabled || (list && tick === 0)) return;
        let live = true;
        mnemonicTop(cardId).then(
            (l) => {
                cache.set(cardId, { at: Date.now(), list: l });
                if (live) setState({ cardId, list: l });
            },
            () => undefined,
        );
        return () => {
            live = false;
        };
        // list is read once per card/tick on purpose
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cardId, enabled, tick]);
    const reload = useCallback(() => {
        resetMnemonics(cardId);
        setTick((t) => t + 1);
    }, [cardId]);
    return { list, reload };
}
