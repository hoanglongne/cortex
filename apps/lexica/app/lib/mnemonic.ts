/**
 * "Mẹo nhớ của người học" (issue #282, supabase/migrations/0016_buddy_mnemonics.sql).
 * A learner writes one short memory trick for a word; others press "Giúp mình"
 * when it helps; the most helpful show on the word's card. Authors are never
 * shown. This file: the calls and the pure parts. Unit tested.
 */
import { getSupabaseClient } from './supabase';

export const MNEMONIC_MIN = 6;
export const MNEMONIC_MAX = 120;

export interface Mnemonic {
    id: string;
    body: string;
    created_at: string;
    helpful: number;
    voted: boolean;
    mine: boolean;
}

const MESSAGES: Record<string, string> = {
    'mnemonic length': `Viết từ ${MNEMONIC_MIN} đến ${MNEMONIC_MAX} chữ.`,
    'no links': 'Không gửi đường dẫn, email hay số điện thoại.',
    'bad words': 'Có từ không phù hợp. Viết lại nhẹ nhàng hơn nhé.',
    'too repetitive': 'Câu này lặp chữ quá. Viết lại cho rõ nhé.',
    'too many mnemonics': 'Hôm nay bạn đã viết 10 mẹo rồi. Mai viết tiếp nhé.',
    'mnemonic paused': 'Tạm dừng viết mẹo vì có mẹo bị báo cáo.',
    'no such mnemonic': 'Không thấy mẹo này.',
};
export function mnemonicMessage(raw: string): string {
    const key = Object.keys(MESSAGES).find((k) => raw.includes(k));
    return key ? MESSAGES[key] : raw;
}

async function rpc<T>(name: string, args?: Record<string, unknown>): Promise<T> {
    const client = getSupabaseClient();
    if (!client) throw new Error('Cần đăng nhập và có mạng.');
    const { data, error } = await client.rpc(name, args);
    if (error) throw new Error(mnemonicMessage(error.message));
    return data as T;
}

export const mnemonicTop = (card: string) => rpc<Mnemonic[]>('mnemonic_top', { p_card: card });
export const mnemonicAdd = (card: string, text: string) => rpc<{ id: string }>('mnemonic_add', { p_card: card, p_text: text });
export const mnemonicVote = (id: string, on: boolean) => rpc<{ ok: boolean }>('mnemonic_vote', { p_id: id, p_on: on });
export const mnemonicReport = (id: string) => rpc<{ ok: boolean }>('mnemonic_report', { p_id: id });
export const mnemonicDelete = (id: string) => rpc<{ ok: boolean }>('mnemonic_delete', { p_id: id });

export const cleanMnemonic = (s: string) => s.replace(/\s+/g, ' ').trim();

/** Why the text cannot be sent yet, or null (the server checks again and also filters bad words). */
export function mnemonicProblem(s: string): string | null {
    const t = cleanMnemonic(s);
    if (/(https?:|www\.|\.com|\.vn|\.net|\.org|@)/i.test(t) || /\d[\d .-]{7,}\d/.test(t)) return MESSAGES['no links'];
    if (t.length > MNEMONIC_MAX) return MESSAGES['mnemonic length'];
    return null;
}
export const mnemonicReady = (s: string) => {
    const t = cleanMnemonic(s);
    return t.length >= MNEMONIC_MIN && t.length <= MNEMONIC_MAX && mnemonicProblem(s) === null;
};

/** The trick to show: someone else's most helpful one, else mine. */
export function pickMnemonic(list: readonly Mnemonic[]): Mnemonic | null {
    return list.find((m) => !m.mine) ?? list[0] ?? null;
}
