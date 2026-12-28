/**
 * "Chợ Đêm" (issue #220, docs/LEXICA_GAMES_DESIGN.md), P1 "Đêm thử": a night at a
 * market stall where the goods are the learner's own words. Customers ask for a
 * kind of goods or for one thing in particular; every card sold must be proved
 * (pick its meaning, or type it from the meaning). Words close to being
 * forgotten sell for the most, so playing for points is reviewing what is due.
 *
 * P2 (2026-12-09) adds what makes nights differ: events (rain, blackout,
 * tourists), haggling (pick the right nuance), swindlers (catch a wrong
 * meaning), regulars who remember what you sold them wrong, and a shared daily
 * night (the same events, customers' dice and offers for everyone).
 *
 * P3 (2026-12-28) adds the long run (design 2.8 and 2.9): rules open one night at
 * a time, the stall grows with the sessions sold through, and the hard customer
 * is sometimes a guest with a trick of their own (lib/games/marketGuests.ts).
 *
 * Pure state functions, unit tested; the screen (play/MarketGame.tsx) draws them.
 */
import type { ContentCard } from '../content/pack';
import { topicOf, type TopicId } from '../engagement/collection';
import { sm2Recall } from '../learner/model';
import type { UserCardProgress } from '../eloAlgorithm';
import { shuffle, type BossMode, type Choice, type Rand } from './rounds';

// ── Cards on the stall ─────────────────────────────────────────────────

export type MarketSource = Pick<ContentCard, 'id' | 'word' | 'translationHint' | 'scenario' | 'level' | 'collocations' | 'situation' | 'upgradeModule'>;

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
    /** For haggling: a plain phrase and better ones, each with its nuance (vocab cards). */
    nuance?: { sentence: string; slot: string; options: { text: string; nuance: string }[] };
    /** For haggling: when to say it, and what to say (phrase cards). */
    situation?: { prompt: string; model: string };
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
        nuance: c.upgradeModule && c.upgradeModule.academicOptions.length >= 2
            ? { sentence: c.upgradeModule.simpleSentence, slot: c.upgradeModule.targetSlot, options: c.upgradeModule.academicOptions.map((o) => ({ text: o.text, nuance: o.nuance })) }
            : undefined,
        situation: c.situation,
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

// ── Events ─────────────────────────────────────────────────────────────

export type EventId = 'rain' | 'blackout' | 'tourists';
export const EVENTS: Record<EventId, { name: string; text: string; mult: number }> = {
    rain: { name: 'Mưa rào', text: 'Khách vội, mỗi người chỉ chờ 15 giây. Giá ×1,3.', mult: 1.3 },
    blackout: { name: 'Cúp điện', text: 'Thẻ úp hết, chỉ thấy màu chủ đề. Nhớ mình đang cầm gì. Giá ×1,4.', mult: 1.4 },
    tourists: { name: 'Đoàn khách Tây', text: 'Cả phiên khách nói tiếng Anh. Giá ×1,3.', mult: 1.3 },
};
export const RAIN_SECONDS = 15;
/** Cards drawn during a blackout show their face this long before turning down. */
export const BLACKOUT_PEEK_MS = 3000;

/** The first session is plain; the second and third often have something going on, never the same thing twice. */
export function rollEvents(rand: Rand = Math.random): (EventId | null)[] {
    const pick = (list: readonly (EventId | null)[]) => list[Math.floor(rand() * list.length)];
    const second = pick(['tourists', 'rain', 'blackout', null]);
    const third = pick((['rain', 'blackout', null] as const).filter((e) => e === null || e !== second));
    return [null, second, third];
}

// ── The long run: rules open night by night, the stall grows ───────────

