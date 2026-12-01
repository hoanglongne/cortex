'use client';

import { useLexicaStore } from '../store/lexicaStore';
import { featureTier, studyDays, type Tier } from '../lib/tiers';

/** The learner's feature tier (lib/tiers.ts), with the numbers it comes from. */
export function useFeatureTier(): { tier: Tier; days: number; words: number } {
    const daysDone = useLexicaStore((s) => s.daysDone);
    const studyHistory = useLexicaStore((s) => s.studyHistory);
    const words = useLexicaStore((s) => s.learnedWords.size);
    const unlocked = useLexicaStore((s) => s.tierUnlocked);
    const days = studyDays(daysDone, studyHistory);
    return { tier: featureTier({ days, words, unlocked }), days, words };
}
