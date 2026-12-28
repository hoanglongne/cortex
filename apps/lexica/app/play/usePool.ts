'use client';

import { useMemo } from 'react';
import { sm2Recall } from '../lib/learner/model';
import { useLexicaStore } from '../store/lexicaStore';
import { getAllCards, getCard, isTooEasy } from '../lib/content/repository';
import type { GameCard } from '../lib/games/rounds';

/** Words needed to play anything. */
export const MIN_WORDS = 6;

/**
 * The words I know as game cards, and the whole bank for wrong options. Each word
 * carries how close it is to being forgotten when the round starts (`need`), so
 * games ask more of the weak ones; a new `round` reads the schedule again.
 */
export function usePool(round = 0): { known: GameCard[]; bank: GameCard[] } {
    const learned = useLexicaStore((s) => s.learnedWords);
    return useMemo(() => {
        const progress = useLexicaStore.getState().cardProgress;
        const now = new Date().getTime();
        const need = (id: string) => {
            const p = progress[id];
            return p && p.nextReviewAt > p.lastReviewedAt ? 1 - Math.min(1, Math.max(0, sm2Recall(p.lastReviewedAt, p.nextReviewAt, now))) : 0.5;
        };
        const known = [...learned].filter((id) => !isTooEasy(id)).map((id) => getCard(id)).filter((c): c is NonNullable<ReturnType<typeof getCard>> => Boolean(c)).map((c) => ({ ...c, need: need(c.id) }));
        return { known, bank: [...getAllCards()] };
    }, [learned, round]); // eslint-disable-line react-hooks/exhaustive-deps
}
