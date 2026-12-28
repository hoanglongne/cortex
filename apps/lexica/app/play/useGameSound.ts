'use client';

import { useEffect, useRef } from 'react';
import { useSoundEffects } from '../hooks/useSoundEffects';
import { useLexicaStore } from '../store/lexicaStore';
import { HAPTIC, vibrate } from '../lib/engagement/haptics';
import { noteAnswers } from '../lib/games/session';
import type { GameAnswer } from '../lib/games/rounds';

/**
 * A short tone and a light buzz after each answer of a game (right: up, wrong: down).
 * Follows the sound switch in Settings, so one setting silences it all. The answers
 * are also noted for the session, so leaving mid-game keeps them.
 */
export function useAnswerSound(answers: readonly GameAnswer[]) {
    const { quizCorrect, quizWrong } = useSoundEffects();
    const enabled = useLexicaStore((s) => s.soundEnabled);
    const seen = useRef(answers.length);
    useEffect(() => noteAnswers(answers), [answers]);
    useEffect(() => {
        if (answers.length <= seen.current) {
            seen.current = answers.length; // a new round starts from zero
            return;
        }
        seen.current = answers.length;
        const right = answers[answers.length - 1].correct;
        if (right) quizCorrect();
        else quizWrong();
        vibrate(right ? HAPTIC.known : HAPTIC.unknown, enabled);
    }, [answers, quizCorrect, quizWrong, enabled]);
}

/** The same tones for games that count hits and misses instead of listing answers. */
export function useTallySound(good: number, bad: number) {
    const { quizCorrect, quizWrong } = useSoundEffects();
    const enabled = useLexicaStore((s) => s.soundEnabled);
    const last = useRef({ good, bad });
    useEffect(() => {
        const was = last.current;
        last.current = { good, bad };
        if (good > was.good) {
            quizCorrect();
            vibrate(HAPTIC.known, enabled);
        } else if (bad > was.bad) {
            quizWrong();
            vibrate(HAPTIC.unknown, enabled);
        }
    }, [good, bad, quizCorrect, quizWrong, enabled]);
}