export type RuleId = 'sets' | 'events' | 'haggle' | 'swindle' | 'guests';
/** What each night adds, by how many nights were played before it. The first night is only "one customer, one thing". */
export const RULES: readonly { id: RuleId; nights: number; name: string; text: string }[] = [
    { id: 'sets', nights: 1, name: 'Khách mua hai món', text: 'Bán hai món cùng chủ đề một lúc được combo ×1,5.' },
    { id: 'events', nights: 2, name: 'Biến cố đêm', text: 'Mưa rào, cúp điện, đoàn khách Tây. Khó hơn, giá cao hơn.' },
    { id: 'haggle', nights: 3, name: 'Khách mặc cả', text: 'Khách trả 60%. Nói được câu sang hơn thì giá ×1,6.' },
    { id: 'swindle', nights: 4, name: 'Khách gian', text: 'Có người nói sai nghĩa để mua rẻ. Vạch mặt đúng thì được phạt tiền.' },
    { id: 'guests', nights: 5, name: 'Khách khó tính mới', text: 'Cuối đêm có thể là tay buôn hàng giả, nhà báo, sếp Tây hoặc khách gọi điện.' },
];
export type Rules = Record<RuleId, boolean>;
export const rulesAt = (nights: number): Rules => Object.fromEntries(RULES.map((r) => [r.id, nights >= r.nights])) as Rules;
export const ALL_RULES: Rules = rulesAt(Infinity);
/** The rule that opens for the night after `nights` nights, if any. */
export const ruleOpening = (nights: number) => RULES.find((r) => r.nights === nights) ?? null;
/** The shared night uses rules up to here, so it opens once they have been met. */
export const DAILY_AFTER = 2;

/**
 * The stall grows with "tiếng thơm": one point for every session sold through
 * (the hard customer too), never lost. A bigger stall has to sell a little more
 * a night; from the third on, it opens with a charm already hung.
 */
export const STALLS: readonly { name: string; fame: number; mult: number }[] = [
    { name: 'Gánh hàng rong', fame: 0, mult: 1 },
    { name: 'Xe đẩy', fame: 4, mult: 1.03 },
    { name: 'Sạp có mái', fame: 12, mult: 1.08 },
    { name: 'Sạp đèn lồng', fame: 26, mult: 1.12 },
    { name: 'Cửa tiệm', fame: 48, mult: 1.16 },
    { name: 'Tiệm đầu chợ', fame: 80, mult: 1.2 },
];
export const CHARM_FROM_STALL = 2;
/** The first nights ask for less: no combos or events to earn from yet, and everything is new. */
const FIRST_NIGHTS = [0.75, 0.9];
export const stallAt = (fame: number): number => STALLS.reduce((at, s, i) => (fame >= s.fame ? i : at), 0);

// ── Regulars ───────────────────────────────────────────────────────────

export type RegularId = 'tu' | 'kevin' | 'na' | 'ba' | 'linh';
export interface Regular {
    name: string;
    who: string;
    topic: TopicId;
    /** How they open: a line in their voice. */
    hello: string;
    /** Back for a word you sold them wrong. */
    owed: (meaning: string) => string;
}
export const REGULARS: Record<RegularId, Regular> = {
    tu: { name: 'Cô Tư', who: 'bán xôi đầu hẻm', topic: 'food', hello: 'Con ơi, cô ghé nè.', owed: (m) => `Bữa trước con bán lộn cho cô. Cái chữ "${m}" tiếng Anh nói sao, nói lại cô nghe coi.` },
    kevin: { name: 'Anh Kevin', who: 'Việt kiều về thăm nhà', topic: 'social', hello: 'Hey em, anh back nè.', owed: (m) => `Last time em đưa anh sai món đó nha. "${m}" in English là gì, nói lại đi.` },
    na: { name: 'Bé Na', who: 'sinh viên năm nhất', topic: 'study', hello: 'Chị ơi, em lại tới nè.', owed: (m) => `Hôm trước chị chỉ em sai, em bị cô sửa bài luôn. "${m}" là gì vậy chị?` },
    ba: { name: 'Chú Ba', who: 'chạy xe ôm', topic: 'money', hello: 'Chú tạt vô chút nghen.', owed: (m) => `Bữa hổm con nói chú sai, khách Tây cười chú quá trời. "${m}" nói sao con?` },
    linh: { name: 'Chị Linh', who: 'dân văn phòng', topic: 'work', hello: 'Chị tan ca ghé đây em.', owed: (m) => `Hôm trước em đưa chị sai từ, chị viết email sai luôn. "${m}" tiếng Anh là gì?` },
};
export const REGULAR_IDS = Object.keys(REGULARS) as RegularId[];
/** Regulars who come by in one night. */
export const REGULARS_A_NIGHT = 2;
/** At most this many words a regular remembers you got wrong. */
export const OWED_MAX = 5;
export const tip = (affinity: number) => 1 + 0.1 * Math.min(10, Math.max(0, affinity));
export const affinityName = (a: number) => (a >= 6 ? 'Khách ruột' : a >= 3 ? 'Quen mặt' : 'Mới quen');

