'use client';

import { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLexicaStore } from '../store/lexicaStore';
import { upsertDailyActivity } from '../lib/buddy';
import { buddyDueSet, buddyWordsSet } from '../lib/buddySocial';
import { dueSoon, sameIds } from '../lib/buddyDue';
import { buddyHardSet } from '../lib/explain';
import { hardWords } from '../lib/engagement/hard';
import { syncSynapsePhrases } from '../lib/synapseSync';
import { localDate } from '../lib/engagement/ghost';

/**
 * Sync daily activity lên Supabase mỗi khi store thay đổi, ở mọi trang
 * (components/BuddySync): buddies see today's progress without opening Buddy.
 * Debounce 5 giây để tránh spam request.
 * Chỉ chạy khi user đã đăng nhập.
 */
export function useActivitySync() {
    const { user } = useAuth();
    const dailyProgress = useLexicaStore(s => s.dailyProgress);
    const dailyGoal = useLexicaStore(s => s.dailyGoal);
    const currentStreak = useLexicaStore(s => s.currentStreak);
    const todayLearnedWords = useLexicaStore(s => s.todayLearnedWords);
    const daysDone = useLexicaStore(s => s.daysDone);

    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const queueCards = useLexicaStore(s => s.queueCards);
    const cardProgress = useLexicaStore(s => s.cardProgress);
    const sentDue = useRef<string[]>([]);
    const sentHard = useRef<string[]>([]);

    // The words due in the next 2 days, for a buddy who sets a quiz (#278). Sent when the list changes, at most once a minute.
    useEffect(() => {
        if (!user) return;
        const t = setTimeout(() => {
            const ids = dueSoon(cardProgress, Date.now());
            if (sameIds(ids, sentDue.current)) return;
            sentDue.current = ids;
            void buddyDueSet(ids).catch(() => { sentDue.current = []; });
        }, 60_000);
        const t2 = setTimeout(() => {
            // The words I keep missing, for a buddy who could explain them (#281)
            const hard = hardWords(cardProgress).map((p) => p.cardId).slice(0, 20);
            if (sameIds(hard, sentHard.current)) return;
            sentHard.current = hard;
            void buddyHardSet(hard).catch(() => { sentHard.current = []; });
        }, 61_000);
        return () => {
            clearTimeout(t);
            clearTimeout(t2);
        };
    }, [user, cardProgress]);

    // Phrases unlocked in Synapse join the Today queue, once a day
    useEffect(() => {
        if (!user) return;
        const t = setTimeout(() => void syncSynapsePhrases(queueCards), 4000);
        return () => clearTimeout(t);
    }, [user, queueCards]);

    useEffect(() => {
        if (!user) return;

        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            const wordsLearnedToday = todayLearnedWords instanceof Set
                ? todayLearnedWords.size
                : Object.keys(todayLearnedWords ?? {}).length;

            upsertDailyActivity({
                user_id: user.id,
                words_swiped: dailyProgress,
                words_learned_today: wordsLearnedToday,
                daily_goal: dailyGoal,
                // The day's goal: the Today session finished, or the day's cards swiped.
                goal_met: daysDone.includes(localDate()) || dailyProgress >= dailyGoal,
                streak: currentStreak,
            });
            // The card ids of today's words, for "Hôm nay bạn học gì" (buddies only; hidden when the learner chose so)
            const ids = todayLearnedWords instanceof Set ? [...todayLearnedWords] : Object.keys(todayLearnedWords ?? {});
            if (ids.length > 0) void buddyWordsSet(localDate(), ids).catch(() => undefined);
        }, 5000);

        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, [user, dailyProgress, dailyGoal, currentStreak, todayLearnedWords, daysDone]);
}
