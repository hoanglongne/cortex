/**
 * "Giải thích cho bạn" (issue #281, supabase/migrations/0012_buddy_features.sql).
 * When a buddy keeps missing a word I already know, I am invited to write one
 * short sentence that explains it (learning by teaching); they see it on the
 * word at their next review and say whether it helped. This file: the calls
 * and the pure parts (who to invite on which word, the text check). Unit tested.
 */
import { getSupabaseClient } from './supabase';

export const EXPLAIN_MIN = 8;
export const EXPLAIN_MAX = 140;
/** Prompts shown at once, so the inbox does not turn into homework. */
export const PROMPT_MAX = 2;

export interface ExplainReceived {
    id: string;
    from_name: string | null;
    card_id: string;
    body: string;
    created_at: string;
    helpful: boolean | null;
}
export interface ExplainSent {
    id: string;
    to_name: string | null;
    card_id: string;
    created_at: string;
    helpful: boolean | null;
}
export interface ExplainBox {
    received: ExplainReceived[];
    sent: ExplainSent[];
}

const MESSAGES: Record<string, string> = {
    'not buddies': 'Chỉ làm được với bạn học của mình.',
    'explain length': `Viết từ ${EXPLAIN_MIN} đến ${EXPLAIN_MAX} chữ.`,
    'no links': 'Không gửi đường dẫn, email hay số điện thoại.',
    'bad words': 'Có từ không phù hợp. Viết lại nhẹ nhàng hơn nhé.',
    'too repetitive': 'Câu này lặp chữ quá. Viết lại cho rõ nhé.',
    'not hard for them': 'Từ này bạn ấy chưa gặp khó.',
    'explained already': 'Tuần này bạn đã giải thích từ này rồi.',
    'too many explains': 'Hôm nay bạn đã gửi 5 lời giải thích rồi. Mai gửi tiếp nhé.',
    'explain paused': 'Tạm dừng gửi giải thích vì có lời bị báo cáo.',
    'no such explain': 'Không thấy lời giải thích này.',
};
export function explainMessage(raw: string): string {
    const key = Object.keys(MESSAGES).find((k) => raw.includes(k));
    return key ? MESSAGES[key] : raw;
}

async function rpc<T>(name: string, args?: Record<string, unknown>): Promise<T> {
    const client = getSupabaseClient();
    if (!client) throw new Error('Cần đăng nhập và có mạng.');
    const { data, error } = await client.rpc(name, args);
    if (error) throw new Error(explainMessage(error.message));
    return data as T;
}

export const buddyHardSet = (words: string[]) => rpc<{ ok: boolean }>('buddy_hard_set', { p_words: words.slice(0, 20) });
export const buddyHardGet = (buddy: string) => rpc<string[]>('buddy_hard_get', { p_buddy: buddy });
export const explainSend = (to: string, card: string, text: string) => rpc<{ id: string }>('explain_send', { p_to: to, p_card: card, p_text: text });
export const explainInbox = () => rpc<ExplainBox>('explain_inbox');
export const explainRate = (id: string, helpful: boolean) => rpc<{ ok: boolean }>('explain_rate', { p_id: id, p_helpful: helpful });
export const explainReport = (id: string) => rpc<{ ok: boolean }>('explain_report', { p_id: id });

// ── pure parts ──────────────────────────────────────────────────────────

/** The text as it will be sent: spaces collapsed, trimmed. */
export const cleanExplain = (s: string) => s.replace(/\s+/g, ' ').trim();

/** Why the text cannot be sent yet, or null (the server checks again and also filters bad words). */
export function explainProblem(s: string): string | null {
    const t = cleanExplain(s);
    if (/(https?:|www\.|\.com|\.vn|\.net|\.org|@)/i.test(t) || /\d[\d .-]{7,}\d/.test(t)) return MESSAGES['no links'];
    if (t.length < EXPLAIN_MIN) return null; // not yet: no scolding while typing
    if (t.length > EXPLAIN_MAX) return MESSAGES['explain length'];
    return null;
}
export const explainReady = (s: string) => {
    const t = cleanExplain(s);
    return t.length >= EXPLAIN_MIN && t.length <= EXPLAIN_MAX && explainProblem(s) === null;
};

/**
 * Words to invite me to explain to one buddy: the words they keep missing
 * that I know well myself (understood, and not hard for me), not skipped
 * today, at most `max`. `skipped` maps a card id to the date I skipped it.
 */
export function explainCandidates(buddyHard: readonly string[], iKnow: readonly string[], myHard: ReadonlySet<string>, skipped: Record<string, string>, today: string, max = 1): string[] {
    const know = new Set(iKnow);
    return buddyHard.filter((id) => know.has(id) && !myHard.has(id) && skipped[id] !== today).slice(0, max);
}

// ── words I skipped today ───────────────────────────────────────────────

const SKIP_KEY = 'lexica-explain-skip-v1';

export function readSkipped(): Record<string, string> {
    try {
        return JSON.parse(localStorage.getItem(SKIP_KEY) ?? '{}') as Record<string, string>;
    } catch {
        return {};
    }
}
export function skipToday(cardId: string, today: string): void {
    try {
        const kept = Object.fromEntries(Object.entries(readSkipped()).filter(([, d]) => d === today));
        localStorage.setItem(SKIP_KEY, JSON.stringify({ ...kept, [cardId]: today }));
    } catch {
        // Private mode: the prompt may come back, no harm.
    }
}

/** The newest explanation I received for a word, if any. */
export function explainFor(box: Pick<ExplainBox, 'received'> | null, cardId: string): ExplainReceived | null {
    return box?.received.find((r) => r.card_id === cardId) ?? null;
}
