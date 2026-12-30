/**
 * "Hôm nay" (docs/LEXICA_DIRECTION.md): one button runs five stages in
 * order (the learner may put Học before Ôn), each one moving words along a step. Ôn → Nhớ, Học → Hiểu,
 * Nghe and Đọc → Gặp, Nói → Dùng. A stage with nothing to do is skipped. Pure
 * functions, unit tested; the store keeps the day's log.
 */
import type { Passage } from '../content/passages';
import { stepOf, wordsAt, type Journeys, type StepCounts } from './steps';

export type Stage = 'review' | 'learn' | 'listen' | 'read' | 'speak';

export const STAGES: readonly Stage[] = ['review', 'learn', 'listen', 'read', 'speak'];

export const STAGE_LABEL: Record<Stage, string> = { review: 'Ôn', learn: 'Học', listen: 'Nghe', read: 'Đọc', speak: 'Nói' };
export const STAGE_TITLE: Record<Stage, string> = {
    review: 'Ôn từ đến hạn',
    learn: 'Học từ mới',
    listen: 'Nghe một chuyện ngắn',
    read: 'Đọc một đoạn ngắn',
    speak: 'Nói thành tiếng',
};
/** Rough minutes, shown on the Today card. */
export const STAGE_MINUTES: Record<Stage, number> = { review: 3, learn: 4, listen: 2, read: 2, speak: 2 };

/** At most this many due words in the Ôn stage (about 3 minutes). */
export const REVIEW_CAP = 12;
/** Due words offered after Học when the learner chose new words first: about a minute, easy to say yes to. */
export const QUICK_REVIEW = 5;
/** From this many due words, new ones pile onto a debt: Home says so, without closing the door. */
export const REVIEW_DEBT = 30;
/** Words in the Nói stage. */
export const SPEAK_WORDS = 3;
/** New words in the very first session. */
export const FIRST_SESSION_WORDS = 5;
/** New words in an extra round ("Học thêm") after the day's session. */
export const EXTRA_WORDS = 10;

export interface TodayLog {
    /** Local date the log belongs to. */
    date: string;
    done: Stage[];
    /** Step counts when the day's session started, for the recap. */
    start: StepCounts;
    /** 1 for the day's session, 2+ for each extra round ("Học thêm"). */
    round?: number;
    /** Words learned today when this round started: an extra round counts its own. */
    learnedAtStart?: number;
    /** Stages run again today because a class gave new words (each at most once). */
    again?: Stage[];
    /** Which of Ôn and Học opens the day, when the learner chose it for today. */
    first?: FirstStage;
    /** "Để mai": today's review was put off. Its words stay due. */
    reviewLater?: boolean;
}

export type FirstStage = 'review' | 'learn';

export type StageStatus = 'done' | 'todo' | 'empty';

export interface TodayPlan {
    stages: { stage: Stage; status: StageStatus; size: number }[];
    /** The stage to run next, or null when the day is complete. */
    next: Stage | null;
    complete: boolean;
    minutes: number;
}

/** Today's log, or null when it belongs to another day. */
export function logFor(log: TodayLog | null | undefined, date: string): TodayLog | null {
    return log && log.date === date ? log : null;
}

