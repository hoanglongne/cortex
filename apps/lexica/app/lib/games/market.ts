/**
 * "Chợ Đêm" (issue #220, docs/LEXICA_GAMES_DESIGN.md), P1 "Đêm thử": a night at a
 * market stall where the goods are the learner's own words. Customers ask for a
 * kind of goods or for one thing in particular; every card sold must be proved
 * (pick its meaning, or type it from the meaning). Words close to being
 * forgotten sell for the most, so playing for points is reviewing what is due.
 *
 * Pure state functions, unit tested; the screen (play/MarketGame.tsx) draws them.
 */
import type { ContentCard } from '../content/pack';
import { topicOf, type TopicId } from '../engagement/collection';
import { sm2Recall } from '../learner/model';
import type { UserCardProgress } from '../eloAlgorithm';
import { shuffle, type Rand } from './rounds';

// ── Cards on the stall ─────────────────────────────────────────────────

export type MarketSource = Pick<ContentCard, 'id' | 'word' | 'translationHint' | 'scenario' | 'level' | 'collocations' | 'situation'>;

export interface Goods {
    id: string;
    word: string;
    meaning: string;
    topic: TopicId;
    level: ContentCard['level'];
    /** Chance of recalling it now (0–1), from the review schedule. */
    r: number;
    /** 'en': shows the English, sold by picking its meaning. 'vi': shows the meaning, sold by typing the English. */
    face: 'en' | 'vi';
    scenario?: string;
    /** An English sentence or phrase using it, for the late-night customers. */
    english?: string;
}

export function toGoods(c: MarketSource, p: UserCardProgress | undefined, now: number): Goods {
    const r = p && p.nextReviewAt > p.lastReviewedAt ? sm2Recall(p.lastReviewedAt, p.nextReviewAt, now) : 0.5;
    return {
        id: c.id,
        word: c.word.trim(),
        meaning: c.translationHint,
        topic: topicOf(c),
        level: c.level,
        r: Math.max(0, Math.min(1, r)),
        // Words held well enough (gold, mastered) turn their Vietnamese face up: selling them is recall.
        face: p && (p.state === 'gold' || p.state === 'mastered') ? 'vi' : 'en',
        scenario: c.scenario,
        english: c.situation?.model ?? c.collocations?.[0],
    };
}

/** Night stock: mostly words close to being forgotten, some held ones for combos, a few of the weakest. */
export const STOCK_SIZE = 20;
export function buildStock(goods: readonly Goods[], rand: Rand = Math.random, size = STOCK_SIZE): Goods[] {
    const byR = [...goods].sort((a, b) => a.r - b.r);
    const take = new Set<string>();
    const add = (list: readonly Goods[], n: number) => { for (const g of list) { if (take.size >= size || n <= 0) break; if (!take.has(g.id)) { take.add(g.id); n--; } } };
    add(byR, Math.round(size * 0.1)); // the weakest
    add(shuffle(byR.filter((g) => g.r < 0.92), rand), Math.round(size * 0.6)); // about to be forgotten
    add(shuffle(byR, rand), size); // the rest, at random
    return shuffle(byR.filter((g) => take.has(g.id)), rand);
}

// ── Prices ─────────────────────────────────────────────────────────────

export type Proof = 'pick' | 'type';
export const BASE_PRICE: Record<ContentCard['level'], number> = { beginner: 10, intermediate: 14, advanced: 18, expert: 22 };
export const PROOF_MULT: Record<Proof, number> = { pick: 1, type: 1.5 };
/** "Hàng non": a word at 50% recall sells for twice as much as one held for sure. */
export const freshness = (r: number) => Math.min(2, 1 + (1 - r) * 2);

export type CharmId = 'lantern' | 'abacus' | 'tea' | 'envelope' | 'mirror' | 'broom';
export const CHARMS: Record<CharmId, { name: string; text: string }> = {
    lantern: { name: 'Đèn lồng đỏ', text: 'Hàng cùng chủ đề với món đầu tiên bạn bán đêm nay ×1,5' },
    abacus: { name: 'Bàn tính', text: 'Mỗi combo đồng màu cộng dồn +10% cho các combo sau' },
    tea: { name: 'Ấm trà', text: 'Hồi 1 Uy tín ngay, và mỗi khi qua phiên còn đủ doanh thu' },
    envelope: { name: 'Phong bì đỏ', text: 'Đầu mỗi phiên có sẵn 15 doanh thu' },
    mirror: { name: 'Gương soi', text: 'Khi gõ, hiện sẵn chữ cái đầu' },
    broom: { name: 'Chổi rơm', text: 'Mỗi phiên một lần: đổi cả tay hàng' },
};

// ── Customers ──────────────────────────────────────────────────────────

