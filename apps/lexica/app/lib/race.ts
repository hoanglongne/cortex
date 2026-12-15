/**
 * "Đua bản ghi" (issue #279, supabase/migrations/0012_buddy_features.sql). A
 * learner sends one of their review sessions (the questions they were asked
 * and when each was answered) to a buddy. The buddy plays the same questions
 * in their own time, watching the sender's progress run alongside; the server
 * keeps the answers and counts both. This file: the calls, and the pure parts
 * (turning a session into a race, where the sender was at a given time, the
 * list lines). Unit tested.
 */
import type { ArenaResult } from '@cortex/classroom';
import { getSupabaseClient } from './supabase';
import type { DuelQuestionInput } from './duels';

export const RACE_MIN = 5;
export const RACE_MAX = 10;
/** Seconds a receiver has for one question. */
export const RACE_SECONDS = 20;

export type RaceState = 'open' | 'expired' | 'done';
export type Timeline = [number, 0 | 1][];

export interface RaceListItem {
    id: string;
    created_at: string;
    expires_at: string;
    /** I sent it. */
    mine: boolean;
    with_id: string;
    with_name: string | null;
    state: RaceState;
    total: number;
    sender_correct: number;
    /** Only once the receiver finished. */
    receiver_correct: number | null;
}

export interface RaceQuestion {
    card_id?: string;
    kind: string;
    prompt: string;
    options: string[];
}

export interface RaceTake {
    id: string;
    expires_at: string;
    with_name: string | null;
    /** The sender's answers over time, to run alongside the receiver. */
    timeline: Timeline;
    questions: RaceQuestion[];
}

export interface RaceResult {
    id: string;
    with_name: string | null;
    sent_by_me: boolean;
    total: number;
    sender: { correct: number; ms: number; timeline: Timeline };
    receiver: { correct: number; ms: number; timeline: Timeline };
    winner: 'sender' | 'receiver' | 'tie';
    questions: (RaceQuestion & { answer: number })[];
}

const MESSAGES: Record<string, string> = {
    'not buddies': 'Chỉ gửi được cho bạn học của mình.',
    'too many races': 'Hôm nay bạn đã gửi 5 bản đua rồi. Mai gửi tiếp nhé.',
    'too many open races': 'Bạn ấy đang có 3 bản đua chưa chơi. Chờ bạn ấy chơi đã nhé.',
    'bad questions': 'Phiên này chưa đủ câu để đua (cần ít nhất 5 câu trắc nghiệm).',
    'race expired': 'Bản đua này đã hết hạn.',
    'no such race': 'Không thấy bản đua này.',
    'already finished': 'Bạn đã chơi bản này rồi.',
};
export function raceMessage(raw: string): string {
    const key = Object.keys(MESSAGES).find((k) => raw.includes(k));
    return key ? MESSAGES[key] : raw;
}

async function rpc<T>(name: string, args?: Record<string, unknown>): Promise<T> {
    const client = getSupabaseClient();
    if (!client) throw new Error('Cần đăng nhập và có mạng.');
    const { data, error } = await client.rpc(name, args);
    if (error) throw new Error(raceMessage(error.message));
    return data as T;
}

export const raceSend = (to: string, run: RaceRun) => rpc<{ id: string }>('race_send', { p_to: to, p_questions: run.questions, p_timeline: run.timeline });
export const raceInbox = () => rpc<RaceListItem[]>('race_inbox');
export const raceTake = (id: string) => rpc<RaceTake>('race_take', { p_race: id });
export const raceFinish = (id: string, choices: [number, number][]) => rpc<RaceResult>('race_finish', { p_race: id, p_choices: choices });
export const raceResult = (id: string) => rpc<RaceResult>('race_result', { p_race: id });

// ── pure parts ──────────────────────────────────────────────────────────

export interface RaceRun {
    questions: DuelQuestionInput[];
    timeline: Timeline;
}

/** One answered review question, as the session saw it. */
export interface LoggedAnswer {
    cardId: string;
    type: string;
    prompt: string;
    options: string[];
    /** The right answer's text. */
    answer: string;
    correct: boolean;
    /** Ms since the session started. */
    at: number;
}

const KIND: Record<string, DuelQuestionInput['kind']> = { 'word-to-meaning': 'meaning', 'fill-in': 'phrase' };

/**
 * A session as a race: its multiple-choice questions in the order they were
 * answered (typed and spoken ones cannot be replayed), 5 to 10 of them, each
 * with the time it was answered. Null when fewer than 5 qualify.
 */
