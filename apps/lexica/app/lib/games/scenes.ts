/**
 * Which listening scene comes next, and what a finished one is worth (app/data/listenScenes.ts holds
 * the scenes, app/play/scenes the screens). Pure except the small on-device log at the end; unit tested.
 */
import { CHATS, MENU, ORDERS, TRIPS, type AirTrip, type ChatScene, type MenuItem, type Order, type Extra, type ScenePhrase } from '../../data/listenScenes';
import type { Branch } from '../journey/path';
import type { GameAnswer } from './rounds';

export type SceneKind = 'voice' | 'order' | 'airport';
export const SCENE_KINDS: readonly SceneKind[] = ['voice', 'order', 'airport'];
export const SCENE_NAME: Record<SceneKind, string> = { voice: 'Tin nhắn thoại', order: 'Ghi order', airport: 'Loa sân bay' };

/** Customers in one round of Ghi order. */
export const CUSTOMERS = 3;
export const FIRST_TRY = 15;
export const LATER_TRY = 5;

export interface SceneResult {
    /** Parts understood on the first try. */
    first: number;
    total: number;
    /** Deck phrases the scene turned on, right when understood on the first try. */
    answers: GameAnswer[];
    phrases: ScenePhrase[];
}

export const sceneScore = (r: Pick<SceneResult, 'first' | 'total'>): number => r.first * FIRST_TRY + (r.total - r.first) * LATER_TRY;

/** When each scene was last finished, by its key ("voice:dinner"). */
export type PlayedAt = Record<string, number>;
export const sceneKey = (kind: SceneKind, id: string): string => `${kind}:${id}`;

/**
 * Scenes in the order to play them: ones never played first (those with more of the learner's own
 * phrases ahead), then the ones played longest ago. Ties keep the written order, easy first.
 */
export function rankScenes<T extends { id: string }>(kind: SceneKind, scenes: readonly T[], played: PlayedAt, mine: (s: T) => number = () => 0): T[] {
    const at = (s: T) => played[sceneKey(kind, s.id)] ?? 0;
    return [...scenes].sort((a, b) => at(a) - at(b) || mine(b) - mine(a));
}

export function nextChat(played: PlayedAt, learned: (cardId: string) => boolean): ChatScene {
    return rankScenes('voice', CHATS, played, (s) => s.turns.filter((t) => t.phrase.card && learned(t.phrase.card)).length)[0];
}

/** Three orders from three different customers. */
export function nextOrders(played: PlayedAt): Order[] {
    const out: Order[] = [];
    for (const o of rankScenes('order', ORDERS, played)) if (out.length < CUSTOMERS && !out.some((x) => x.who === o.who)) out.push(o);
    return out;
}

export const nextTrip = (played: PlayedAt): AirTrip => rankScenes('airport', TRIPS, played)[0];

/**
 * The scene of today's Nghe stage. Giao tiếp gets a friend's voice messages; Chứng chỉ alternates
 * orders and announcements: numbers, times and changes of mind are what IELTS Listening part 1 asks.
 */
export function sceneForToday(branch: Branch | null, daysDone: number): SceneKind {
    if (branch === 'cert') return daysDone % 2 ? 'order' : 'airport';
    return 'voice';
}

/** The lines and boxes of the slip that do not match what was said. */
export function checkOrder(order: Order, counts: Partial<Record<MenuItem, number>>, extras: ReadonlySet<Extra>): { items: MenuItem[]; extras: Extra[] } {
    return {
        items: (Object.keys(MENU) as MenuItem[]).filter((i) => (counts[i] ?? 0) !== (order.want[i] ?? 0)),
        extras: order.extras.filter((e) => extras.has(e) !== order.with.includes(e)),
    };
}

/** Splits a line around the pieces to highlight. */
export function highlight(text: string, marks: readonly string[]): { text: string; on: boolean }[] {
    let parts = [{ text, on: false }];
    for (const m of marks) {
        parts = parts.flatMap((p) => {
            const at = p.on ? -1 : p.text.indexOf(m);
            if (at < 0) return [p];
            return [{ text: p.text.slice(0, at), on: false }, { text: m, on: true }, { text: p.text.slice(at + m.length), on: false }].filter((x) => x.text);
        });
    }
    return parts;
}

const KEY = 'lexica-scenes-played';

export function readPlayed(): PlayedAt {
    try {
        const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
        return raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as PlayedAt) : {};
    } catch {
        return {};
    }
}

export function markPlayed(kind: SceneKind, ids: readonly string[], now = Date.now()): void {
    try {
        localStorage.setItem(KEY, JSON.stringify({ ...readPlayed(), ...Object.fromEntries(ids.map((id) => [sceneKey(kind, id), now])) }));
    } catch {
        // Storage full or off: the same scene may come back sooner
    }
}
