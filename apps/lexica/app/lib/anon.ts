/**
 * "Bạn học ẩn danh" (issue #280, supabase/migrations/0012_buddy_features.sql):
 * a learner with no buddy is paired with a stranger of a similar level. Each
 * sees only an alias; the other side is addressed by a handle that exists for
 * this pair only. No chat: quizzes and races. This file: the calls and the
 * pure parts (level from ELO, the lines of the card). Unit tested.
 */
import { getSupabaseClient } from './supabase';
import { ELO_CEIL, ELO_FLOOR } from './levels';

export interface AnonPair {
    id: string;
    /** Address them with this (never a real id). */
    partner: string;
    alias: string;
    my_alias: string;
    since: string;
    last_action_at: string | null;
}

export type AnonView = { state: 'off' } | { state: 'waiting'; level: number; since: string } | { state: 'paired'; level: number; pair: AnonPair };

const MESSAGES: Record<string, string> = {
    'already paired': 'Bạn đang có một bạn học ẩn danh rồi.',
    'too many pairs': 'Hôm nay bạn đã được ghép 5 lần rồi. Mai thử lại nhé.',
    'no pair': 'Bạn chưa có bạn học ẩn danh nào.',
};
export function anonMessage(raw: string): string {
    const key = Object.keys(MESSAGES).find((k) => raw.includes(k));
    return key ? MESSAGES[key] : raw;
}

async function rpc<T>(name: string, args?: Record<string, unknown>): Promise<T> {
    const client = getSupabaseClient();
    if (!client) throw new Error('Cần đăng nhập và có mạng.');
    const { data, error } = await client.rpc(name, args);
    if (error) throw new Error(anonMessage(error.message));
    return data as T;
}

export const anonStatus = () => rpc<AnonView>('anon_status');
export const anonJoin = (level: number) => rpc<AnonView>('anon_join', { p_level: level });
export const anonLeave = () => rpc<AnonView>('anon_leave');
export const anonReport = (reason: string) => rpc<AnonView>('anon_report', { p_reason: reason });

// ── pure parts ──────────────────────────────────────────────────────────

/** 1 to 6 from the ELO scale (800 to 1500), so two learners within one step are close enough to pair. */
export function eloToLevel(elo: number): number {
    const t = (Math.min(ELO_CEIL, Math.max(ELO_FLOOR, elo)) - ELO_FLOOR) / (ELO_CEIL - ELO_FLOOR);
    return Math.min(6, 1 + Math.floor(t * 6));
}

const DAY = 24 * 60 * 60 * 1000;
export const IDLE_DAYS = 7;

/** "Hoạt động gần nhất: hôm nay / 3 ngày trước", and a warning when the pair is close to dissolving. */
export function pairActivity(pair: Pick<AnonPair, 'since' | 'last_action_at'>, now: number): { text: string; warn: boolean } {
    const last = Date.parse(pair.last_action_at ?? pair.since);
    const days = Math.max(0, Math.floor((now - last) / DAY));
    const left = IDLE_DAYS - days;
    const when = pair.last_action_at ? (days === 0 ? 'hôm nay' : `${days} ngày trước`) : 'chưa có';
    return left <= 2 ? { text: `Chưa đố hay đua nhau (${when}). Còn ${Math.max(left, 1)} ngày nữa là cặp này tự rã.`, warn: true } : { text: `Hoạt động gần nhất: ${when}.`, warn: false };
}

/** The pair as a person the quiz and race pickers know. */
export const asPartner = (pair: Pick<AnonPair, 'partner' | 'alias'>) => ({ id: pair.partner, name: pair.alias });