export function planToday(input: {
    log: TodayLog | null;
    dueCount: number;
    newLeft: number;
    /** Whether a listening scene is offered (not in the very first session). */
    canListen?: boolean;
    canRead: boolean;
    speakCount: number;
    /** Stages to run again although done (a class lesson arrived after them). */
    reopen?: readonly Stage[];
    /** New words learned in this round of the day. */
    learnedThisRound?: number;
    /** The learner's usual order (Cài đặt); today's own choice in the log wins. */
    learnFirst?: boolean;
}): TodayPlan {
    const learnFirst = isLearnFirst(input.log, input.learnFirst);
    const size: Record<Stage, number> = {
        review: input.log?.reviewLater ? 0 : Math.min(learnFirst ? QUICK_REVIEW : REVIEW_CAP, input.dueCount),
        learn: Math.max(0, input.newLeft),
        listen: input.canListen ? 1 : 0,
        read: input.canRead ? 1 : 0,
        speak: Math.min(SPEAK_WORDS, input.speakCount),
    };
    const done = new Set(input.log?.done ?? []);
    for (const stage of input.reopen ?? []) done.delete(stage);
    // "Học thêm" is for more words: the day's review was done in round 1, it does not come back first
    if ((input.log?.round ?? 1) > 1 && !(input.reopen ?? []).includes('review')) done.add('review');
    // One scene a day: an extra round is for words, and a session already past Đọc or Nói does not go back.
    if (size.listen > 0 && (done.has('read') || done.has('speak') || (input.log?.round ?? 1) > 1)) done.add('listen');
    // Learning the day's words uses them up: Học with no words left but words learned this round is
    // done (even if the stage was never closed, say after a reload), not "empty".
    if (!done.has('learn') && size.learn === 0 && (input.learnedThisRound ?? 0) > 0 && !(input.reopen ?? []).includes('learn')) done.add('learn');
    const order: readonly Stage[] = learnFirst ? ['learn', 'review', 'listen', 'read', 'speak'] : STAGES;
    const stages = order.map((stage) => ({
        stage,
        size: size[stage],
        status: (done.has(stage) ? 'done' : size[stage] > 0 ? 'todo' : 'empty') as StageStatus,
    }));
    const next = stages.find((s) => s.status === 'todo')?.stage ?? null;
    const minutes = stages.filter((s) => s.status === 'todo').reduce((m, s) => m + STAGE_MINUTES[s.stage], 0);
    return { stages, next, complete: next === null, minutes };
}

export const isLearnFirst = (log: TodayLog | null, usual = false): boolean => (log?.first ? log.first === 'learn' : usual);

/**
 * New words left for today: the pace minus words already learned today.
 * The first session ever is kept short.
 */
export function newWordsLeft(input: { pace: number; learnedToday: number; firstSession: boolean }): number {
    const target = input.firstSession ? Math.min(FIRST_SESSION_WORDS, input.pace) : input.pace;
    return Math.max(0, target - input.learnedToday);
}

/** New words left in an extra round: EXTRA_WORDS, minus the words learned since it started. */
export function extraNewLeft(learnedToday: number, learnedAtStart: number): number {
    return Math.max(0, EXTRA_WORDS - Math.max(0, learnedToday - learnedAtStart));
}

/**
 * The Học stage's size with class lessons:
 * - a lesson in "only" mode not learned yet is the whole stage (fewer words
 *   than the pace means a shorter stage, never other words among the teacher's);
 * - lesson words still new to the learner open a stage of their own when the
 *   day's pace is already reached (a lesson given after today's session);
 * - otherwise the pace; mixed lessons are dealt first within it.
 */
export function learnSize(input: { newLeft: number; pending: number; onlyPending: number; /** New words the branch still has: never promise more. */ available?: number }): number {
    const size = wantedSize(input);
    return input.available === undefined ? size : Math.min(size, Math.max(input.available, input.pending, input.onlyPending));
}

function wantedSize(input: { newLeft: number; pending: number; onlyPending: number }): number {
    if (input.onlyPending > 0) return input.newLeft > 0 ? Math.min(input.onlyPending, input.newLeft) : input.onlyPending;
    if (input.newLeft === 0 && input.pending > 0) return Math.min(input.pending, EXTRA_WORDS);
    return input.newLeft;
}

/**
 * The passage for the Đọc stage: the one with the most words the learner
 * understands but has not met in English yet (remembered words count more),
 * unread first. Null when no passage has such a word.
 */