export function raceFromLog(log: readonly LoggedAnswer[]): RaceRun | null {
    const questions: DuelQuestionInput[] = [];
    const timeline: Timeline = [];
    let last = 0;
    for (const a of log) {
        const kind = KIND[a.type];
        if (!kind || a.options.length < 2 || a.options.length > 4) continue;
        const at = a.options.findIndex((o) => o === a.answer);
        const distinct = new Set(a.options.map((o) => o.trim().toLowerCase())).size === a.options.length;
        if (at < 0 || !distinct || a.prompt.length > 200 || a.options.some((o) => o.length > 80)) continue;
        questions.push({ card_id: a.cardId, kind, prompt: a.prompt, options: a.options, answer: at });
        last = Math.min(Math.max(a.at, last), 1_800_000);
        timeline.push([last, a.correct ? 1 : 0]);
        if (questions.length === RACE_MAX) break;
    }
    return questions.length >= RACE_MIN ? { questions, timeline } : null;
}

/** How many the other side had right by `elapsedMs`. */
export function raceAt(timeline: Timeline, elapsedMs: number): number {
    let n = 0;
    for (const [t, ok] of timeline) {
        if (t > elapsedMs) break;
        n += ok;
    }
    return n;
}

/** Where I stand in a finished race: won, lost, tied, with my score and theirs. */
export function raceVerdict(r: RaceResult): { won: boolean | null; mine: number; theirs: number; myMs: number; theirMs: number } {
    const me = r.sent_by_me ? r.sender : r.receiver;
    const them = r.sent_by_me ? r.receiver : r.sender;
    const won = r.winner === 'tie' ? null : (r.winner === 'sender') === r.sent_by_me;
    return { won, mine: me.correct, theirs: them.correct, myMs: me.ms, theirMs: them.ms };
}

/** What the receiver's play changes in their own review: wrong words come back, right ones count as recalled. */
export function raceReview(r: RaceResult): ArenaResult {
    const mine = r.sent_by_me ? r.sender : r.receiver;
    return {
        room_id: `race:${r.id}`,
        seconds: 20,
        finished_at: new Date().toISOString(),
        answers: r.questions.map((q, i) => ({ card_id: q.card_id ?? '', correct: mine.timeline[i]?.[1] === 1, ms: 0 })).filter((a) => a.card_id),
    };
}

/** How many questions the other side had answered by `elapsedMs`, right or wrong: the pace, not the score. */
export function raceAnswered(timeline: Timeline, elapsedMs: number): number {
    return timeline.filter(([t]) => t <= elapsedMs).length;
}

/** "42,3 giây" for a time in ms. */
export const seconds = (ms: number) => `${(ms / 1000).toFixed(1).replace('.', ',')} giây`;
/** "1,2 giây": how far apart two times are, whoever was faster. */
export const msGap = (a: number, b: number) => seconds(Math.abs(a - b));

/** Where a race stands for me, in words for the list, and the next step. */
export function raceLine(r: RaceListItem, now: number): { text: string; action: 'play' | 'wait' | 'result' | 'none'; tone: 'accent' | 'muted' | 'warn' } {
    const hours = Math.max(1, Math.ceil((Date.parse(r.expires_at) - now) / 3_600_000));
    const who = r.with_name ?? 'bạn học';
    if (r.state === 'done') {
        const m = r.mine ? r.sender_correct : (r.receiver_correct ?? 0);
        const t = r.mine ? (r.receiver_correct ?? 0) : r.sender_correct;
        const verdict = m > t ? 'Bạn hơn' : m < t ? `${who} hơn` : 'Bằng nhau';
        return { text: `${verdict}: ${m}–${t}`, action: 'result', tone: m >= t ? 'accent' : 'muted' };
    }
    if (r.state === 'expired') return { text: r.mine ? `${who} không kịp chơi` : 'Hết hạn', action: 'none', tone: 'muted' };
    if (r.mine) return { text: `Đang chờ ${who} chơi · còn ${hours} giờ`, action: 'wait', tone: 'muted' };
    return { text: `${who} gửi bản đua ${r.sender_correct}/${r.total} câu đúng · còn ${hours} giờ`, action: 'play', tone: 'warn' };
}

/** Races waiting for me to play first, then open ones, then finished. */
export function sortRaces(list: readonly RaceListItem[]): RaceListItem[] {
    const rank = (r: RaceListItem) => (r.state === 'open' && !r.mine ? 0 : r.state === 'open' ? 1 : 2);
    return [...list].sort((a, b) => rank(a) - rank(b) || Date.parse(b.created_at) - Date.parse(a.created_at));
}

// ── the last session, kept on this device to send ───────────────────────

const KEY = 'lexica-race-last-v1';

interface Saved extends RaceRun {
    date: string;
}

/** Keeps the latest session that qualifies; one at a time. */
export function saveLastRace(run: RaceRun, date: string): void {
    try {
        localStorage.setItem(KEY, JSON.stringify({ ...run, date } satisfies Saved));
    } catch {
        // Private mode or full storage: racing is a nice-to-have.
    }
}

/** The saved session if it is from `date` (today), else null. */
export function loadLastRace(date: string): RaceRun | null {
    try {
        const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null;
        return s && s.date === date && Array.isArray(s.questions) && s.questions.length >= RACE_MIN ? { questions: s.questions, timeline: s.timeline } : null;
    } catch {
        return null;
    }
}