/** What the stall remembers between nights (kept on the device: lib/games/marketMemory.ts). */
export interface MarketMemory {
    v: 1;
    regulars: Partial<Record<RegularId, { affinity: number; owed: string[]; visits: number }>>;
    nights: number;
    /** Shared daily nights: the first result of each day (the one that counts), by local date. */
    daily: Record<string, { score: number; sessions: number }>;
    /** Sessions sold through, all nights together: how big the stall is (STALLS). */
    fame: number;
}
export const emptyMemory = (): MarketMemory => ({ v: 1, regulars: {}, nights: 0, daily: {}, fame: 0 });

// ── Customers ──────────────────────────────────────────────────────────

export type Order =
    | { kind: 'kind'; topic: TopicId; count: 1 | 2; text: string; regular?: RegularId }
    | { kind: 'ask'; cardId: string; text: string; inHand: boolean; regular?: RegularId; owed?: boolean }
    /** Offers a low price for a card in hand. Haggle (pick the nuance they mean) and the price goes up instead. */
    | { kind: 'haggle'; cardId: string; text: string; won: boolean }
    /** Claims a meaning for a card in hand, to get it cheap. True or a lie: say which. */
    | { kind: 'swindle'; cardId: string; text: string; claim: string; honest: boolean }
    /** The hard customer is a guest: a question of their own kind about a card, answered by choosing. */
    | { kind: 'quiz'; cardId: string; text: string; mode: GuestMode; round: Choice };

export type GuestMode = Exclude<BossMode, 'blitz' | 'detective'> | 'listen';
/** A guest for the end of the night, with questions ready (more than needed: some cards will be sold by then). */
export interface Guest { mode: GuestMode; name: string; line: string; rounds: Choice[] }

/** Sessions of a night: opening, rush, late; then the hard customer. */
export const SESSIONS = 3;
export const CUSTOMERS = 4;
export const BOSS_ASKS = 3;
/** Revenue each session must reach, in units of the stall's average base price (so a cheaper stall has lower targets). */
export const TARGETS = [6.5, 8, 9] as const;
export const BOSS_TARGET = 6.5;
export const REPUTATION = 3;
export const HAND = 5;
/** A haggler's first offer, and the price once you win the haggle. */
export const HAGGLE_OFFER = 0.6;
export const HAGGLE_WON = 1.6;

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
const KIND_LINES_EN: Record<TopicId, string> = {
    money: 'Anything about money?',
    work: 'I need something for a meeting with my boss.',
    love: 'Got anything for a date?',
    study: 'Something for school, please.',
    social: "What's trending online?",
    food: 'Something about food and drinks?',
    people: 'Anything for talking with friends and family?',
    life: 'Something for everyday life?',
};

/** Customers speak English late at night, and all session long when tourists come. */
const english = (n: Pick<Night, 'session' | 'events'>) => n.session >= 2 || eventOf(n) === 'tourists';
export const eventOf = (n: Pick<Night, 'session' | 'events'>): EventId | null => (n.session < SESSIONS ? n.events[n.session] ?? null : null);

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
/** A regular came by: what they bought (empty when you let them go), and whether it went right. */
export interface RegularVisit { id: RegularId; session: number; cardIds: string[]; right: boolean; owed: boolean }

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
    /** One per session (null: nothing going on). */
    events: (EventId | null)[];
    /** Regulars still to come tonight, their affinity and what they remember (from MarketMemory). */
    regularsLeft: RegularId[];
    affinity: Partial<Record<RegularId, number>>;
    owed: Partial<Record<RegularId, string[]>>;
    visits: RegularVisit[];
    haggles: { won: number; lost: number; took: number };
    swindles: { caught: number; fooled: number; wronged: number; trusted: number };
    /** Shared daily night: every random choice comes from this seed (see randFor). */
    seed: number | null;
    rules: Rules;
    /** The guest who ends the night; null: the hard customer who has you type from memory. */
    guest: Guest | null;
    /** Nights and fame before this one, and what the stall's size asks (1 on a shared night). */
    nights: number;
    fame: number;
    mult: number;
}