export function pickPassage<T extends Pick<Passage, 'id' | 'newWords' | 'words'> & { kind?: string }>(
    passages: readonly T[],
    journeys: Journeys,
    read: ReadonlySet<string>,
    opts: {
        prefer?: (p: T) => boolean;
        /** Words learned today (card ids); they count most. */
        today?: readonly string[];
        /** The word of a card, so two cards of the same word ("believe") match. Defaults to the id. */
        wordOf?: (cardId: string) => string | undefined;
    } = {},
): { passage: T; today: number; known: number } | null {
    const wordOf = (id: string) => (opts.wordOf?.(id) ?? id).toLowerCase();
    const step = new Map<string, number>();
    for (const [id, j] of Object.entries(journeys)) {
        const s = stepOf(j) === 'nho' ? 3 : stepOf(j) === 'hieu' ? 1 : 0;
        if (s > (step.get(wordOf(id)) ?? 0)) step.set(wordOf(id), s);
    }
    const todayWords = new Set((opts.today ?? []).map(wordOf));
    let best: { passage: T; score: number; today: number; known: number } | null = null;
    for (const p of passages) {
        let score = 0;
        let today = 0;
        let known = 0;
        for (const w of new Set([...p.newWords, ...p.words].map(wordOf))) {
            const s = step.get(w) ?? 0;
            if (s > 0) known++;
            if (todayWords.has(w)) {
                today++;
                score += 5;
            } else score += s;
        }
        if (score === 0) continue;
        if (read.has(p.id)) score -= 100;
        if (opts.prefer && !opts.prefer(p)) score -= 50;
        if (!best || score > best.score) best = { passage: p, score, today, known };
    }
    return best ? { passage: best.passage, today: best.today, known: best.known } : null;
}

/**
 * Words for a passage written on demand: today's new words first, then
 * remembered words not met in English yet. One card per word, at most `n`.
 */
export function wordsToRead(journeys: Journeys, learnedToday: readonly string[], wordOf: (cardId: string) => string | undefined, n = 5): string[] {
    const out: string[] = [];
    const seen = new Set<string>();
    for (const id of [...learnedToday, ...wordsAt(journeys, 'nho')]) {
        const w = wordOf(id)?.toLowerCase();
        if (!w || seen.has(w) || journeys[id]?.metAt) continue;
        seen.add(w);
        out.push(id);
        if (out.length >= n) break;
    }
    return out;
}

/** A word to meet in a quote when no passage fits: understood, not met, with a quote. */
export function pickQuoteWord(journeys: Journeys, hasQuote: (cardId: string) => boolean): string | null {
    return [...wordsAt(journeys, 'nho'), ...wordsAt(journeys, 'hieu')].find(hasQuote) ?? null;
}

/**
 * Words for the Nói stage: met but not said yet, then today's new words, then
 * remembered ones. Words already practised today (`spokenToday`) wait, so an
 * extra round does not repeat the same three.
 */
export function pickSpeakWords(journeys: Journeys, learnedToday: readonly string[], n = SPEAK_WORDS, spokenToday: (id: string) => boolean = () => false): string[] {
    const out: string[] = [];
    for (const id of [...wordsAt(journeys, 'gap'), ...learnedToday, ...wordsAt(journeys, 'nho'), ...wordsAt(journeys, 'hieu')]) {
        if (out.length >= n) break;
        if (!out.includes(id) && journeys[id] && !journeys[id].usedAt && !spokenToday(id)) out.push(id);
    }
    return out;
}

/** Due words for the Ôn stage, in the order getDueCards gives them. */
export function reviewIds(dueIds: readonly string[], cap = REVIEW_CAP): string[] {
    return dueIds.slice(0, cap);
}

/** "Còn 3 chặng · ~9 phút" */
export function planLine(plan: TodayPlan): string {
    const left = plan.stages.filter((s) => s.status === 'todo').length;
    if (plan.complete) return 'Xong hôm nay';
    return `Còn ${left} chặng · ~${plan.minutes} phút`;
}

export function stepDelta(now: StepCounts, start: StepCounts): StepCounts {
    return {
        hieu: Math.max(0, now.hieu - start.hieu),
        nho: Math.max(0, now.nho - start.nho),
        gap: Math.max(0, now.gap - start.gap),
        dung: Math.max(0, now.dung - start.dung),
    };
}
