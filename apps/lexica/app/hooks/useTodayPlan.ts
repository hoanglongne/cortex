'use client';

import { useMemo, useState } from 'react';
import { useLexicaStore } from '../store/lexicaStore';
import { getDueCards } from '../lib/eloAlgorithm';
import { getCard, getPassages, getQuotes, isTooEasy, useContentVersion } from '../lib/content/repository';
import { readPassages } from '../lib/engagement/reading';
import { canGenerateReading } from '../lib/content/generated';
import { localDate } from '../lib/engagement/ghost';
import { extraNewLeft, learnSize, logFor, isLearnFirst, newWordsLeft, pickPassage, pickQuoteWord, pickSpeakWords, planToday, QUICK_REVIEW, REVIEW_CAP, reviewIds, SPEAK_WORDS, wordsToRead, type Stage, type TodayPlan } from '../lib/journey/today';
import { classWordsToRefresh, newClassWords, onlyClassWords } from '../lib/classes';
import { sceneForToday, type SceneKind } from '../lib/games/scenes';
import { newCardsLeft } from '../lib/journey/talkLeft';
import type { Passage } from '../lib/content/passages';

export interface TodayPicks {
    plan: TodayPlan;
    reviewIds: string[];
    /** Every due word, also those over the day's cap. */
    dueCount: number;
    /** Học opens the day, a short Ôn is offered after it. */
    learnFirst: boolean;
    /** Size of the Học stage (the pace, an extra round or a class lesson). */
    newLeft: number;
    /** 2+ in an extra round ("Học thêm"). */
    round: number;
    /** The listening scene of the Nghe stage. */
    scene: SceneKind;
    passage: Passage | null;
    /** Words to ask the API to write a passage around, when no ready-made one has them. */
    generate: string[] | null;
    /** Stands in for the written passage when it cannot be written. */
    fallback: Passage | null;
    quoteWord: string | null;
    speakIds: string[];
    learnedToday: string[];
}

/**
 * What today's session holds right now: the plan for the Today card and the
 * words, passage or quote each stage would use. Recomputed as progress moves.
 */