const draw = (n: Night): Night => {
    const hand = [...n.hand];
    const pile = [...n.pile];
    while (hand.length < HAND && pile.length) hand.push(pile.shift()!);
    return { ...n, hand, pile };
};

export interface NightOptions {
    memory?: MarketMemory;
    /** Every learned word, so a regular can ask again for one that is not on the stall tonight. */
    all?: readonly Goods[];
    seed?: number | null;
    /** Rules in play (default: all of them). */
    rules?: Rules;
    guest?: Guest | null;
}

export function newNight(stock: readonly Goods[], rand: Rand = Math.random, opts: NightOptions = {}): Night {
    const goods: Record<string, Goods> = Object.fromEntries(stock.map((g) => [g.id, g]));
    const mem = opts.memory;
    const all = new Map((opts.all ?? []).map((g) => [g.id, g]));
    const affinity: Night['affinity'] = {};
    const owed: Night['owed'] = {};
    for (const id of REGULAR_IDS) {
        const r = mem?.regulars[id];
        affinity[id] = r?.affinity ?? 0;
        // A word a regular is owed must exist (it may have left the deck); keep it in goods to be asked from memory.
        owed[id] = (r?.owed ?? []).filter((c) => goods[c] || all.has(c)).slice(0, OWED_MAX);
        for (const c of owed[id]!) if (!goods[c]) goods[c] = all.get(c)!;
    }
    // Regulars with a word owed come first, then the rest in random order.
    const regularsLeft = shuffle(REGULAR_IDS, rand).sort((a, b) => (owed[b]!.length ? 1 : 0) - (owed[a]!.length ? 1 : 0)).slice(0, REGULARS_A_NIGHT);
    const daily = opts.seed != null;
    const rules = opts.rules ?? ALL_RULES;
    const fame = mem?.fame ?? 0;
    const stall = stallAt(fame);
    // On a shared night everyone has the same stall.
    const charms: CharmId[] = !daily && stall >= CHARM_FROM_STALL ? [charmPool(rules)[Math.floor(rand() * charmPool(rules).length)]] : [];
    const n = draw({
        session: 0, served: 0, hand: [], pile: stock.map((g) => g.id), goods, sold: [], spoiled: [], reputation: REPUTATION + (charms.includes('tea') ? 1 : 0),
        unit: stock.length ? stock.reduce((s, g) => s + BASE_PRICE[g.level], 0) / stock.length : BASE_PRICE.beginner,
        revenue: [charms.includes('envelope') ? 15 : 0], charms, lanternTopic: null, combos: 0, broomUsed: false, order: null, answers: [], stage: 'serve', results: [],
        events: opts.seed != null ? dailyEvents(opts.seed) : rules.events ? rollEvents(rand) : [null, null, null], regularsLeft, affinity, owed, visits: [],
        haggles: { won: 0, lost: 0, took: 0 }, swindles: { caught: 0, fooled: 0, wronged: 0, trusted: 0 }, seed: opts.seed ?? null,
        rules, guest: rules.guests ? opts.guest ?? null : null, nights: mem?.nights ?? 0, fame, mult: daily ? 1 : STALLS[stall].mult * (FIRST_NIGHTS[mem?.nights ?? 2] ?? 1),
    });
    return { ...n, order: nextOrder(n, rand) };
}

/** The randomness for the next step: from the night's seed on a shared daily night (so everyone meets the same dice at the same point), else Math.random. */
export function randFor(n: Pick<Night, 'seed' | 'session' | 'served' | 'stage'>, salt = 0): Rand {
    if (n.seed === null) return Math.random;
    return seededRand(mix(n.seed, n.session * 101 + n.served * 7 + (n.stage === 'shop' ? 5003 : 0) + salt * 7919));
}

