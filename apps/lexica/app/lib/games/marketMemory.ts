/**
 * Chợ Đêm (#220, P2): what the stall remembers between nights (regulars'
 * affinity and the words they are owed, the shared daily results), and the
 * calls for the daily board among study buddies
 * (supabase/migrations/0014_market_daily.sql).
 *
 * The memory is kept on the device: it is a game nicety, and losing it only
 * means the regulars meet you afresh.
 */
import { getSupabaseClient } from '../supabase';
import { emptyMemory, REGULAR_IDS, type MarketMemory } from './market';

const KEY = 'lexica-market';

export function loadMemory(): MarketMemory {
    try {
        const m = JSON.parse(localStorage.getItem(KEY) ?? 'null') as MarketMemory | null;
        if (!m || m.v !== 1 || typeof m.regulars !== 'object' || typeof m.daily !== 'object') return emptyMemory();
        // Only known regulars, with sane values.
        const regulars: MarketMemory['regulars'] = {};
        for (const id of REGULAR_IDS) {
            const r = m.regulars[id];
            if (r && Number.isFinite(r.affinity) && Array.isArray(r.owed)) regulars[id] = { affinity: r.affinity, owed: r.owed.filter((c) => typeof c === 'string'), visits: Number(r.visits) || 0 };
        }
        return { v: 1, regulars, nights: Number(m.nights) || 0, daily: m.daily };
    } catch {
        return emptyMemory();
    }
}

export function saveMemory(m: MarketMemory): void {
    try {
        localStorage.setItem(KEY, JSON.stringify(m));
    } catch {
        // Private mode or full storage: the regulars forget, nothing else breaks.
    }
}

// ── The daily board ────────────────────────────────────────────────────

export interface DailyRow {
    /** null for me. */
    id: string | null;
    name: string;
    score: number;
    sessions: number;
    me: boolean;
}

async function rpc<T>(name: string, args?: Record<string, unknown>): Promise<T> {
    const client = getSupabaseClient();
    if (!client) throw new Error('offline');
    const { data, error } = await client.rpc(name, args);
    if (error) throw new Error(error.message);
    return data as T;
}

/** Sends the first result of the day; later ones are ignored by the server. */
export const submitDaily = (day: string, score: number, sessions: number) =>
    rpc<{ ok: boolean; counted: boolean }>('market_daily_submit', { p_day: day, p_score: Math.max(0, Math.round(score)), p_sessions: sessions });

/** My result and my buddies' for a day, best first. */
export const dailyBoard = (day: string) => rpc<DailyRow[]>('market_daily_board', { p_day: day });