export function useTodayPlan(): TodayPicks {
    const version = useContentVersion();
    const cardProgress = useLexicaStore((s) => s.cardProgress);
    const allJourneys = useLexicaStore((s) => s.journeys);
    // Phrases dropped as too easy are not read about or said aloud again.
    const journeys = useMemo(() => Object.fromEntries(Object.entries(allJourneys).filter(([id]) => !isTooEasy(id))), [allJourneys]);
    const spokenAt = useLexicaStore((s) => s.spokenAt);
    const knownWords = useLexicaStore((s) => s.knownWords);
    const todayLog = useLexicaStore((s) => s.todayLog);
    const daysDone = useLexicaStore((s) => s.daysDone);
    const path = useLexicaStore((s) => s.path);
    const dailyGoal = useLexicaStore((s) => s.dailyGoal);
    const [now] = useState(() => Date.now());
    const todayLearned = useLexicaStore((s) => s.todayLearnedWords);
    const usuallyLearnFirst = useLexicaStore((s) => s.learnFirst);
    const lastReset = useLexicaStore((s) => s.lastLearnedWordsReset);
    const [read] = useState(() => (typeof window === 'undefined' ? new Set<string>() : readPassages()));

    return useMemo(() => {
        void version;
        const today = localDate();
        const learnedToday = lastReset === today ? [...todayLearned] : [];
        const log = logFor(todayLog, today);
        const round = log?.round ?? 1;
        // Class words the learner had before the lesson come back in Ôn once, so the lesson counts.
        const refresh = classWordsToRefresh(journeys, cardProgress);
        const due = [...new Set([...refresh, ...getDueCards(cardProgress).map((p) => p.cardId)])];
        const firstSession = daysDone.length === 0 && Object.keys(allJourneys).length === 0;
        const paceLeft =
            round > 1
                ? extraNewLeft(learnedToday.length, log?.learnedAtStart ?? 0)
                : newWordsLeft({ pace: path ? path.pace : dailyGoal, learnedToday: learnedToday.length, firstSession });
        const pending = newClassWords(cardProgress).length;
        const newLeft = learnSize({ newLeft: paceLeft, pending, onlyPending: onlyClassWords((id) => Boolean(cardProgress[id])).length, available: newCardsLeft(path?.branch ?? 'cert', cardProgress, knownWords) });
        // A lesson given after today's Ôn or Học opens that stage again (once).
        const again = new Set(log?.again ?? []);
        const reopen: Stage[] = [...(refresh.length > 0 && !again.has('review') ? ['review' as const] : []), ...(pending > 0 && !again.has('learn') ? ['learn' as const] : [])];

        // Đọc: always about the learner's own words, never an unrelated text.
        // 1. a ready-made passage with at least two of today's words;
        // 2. else a passage written on demand around today's words;
        // 3. else a ready-made passage with some words they know, or a quote.
        const wantDialogue = path?.branch === 'talk';
        const prefer = (p: Passage) => (p.kind === 'dialogue') === wantDialogue;
        const wordOf = (id: string) => getCard(id)?.word;
        // Words studied today: remembered ones first (from the journeys too, since the day's list
        // resets with energy), then new words marked "Chưa nhớ", which a reading helps most.
        const startOfDay = new Date(now).setHours(0, 0, 0, 0);
        const understoodToday = Object.keys(journeys).filter((id) => journeys[id].understoodAt >= startOfDay);
        const studiedToday = Object.values(cardProgress)
            .filter((p) => p.lastReviewedAt >= startOfDay && !journeys[p.cardId])
            .map((p) => p.cardId);
        const todayIds = [...new Set([...learnedToday, ...understoodToday, ...studiedToday])];
        const pick = pickPassage(getPassages(), journeys, read, { prefer, today: todayIds, wordOf });
        const toWrite = wordsToRead(journeys, todayIds, wordOf);
        let passage: Passage | null = null;
        let generate: string[] | null = null;
        if (pick && pick.today >= 2) passage = pick.passage;
        else if (canGenerateReading() && toWrite.length >= 2) generate = toWrite;
        else if (pick) passage = pick.passage;
        // If writing fails (offline), a ready-made passage with known words, or a quote, stands in.
        const fallback = generate && pick ? pick.passage : null;
        const quoteWord = passage ? null : pickQuoteWord(journeys, (id) => getQuotes(id).length > 0);
        const spokenToday = (id: string) => (spokenAt[id] ?? 0) >= startOfDay;
        const toSpeak = pickSpeakWords(journeys, learnedToday, undefined, spokenToday);
        // Nothing remembered yet (a hard first day): say the words met today, never an empty stage.
        const speakIds = toSpeak.length > 0 ? toSpeak : studiedToday.filter((id) => getCard(id) && !isTooEasy(id) && !spokenToday(id)).slice(0, SPEAK_WORDS);
        const learnFirst = isLearnFirst(log, usuallyLearnFirst);
        const plan = planToday({
            log,
            learnFirst: usuallyLearnFirst,
            dueCount: due.length,
            reopen,
            newLeft,
            learnedThisRound: Math.max(0, learnedToday.length - (round > 1 ? (log?.learnedAtStart ?? 0) : 0)),
            // The first session stays short: listening joins from the second day.
            canListen: daysDone.some((d) => d !== today),
            // Before the Học stage, today's words do not exist yet: a passage can be written once they do.
            canRead: Boolean(passage || generate || quoteWord || (canGenerateReading() && newLeft >= 2)),
            speakCount: speakIds.length || (newLeft > 0 && !log?.done.includes('learn') ? 1 : 0),
        });
        return { plan, reviewIds: reviewIds(due, learnFirst ? QUICK_REVIEW : REVIEW_CAP), dueCount: due.length, learnFirst, newLeft, round, scene: sceneForToday(path?.branch ?? null, daysDone.length), passage, generate, fallback, quoteWord, speakIds, learnedToday };
    }, [version, cardProgress, journeys, allJourneys, spokenAt, knownWords, todayLog, daysDone, path, dailyGoal, todayLearned, lastReset, read, now, usuallyLearnFirst]);
}