/** A haggle question for a card: which better phrase has this nuance (vocab), or what to say in this situation (phrases). */
export function haggleQuestion(g: Goods, others: readonly Goods[], rand: Rand = Math.random): { prompt: string; options: string[]; answer: number } | null {
    if (g.nuance && g.nuance.options.length >= 2) {
        const want = g.nuance.options[Math.floor(rand() * g.nuance.options.length)];
        const options = shuffle(g.nuance.options.map((o) => o.text), rand);
        return { prompt: `"${g.nuance.sentence}" nghe thường quá. Thay "${g.nuance.slot}" cho sang hơn, ý là: ${want.nuance}`, options, answer: options.indexOf(want.text) };
    }
    if (g.situation) {
        // Each line with its own phrase blanked out: the customer named this one, so it must not give the answer away.
        const right = blank(g.situation.model, g.word);
        const wrong = shuffle(others.filter((o) => o.id !== g.id && o.situation && o.situation.model !== g.situation!.model), rand).slice(0, 2).map((o) => blank(o.situation!.model, o.word));
        if (wrong.length < 2) return null;
        const options = shuffle([right, ...wrong], rand);
        return { prompt: `${g.situation.prompt} Nói câu nào cho đúng lúc?`, options, answer: options.indexOf(right) };
    }
    return null;
}

const blank = (line: string, word: string) => line.replace(new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '___');

const canHaggle = (n: Night, g: Goods) => !!g.nuance || (!!g.situation && Object.values(n.goods).filter((o) => o.situation).length >= 3);

/** The next customer. Asks for a kind of goods the hand can serve, or for one thing (in hand or only in memory); from the rush on, some haggle or try a trick. */
export function nextOrder(n: Night, rand: Rand = Math.random): Order | null {
    const hand = n.hand.map((id) => n.goods[id]);
    if (n.session >= SESSIONS) {
        // The hard customer: one thing at a time, typed from memory, the weakest left first.
        const left = [...hand, ...n.pile.map((id) => n.goods[id])].sort((a, b) => a.r - b.r);
        const round = n.guest?.rounds.find((q) => left.some((g) => g.id === q.cardId));
        if (n.guest && round) return { kind: 'quiz', cardId: round.cardId, mode: n.guest.mode, round, text: n.guest.line };
        const g = left[0];
        return g ? { kind: 'ask', cardId: g.id, text: askLine(g, 2), inHand: false } : null;
    }
    if (!hand.length) return null;
    const en = english(n);
    const line = (g: Goods) => askLine(g, en ? 2 : n.session);

    // A regular: one per session at most, while any are left tonight.
    if (n.regularsLeft.length && !n.visits.some((v) => v.session === n.session) && rand() < 0.3) {
        const id = n.regularsLeft[0];
        const who = REGULARS[id];
        const owedNow = (n.owed[id] ?? []).find((c) => n.goods[c] && !n.sold.includes(c) && !n.spoiled.includes(c));
        if (owedNow) {
            const g = n.goods[owedNow];
            return { kind: 'ask', cardId: g.id, text: who.owed(g.meaning), inHand: n.hand.includes(g.id), regular: id, owed: true };
        }
        const theirs = hand.filter((g) => g.topic === who.topic);
        if (theirs.length) return { kind: 'kind', topic: who.topic, count: 1, text: `${who.hello} ${en ? KIND_LINES_EN[who.topic] : KIND_LINES[who.topic]}`, regular: id };
        const g = hand[Math.floor(rand() * hand.length)];
        return { kind: 'ask', cardId: g.id, text: `${who.hello} ${line(g)}`, inHand: true, regular: id };
    }

    const roll = rand();
    if (n.rules.swindle && n.session >= 1 && roll < 0.1) {
        const g = hand[Math.floor(rand() * hand.length)];
        const honest = rand() < 0.5;
        const lies = Object.values(n.goods).filter((o) => o.meaning && o.meaning !== g.meaning);
        const claim = honest || !lies.length ? g.meaning : lies[Math.floor(rand() * lies.length)].meaning;
        return { kind: 'swindle', cardId: g.id, claim, honest: claim === g.meaning, text: en ? `So ${g.word} means "${claim}", right? Then give it to me cheap.` : `Cái ${g.word} là "${claim}" đúng không em? Đúng thì bán rẻ anh đi.` };
    }
    if (n.rules.haggle && n.session >= 1 && roll >= 0.1 && roll < 0.22) {
        const able = hand.filter((g) => canHaggle(n, g));
        if (able.length) {
            const g = able[Math.floor(rand() * able.length)];
            return { kind: 'haggle', cardId: g.id, won: false, text: en ? `I'll take ${g.word}, but for half the price. Unless you can tell me something better.` : `Món ${g.word} này bớt đi em, ${Math.round(HAGGLE_OFFER * 100)}% thôi. Nói được câu sang hơn thì anh trả thêm.` };
        }
    }
    if (rand() < 0.55) {
        const counts = new Map<TopicId, number>();
        for (const g of hand) counts.set(g.topic, (counts.get(g.topic) ?? 0) + 1);
        const topics = [...counts.keys()];
        const topic = topics[Math.floor(rand() * topics.length)];
        const count: 1 | 2 = n.rules.sets && (counts.get(topic) ?? 0) >= 2 && rand() < 0.6 ? 2 : 1;
        const text = en ? KIND_LINES_EN[topic] + (count === 2 ? ' Two of them, please.' : '') : KIND_LINES[topic] + (count === 2 ? ' Lấy hai món nha.' : '');
        return { kind: 'kind', topic, count, text };
    }
    const fromPile = n.pile.length > 0 && rand() < 0.3;
    const g = fromPile ? n.goods[n.pile[Math.floor(rand() * n.pile.length)]] : hand[Math.floor(rand() * hand.length)];
    return { kind: 'ask', cardId: g.id, text: line(g), inHand: !fromPile };
}