export type Order =
    | { kind: 'kind'; topic: TopicId; count: 1 | 2; text: string }
    | { kind: 'ask'; cardId: string; text: string; inHand: boolean };

/** Sessions of a night: opening, rush, late; then the hard customer. */
export const SESSIONS = 3;
export const CUSTOMERS = 4;
export const BOSS_ASKS = 3;
/** Revenue each session must reach, in units of the stall's average base price (so a cheaper stall has lower targets). */
export const TARGETS = [6.5, 8, 9] as const;
export const BOSS_TARGET = 6.5;
export const REPUTATION = 3;
export const HAND = 5;

const KIND_LINES: Record<TopicId, string> = {
    money: 'Có món gì về tiền bạc không em?',
    work: 'Chị cần vài món cho buổi họp với sếp.',
    love: 'Có gì để nói chuyện hẹn hò không?',
    study: 'Lấy cho anh món gì để đi học.',
    social: 'Có gì hot trên mạng không em?',
    food: 'Bán cho cô mấy món ăn uống nha.',
    people: 'Có gì để nói chuyện với bạn bè, gia đình?',
    life: 'Có món gì xài hằng ngày không?',
};

/** What a customer asking for one thing says: Vietnamese first, English late at night (design 2.1). */
export function askLine(g: Goods, session: number): string {
    const re = new RegExp(g.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const masked = (t?: string) => (t && re.test(t) ? t.replace(re, '___') : null);
    const plain = `Cho mình cái gì nghĩa là "${g.meaning}" đi.`;
    if (session >= 2) return masked(g.english) ?? plain;
    if (session >= 1) return plain;
    return masked(g.scenario) ?? plain;
}

// ── The night ──────────────────────────────────────────────────────────

export interface Answer { cardId: string; correct: boolean }

export interface Night {
    session: number; // 0..2, then SESSIONS for the hard customer
    served: number; // customers this session
    hand: string[];
    pile: string[];
    goods: Record<string, Goods>;
    sold: string[];
    spoiled: string[];
    reputation: number;
    /** Average base price of the night's stock: targets are multiples of it. */
    unit: number;
    revenue: number[]; // per session, then the hard customer
    charms: CharmId[];
    lanternTopic: TopicId | null;
    combos: number;
    broomUsed: boolean;
    order: Order | null;
    answers: Answer[];
    stage: 'serve' | 'shop' | 'over';
    /** Session results, for the screen: did it reach its target. */
    results: boolean[];
}

const draw = (n: Night): Night => {
    const hand = [...n.hand];
    const pile = [...n.pile];
    while (hand.length < HAND && pile.length) hand.push(pile.shift()!);
    return { ...n, hand, pile };
};

export function newNight(stock: readonly Goods[], rand: Rand = Math.random): Night {
    const goods = Object.fromEntries(stock.map((g) => [g.id, g]));
    const n = draw({
        session: 0, served: 0, hand: [], pile: stock.map((g) => g.id), goods, sold: [], spoiled: [], reputation: REPUTATION,
        unit: stock.length ? stock.reduce((s, g) => s + BASE_PRICE[g.level], 0) / stock.length : BASE_PRICE.beginner,
        revenue: [0], charms: [], lanternTopic: null, combos: 0, broomUsed: false, order: null, answers: [], stage: 'serve', results: [],
    });
    return { ...n, order: nextOrder(n, rand) };
}

/** The next customer. Asks for a kind of goods the hand can serve, or for one thing (in hand or only in memory). */
export function nextOrder(n: Night, rand: Rand = Math.random): Order | null {
    const hand = n.hand.map((id) => n.goods[id]);
    if (n.session >= SESSIONS) {
        // The hard customer: one thing at a time, typed from memory, the weakest left first.
        const left = [...hand, ...n.pile.map((id) => n.goods[id])].sort((a, b) => a.r - b.r);
        const g = left[0];
        return g ? { kind: 'ask', cardId: g.id, text: askLine(g, 2), inHand: false } : null;
    }
    if (!hand.length) return null;
    if (rand() < 0.55) {
        const counts = new Map<TopicId, number>();
        for (const g of hand) counts.set(g.topic, (counts.get(g.topic) ?? 0) + 1);
        const topics = [...counts.keys()];
        const topic = topics[Math.floor(rand() * topics.length)];
        const count: 1 | 2 = (counts.get(topic) ?? 0) >= 2 && rand() < 0.6 ? 2 : 1;
        return { kind: 'kind', topic, count, text: KIND_LINES[topic] + (count === 2 ? ' Lấy hai món nha.' : '') };
    }
    const fromPile = n.pile.length > 0 && rand() < 0.3;
    const g = fromPile ? n.goods[n.pile[Math.floor(rand() * n.pile.length)]] : hand[Math.floor(rand() * hand.length)];
    return { kind: 'ask', cardId: g.id, text: askLine(g, n.session), inHand: !fromPile };
}

/** Which cards may be sold to this order. */
export function canSell(n: Night, ids: readonly string[]): boolean {
    const o = n.order;
    if (!o || ids.length === 0) return false;
    if (o.kind === 'ask') return ids.length === 1 && ids[0] === o.cardId;
    return ids.length === o.count && ids.every((id) => n.hand.includes(id) && n.goods[id].topic === o.topic);
}

/** How a card must be proved: its face decides, and a thing asked from memory (not in hand) is always typed. */
export function proofFor(n: Night, id: string): Proof {
    const o = n.order;
    if (o?.kind === 'ask' && (!o.inHand || n.session >= SESSIONS)) return 'type';
    return n.goods[id].face === 'vi' ? 'type' : 'pick';
}

export function price(n: Night, id: string, proof: Proof, fromMemory = false): number {
    const g = n.goods[id];
    let p = BASE_PRICE[g.level] * PROOF_MULT[proof] * freshness(g.r);
    if (fromMemory) p *= 2;
    if (n.charms.includes('lantern') && n.lanternTopic === g.topic) p *= 1.5;
    return p;
}

/** Combo for selling several of one topic together: +50% for each one after the first, more with the abacus. */
export function comboMult(n: Night, count: number): number {
    if (count < 2) return 1;
    const abacus = n.charms.includes('abacus') ? 1 + 0.1 * n.combos : 1;
    return (1 + 0.5 * (count - 1)) * abacus;
}

/** Settle a sale: each card proved right sells, a wrong one spoils (leaves for the night, back to review). */
export function sell(n: Night, results: readonly { id: string; proof: Proof; right: boolean }[], rand: Rand = Math.random): { night: Night; gained: number } {
    const o = n.order;
    const fromMemory = o?.kind === 'ask' && !o.inHand;
    const right = results.filter((r) => r.right);
    let gained = right.reduce((s, r) => s + price(n, r.id, r.proof, fromMemory && n.session < SESSIONS), 0);
    const combo = o?.kind === 'kind' && right.length === results.length ? comboMult(n, right.length) : 1;
    gained = Math.round(gained * combo);
    const used = new Set(results.map((r) => r.id));
    const first = n.lanternTopic ?? (right[0] ? n.goods[right[0].id].topic : null);
    const revenue = [...n.revenue];
    revenue[n.session] = (revenue[n.session] ?? 0) + gained;
    let next: Night = {
        ...n,
        hand: n.hand.filter((id) => !used.has(id)),
        pile: n.pile.filter((id) => !used.has(id)),
        sold: [...n.sold, ...right.map((r) => r.id)],
        spoiled: [...n.spoiled, ...results.filter((r) => !r.right).map((r) => r.id)],
        answers: [...n.answers, ...results.map((r) => ({ cardId: r.id, correct: r.right }))],
        revenue,
        lanternTopic: first,
        combos: n.combos + (combo > 1 ? 1 : 0),
        served: n.served + 1,
    };
    next = advance(draw(next), rand);
    return { night: next, gained };
}

/** Let a customer go without selling. */
export function pass(n: Night, rand: Rand = Math.random): Night {
    return advance({ ...n, served: n.served + 1 }, rand);
}

/** Chổi rơm: put the hand back and draw a new one, once a session. */
export function sweep(n: Night, rand: Rand = Math.random): Night {
    if (!n.charms.includes('broom') || n.broomUsed || n.session >= SESSIONS) return n;
    const pile = shuffle([...n.pile, ...n.hand], rand);
    const swept = draw({ ...n, hand: [], pile, broomUsed: true });
    return { ...swept, order: nextOrder(swept, rand) };
}

const target = (n: Pick<Night, 'unit'>, session: number) => Math.round((session >= SESSIONS ? BOSS_TARGET : TARGETS[session]) * n.unit);

function advance(n: Night, rand: Rand): Night {
    const goodsLeft = n.hand.length + n.pile.length;
    const sessionDone = n.session >= SESSIONS ? n.served >= BOSS_ASKS || goodsLeft === 0 : n.served >= CUSTOMERS || n.hand.length === 0;
    if (!sessionDone) return { ...n, order: nextOrder(n, rand) };
    const made = (n.revenue[n.session] ?? 0) >= target(n, n.session);
    let reputation = n.reputation - (made ? 0 : 1);
    if (made && n.charms.includes('tea') && n.session < SESSIONS) reputation = Math.min(REPUTATION + 1, reputation + 1);
    const results = [...n.results, made];
    if (reputation <= 0 || n.session >= SESSIONS || goodsLeft === 0) return { ...n, reputation, results, order: null, stage: 'over' };
    return { ...n, reputation, results, order: null, stage: 'shop' };
}

// ── Between sessions: pick one of three ────────────────────────────────

export type Offer = { kind: 'charm'; charm: CharmId } | { kind: 'tidy' } | { kind: 'restock' };

export function offers(n: Night, rand: Rand = Math.random): Offer[] {
    const free = (Object.keys(CHARMS) as CharmId[]).filter((c) => !n.charms.includes(c));
    const charms = shuffle(free, rand).slice(0, 2).map((charm) => ({ kind: 'charm' as const, charm }));
    const extra: Offer = rand() < 0.5 ? { kind: 'tidy' } : { kind: 'restock' };
    return [...charms, extra];
}

export const OFFER_TEXT: Record<'tidy' | 'restock', { name: string; text: string }> = {
    tidy: { name: 'Dọn sạp', text: 'Cất 2 món bạn nhớ chắc nhất (rẻ nhất). Sạp chỉ còn hàng đáng giá.' },
    restock: { name: 'Nhập thêm', text: 'Thêm 2 từ bạn yếu nhất vào sạp. Khó hơn, giá cao hơn.' },
};

/** Take an offer and open the next session. `spare` are words not on the stall, for restocking. */
export function take(n: Night, offer: Offer, spare: readonly Goods[], rand: Rand = Math.random): Night {
    const next: Night = { ...n };
    if (offer.kind === 'charm') {
        next.charms = n.charms.includes(offer.charm) ? n.charms : [...n.charms, offer.charm];
        if (offer.charm === 'tea') next.reputation = Math.min(REPUTATION + 1, n.reputation + 1);
    } else if (offer.kind === 'tidy') {
        const strong = [...n.pile].sort((a, b) => n.goods[b].r - n.goods[a].r).slice(0, 2);
        next.pile = n.pile.filter((id) => !strong.includes(id));
    } else {
        const add = [...spare].filter((g) => !n.goods[g.id]).sort((a, b) => a.r - b.r).slice(0, 2);
        next.goods = { ...n.goods, ...Object.fromEntries(add.map((g) => [g.id, g])) };
        next.pile = shuffle([...n.pile, ...add.map((g) => g.id)], rand);
    }
    return openSession(next, rand);
}

function openSession(n: Night, rand: Rand): Night {
    const session = n.session + 1;
    const revenue = [...n.revenue, n.charms.includes('envelope') && session < SESSIONS ? 15 : 0];
    const next = draw({ ...n, session, served: 0, revenue, broomUsed: false, stage: 'serve' });
    return { ...next, order: nextOrder(next, rand) };
}

/** Final score: money taken, reputation kept, and a bonus for getting through the hard customer. */
export function nightScore(n: Night): number {
    const total = n.revenue.reduce((s, x) => s + x, 0);
    const beatBoss = n.results.length > SESSIONS && n.results[SESSIONS];
    return Math.round(total + n.reputation * 20 + (beatBoss ? 100 : 0));
}

export const sessionName = (s: number) => (s >= SESSIONS ? 'Khách khó tính' : ['Chợ mở', 'Đông khách', 'Khuya'][s]);
export const sessionTarget = target;

// ── Proving a card ─────────────────────────────────────────────────────

/** Three meanings to pick from: the right one and two others. */
export function meaningChoices(g: Goods, bank: readonly { id: string; translationHint: string }[], rand: Rand = Math.random): { options: string[]; answer: number } {
    const others = shuffle(bank.filter((c) => c.id !== g.id && c.translationHint && c.translationHint !== g.meaning), rand);
    const wrong: string[] = [];
    for (const c of others) { if (wrong.length >= 2) break; if (!wrong.includes(c.translationHint)) wrong.push(c.translationHint); }
    const options = shuffle([g.meaning, ...wrong], rand);
    return { options, answer: options.indexOf(g.meaning) };
}

const norm = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' -]/g, '').replace(/\s+/g, ' ').trim();

/** A typed answer: case, punctuation and spacing do not count; one slip is forgiven in a word of 6+ letters. */
export function typedOk(typed: string, word: string): boolean {
    const a = norm(typed);
    const b = norm(word);
    if (a === b) return true;
    if (b.length < 6 || Math.abs(a.length - b.length) > 1) return false;
    // One edit (insert, delete or change)
    let i = 0, j = 0, edits = 0;
    while (i < a.length && j < b.length) {
        if (a[i] === b[j]) { i++; j++; continue; }
        if (++edits > 1) return false;
        if (a.length > b.length) i++;
        else if (a.length < b.length) j++;
        else { i++; j++; }
    }
    return edits + (a.length - i) + (b.length - j) <= 1;
}