/** Which cards may be sold to this order. */
export function canSell(n: Night, ids: readonly string[]): boolean {
    const o = n.order;
    if (!o || ids.length === 0 || o.kind === 'swindle') return false;
    if (o.kind === 'ask' || o.kind === 'haggle' || o.kind === 'quiz') return ids.length === 1 && ids[0] === o.cardId;
    return ids.length === o.count && ids.every((id) => n.hand.includes(id) && n.goods[id].topic === o.topic);
}

/** How a card must be proved: its face decides, and a thing asked from memory (not in hand) is always typed. */
export function proofFor(n: Night, id: string): Proof {
    const o = n.order;
    // A guest's question replaces the proof and pays like typing: it is the hard end of the night.
    if (o?.kind === 'quiz') return 'type';
    if (o?.kind === 'ask' && (!o.inHand || n.session >= SESSIONS)) return 'type';
    return n.goods[id].face === 'vi' ? 'type' : 'pick';
}

export function price(n: Night, id: string, proof: Proof, fromMemory = false): number {
    const g = n.goods[id];
    let p = BASE_PRICE[g.level] * PROOF_MULT[proof] * freshness(g.r);
    if (fromMemory) p *= 2;
    if (n.charms.includes('lantern') && n.lanternTopic === g.topic) p *= 1.5;
    const e = eventOf(n);
    if (e) p *= EVENTS[e].mult;
    const o = n.order;
    if (o?.kind === 'haggle') p *= o.won ? HAGGLE_WON : HAGGLE_OFFER;
    if ((o?.kind === 'kind' || o?.kind === 'ask') && o.regular) p *= tip(n.affinity[o.regular] ?? 0);
    return p;
}

/** Combo for selling several of one topic together: +50% for each one after the first, more with the abacus. */
export function comboMult(n: Night, count: number): number {
    if (count < 2) return 1;
    const abacus = n.charms.includes('abacus') ? 1 + 0.1 * n.combos : 1;
    return (1 + 0.5 * (count - 1)) * abacus;
}

/** A regular was served: they like you more when it went right, and remember the words that went wrong. */
function served(n: Night, ids: readonly string[], right: boolean): Night {
    const o = n.order;
    const id = o && (o.kind === 'kind' || o.kind === 'ask') ? o.regular : undefined;
    if (!id) return n;
    const owedNow = o?.kind === 'ask' && o.owed;
    let owed = n.owed[id] ?? [];
    owed = right ? owed.filter((c) => !ids.includes(c)) : [...new Set([...ids, ...owed])].slice(0, OWED_MAX);
    return {
        ...n,
        affinity: { ...n.affinity, [id]: (n.affinity[id] ?? 0) + (right ? (owedNow ? 2 : 1) : 0) },
        owed: { ...n.owed, [id]: owed },
        regularsLeft: n.regularsLeft.filter((r) => r !== id),
        visits: [...n.visits, { id, session: n.session, cardIds: [...ids], right, owed: !!owedNow }],
    };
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
        ...served(n, results.map((r) => r.id), right.length === results.length),
        hand: n.hand.filter((id) => !used.has(id)),
        pile: n.pile.filter((id) => !used.has(id)),
        sold: [...n.sold, ...right.map((r) => r.id)],
        spoiled: [...n.spoiled, ...results.filter((r) => !r.right).map((r) => r.id)],
        answers: [...n.answers, ...results.map((r) => ({ cardId: r.id, correct: r.right }))],
        revenue,
        lanternTopic: first,
        combos: n.combos + (combo > 1 ? 1 : 0),
        served: n.served + 1,
        haggles: o?.kind === 'haggle' && !o.won ? { ...n.haggles, took: n.haggles.took + 1 } : n.haggles,
    };
    next = advance(draw(next), rand);
    return { night: next, gained };
}

/** Haggle: right, and the customer pays more (the card is then proved as usual); wrong, and they walk away. */
export function haggle(n: Night, right: boolean, rand: Rand = Math.random): Night {
    const o = n.order;
    if (o?.kind !== 'haggle' || o.won) return n;
    if (right) return { ...n, order: { ...o, won: true }, haggles: { ...n.haggles, won: n.haggles.won + 1 } };
    return advance({ ...n, served: n.served + 1, haggles: { ...n.haggles, lost: n.haggles.lost + 1 } }, rand);
}

/**
 * A swindler's claim, judged. True and you agree: a fair sale. A lie caught: they pay a fine and the card stays.
 * A lie believed: they walk off with it for nothing and you pay for the loss. A true claim called a lie: they leave offended.
 * `right` is whether you knew the meaning, for review.
 */
export function judge(n: Night, sayTrue: boolean, rand: Rand = Math.random): { night: Night; gained: number; right: boolean } {
    const o = n.order;
    if (o?.kind !== 'swindle') return { night: n, gained: 0, right: false };
    const id = o.cardId;
    const right = sayTrue === o.honest;
    const fair = price({ ...n, order: null }, id, 'pick');
    const gained = Math.round(o.honest ? (sayTrue ? fair : 0) : sayTrue ? -fair : fair);
    const revenue = [...n.revenue];
    revenue[n.session] = Math.max(0, (revenue[n.session] ?? 0) + gained);
    const gone = sayTrue; // agreed: the card leaves (sold, or stolen)
    const sw = n.swindles;
    let next: Night = {
        ...n,
        hand: gone ? n.hand.filter((x) => x !== id) : n.hand,
        sold: gone && o.honest ? [...n.sold, id] : n.sold,
        spoiled: gone && !o.honest ? [...n.spoiled, id] : n.spoiled,
        answers: [...n.answers, { cardId: id, correct: right }],
        revenue,
        served: n.served + 1,
        swindles: o.honest ? (sayTrue ? { ...sw, trusted: sw.trusted + 1 } : { ...sw, wronged: sw.wronged + 1 }) : sayTrue ? { ...sw, fooled: sw.fooled + 1 } : { ...sw, caught: sw.caught + 1 },
    };
    next = advance(draw(next), rand);
    return { night: next, gained, right };
}

/** Let a customer go without selling. A regular let go still counts as having come by. */
export function pass(n: Night, rand: Rand = Math.random): Night {
    const o = n.order;
    const id = o && (o.kind === 'kind' || o.kind === 'ask') ? o.regular : undefined;
    const left = id ? { ...n, regularsLeft: n.regularsLeft.filter((r) => r !== id), visits: [...n.visits, { id, session: n.session, cardIds: [], right: false, owed: false }] } : n;
    return advance({ ...left, served: n.served + 1 }, rand);
}

/** Chổi rơm: put the hand back and draw a new one, once a session. */
export function sweep(n: Night, rand: Rand = Math.random): Night {
    if (!n.charms.includes('broom') || n.broomUsed || n.session >= SESSIONS) return n;
    const pile = shuffle([...n.pile, ...n.hand], rand);
    const swept = draw({ ...n, hand: [], pile, broomUsed: true });
    return { ...swept, order: nextOrder(swept, rand) };
}

const target = (n: Pick<Night, 'unit' | 'mult'>, session: number) => Math.round((session >= SESSIONS ? BOSS_TARGET : TARGETS[session]) * n.unit * n.mult);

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

/** Charms that do something under these rules (the abacus only counts combos). */
const charmPool = (rules: Rules) => (Object.keys(CHARMS) as CharmId[]).filter((c) => c !== 'abacus' || rules.sets);

export type Offer = { kind: 'charm'; charm: CharmId } | { kind: 'tidy' } | { kind: 'restock' };

export function offers(n: Night, rand: Rand = Math.random): Offer[] {
    const free = charmPool(n.rules).filter((c) => !n.charms.includes(c));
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

/** What the stall remembers after a night: regulars' affinity and the words they are owed. */
export function remember(mem: MarketMemory, n: Night, day: string | null): MarketMemory {
    const regulars = { ...mem.regulars };
    for (const id of REGULAR_IDS) {
        const came = n.visits.some((v) => v.id === id);
        const was = regulars[id];
        if (!came && !was) continue;
        regulars[id] = { affinity: n.affinity[id] ?? 0, owed: n.owed[id] ?? [], visits: (was?.visits ?? 0) + (came ? 1 : 0) };
    }
    const daily = { ...mem.daily };
    if (day && !daily[day]) daily[day] = { score: nightScore(n), sessions: n.results.filter(Boolean).length };
    // Keep the last 30 days of daily results.
    const days = Object.keys(daily).sort();
    for (const d of days.slice(0, Math.max(0, days.length - 30))) delete daily[d];
    return { v: 1, regulars, nights: mem.nights + 1, daily, fame: (mem.fame ?? 0) + n.results.filter(Boolean).length };
}

/** Did the stall grow with this night? Its new size, or null. */
export function grewTo(n: Night): number | null {
    const now = stallAt(n.fame + n.results.filter(Boolean).length);
    return now > stallAt(n.fame) ? now : null;
}

/** Each regular's affinity before the night, from how their visits went. */
export function affinityBefore(n: Night, id: RegularId): number {
    return (n.affinity[id] ?? 0) - n.visits.filter((v) => v.id === id && v.right).reduce((s, v) => s + (v.owed ? 2 : 1), 0);
}

// ── The shared daily night ─────────────────────────────────────────────

/** The events of a shared daily night, known before it opens. */
export const dailyEvents = (seed: number) => rollEvents(seededRand(mix(seed, 1)));

/** A seed from a local date (YYYY-MM-DD), the same for everyone that day. */
export function daySeed(day: string): number {
    let h = 2166136261;
    for (const ch of `cho-dem:${day}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return h >>> 0;
}
const mix = (a: number, b: number) => (Math.imul(a ^ (b + 0x9e3779b9), 2654435761) ^ (a >>> 15)) >>> 0;
/** mulberry32 */
export function seededRand(seed: number): Rand {
    let t = seed >>> 0;
    return () => {
        t = (t + 0x6d2b79f5) >>> 0;
        let x = Math.imul(t ^ (t >>> 15), 1 | t);
        x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
        return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
}

/** A result to send a friend, without the words (they are personal). */
export function shareText(n: Night, day: string): string {
    const [, m, d] = day.split('-').map(Number);
    const marks = n.results.map((ok) => (ok ? '🏮' : '▫️')).join('');
    const ev = n.events.filter((e): e is EventId => !!e).map((e) => EVENTS[e].name);
    return [`Chợ Đêm · phiên chung ${d}/${m}`, `${marks} ${nightScore(n).toLocaleString('vi-VN')} điểm`, ev.length ? ev.join(' · ') : 'Đêm yên ả'].join('\n');
}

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
