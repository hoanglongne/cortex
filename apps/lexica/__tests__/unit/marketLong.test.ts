import { beforeEach, describe, expect, it } from 'vitest';
import { TALK_CARDS } from '../../app/data/talkCards';
import { VOCAB_DATABASE } from '../../app/data/vocabCards';
import {
    affinityBefore, ALL_RULES, buildStock, emptyMemory, grewTo, newNight, offers, remember, REGULAR_IDS, RULES, ruleOpening, rulesAt, seededRand, sell, sessionTarget, SESSIONS,
    STALLS, stallAt, toGoods, type Goods, type Night,
} from '../../app/lib/games/market';
import { guestFor, GUESTS } from '../../app/lib/games/marketGuests';
import { loadMemory, saveMemory } from '../../app/lib/games/marketMemory';
import { CHAPTER_AT, chaptersOpen, newChapters, STORIES } from '../../app/lib/games/marketStories';
import { blitzRounds, deal, listenRounds, type GameCard } from '../../app/lib/games/rounds';

const goodsOf = (cards: readonly unknown[]): Goods[] => cards.slice(0, 120).map((c, i) => ({ ...toGoods(c as never, undefined, 0), r: 0.5 + ((i * 37) % 50) / 100 }));
const vocab = goodsOf(VOCAB_DATABASE);
const open = (nights: number, fame = 0, seed = 1): Night => {
    const rand = seededRand(seed);
    return newNight(buildStock(vocab, rand), rand, { memory: { ...emptyMemory(), nights, fame }, rules: rulesAt(nights) });
};

describe('Chợ Đêm, the long run (#220)', () => {
    it('opens one rule a night, and the first night has none', () => {
        expect(Object.values(rulesAt(0)).some(Boolean)).toBe(false);
        expect(ruleOpening(0)).toBeNull();
        RULES.forEach((r, i) => {
            expect(r.nights).toBe(i + 1);
            expect(ruleOpening(r.nights)?.id).toBe(r.id);
        });
        expect(rulesAt(99)).toEqual(ALL_RULES);
    });

    it('a first night never has pairs, events, hagglers or swindlers', () => {
        for (let seed = 1; seed < 60; seed++) {
            let n = open(0, 0, seed);
            const rand = seededRand(seed + 1000);
            expect(n.events.every((e) => e === null)).toBe(true);
            for (let k = 0; k < 12 && n.order; k++) {
                expect(['kind', 'ask']).toContain(n.order.kind);
                if (n.order.kind === 'kind') expect(n.order.count).toBe(1);
                const o = n.order;
                const id = o.kind === 'ask' ? o.cardId : n.hand.find((h) => o.kind === 'kind' && n.goods[h].topic === o.topic)!;
                n = sell({ ...n, session: 1, revenue: [0, 0] }, [{ id, proof: 'pick', right: true }], rand).night;
                if (n.stage !== 'serve') break;
            }
        }
        for (let s = 0; s < 40; s++) expect(offers({ ...open(0), stage: 'shop' }, seededRand(s)).some((o) => o.kind === 'charm' && o.charm === 'abacus')).toBe(false);
    });

    it('asks less on the first nights and more of a bigger stall', () => {
        const per = (n: Night) => sessionTarget(n, 0) / n.unit;
        expect(per(open(0))).toBeLessThan(per(open(1)));
        expect(per(open(1))).toBeLessThan(per(open(6)));
        expect(per(open(6, 80))).toBeGreaterThan(per(open(6)));
        // The shared night is the same for every stall
        const rand = seededRand(4);
        const daily = newNight(buildStock(vocab, rand), rand, { memory: { ...emptyMemory(), nights: 9, fame: 80 }, seed: 4 });
        expect(daily.mult).toBe(1);
        expect(daily.charms).toEqual([]);
    });

    it('grows with sessions sold through, never shrinks, and opens with a charm from the third size', () => {
        STALLS.forEach((s, i) => expect(stallAt(s.fame)).toBe(i));
        expect(open(6, STALLS[1].fame).charms).toHaveLength(0);
        expect(open(6, STALLS[2].fame).charms).toHaveLength(1);
        const n: Night = { ...open(1, 3), results: [true, false, true, true] };
        expect(grewTo(n)).toBe(1);
        const mem = remember({ ...emptyMemory(), nights: 1, fame: 3 }, n, null);
        expect(mem).toMatchObject({ nights: 2, fame: 6 });
        expect(grewTo({ ...n, results: [false] })).toBeNull();
        expect(remember(mem, { ...n, results: [false] }, null).fame).toBe(6);
    });

    it('a guest asks their own question, skips cards already sold, and falls back to typing', () => {
        const rand = seededRand(2);
        const stock = buildStock(vocab, rand);
        const round = (id: string) => ({ cardId: id, prompt: 'p', options: ['a', 'b'], answer: 0 });
        const guest = { mode: 'liar' as const, name: 'x', line: 'y', rounds: [round(stock[0].id), round(stock[1].id)] };
        const late = (used: string[]): Night => {
            const n = newNight(stock, rand, { rules: ALL_RULES, guest });
            const last: Night = { ...n, session: SESSIONS, revenue: [0, 0, 0, 0], hand: n.hand.filter((h) => !used.includes(h)), pile: n.pile.filter((h) => !used.includes(h)) };
            return sell({ ...last, order: { kind: 'ask', cardId: stock[5].id, text: '', inHand: false } }, [{ id: stock[5].id, proof: 'type', right: true }], rand).night;
        };
        expect(late([]).order).toMatchObject({ kind: 'quiz', cardId: stock[0].id, mode: 'liar' });
        expect(late([stock[0].id]).order).toMatchObject({ kind: 'quiz', cardId: stock[1].id });
        expect(late([stock[0].id, stock[1].id]).order).toMatchObject({ kind: 'ask' });
        // Not before their night
        expect(newNight(stock, rand, { rules: rulesAt(3), guest }).guest).toBeNull();
    });

    it('finds guests for both decks, and still sends the typing customer sometimes', () => {
        for (const cards of [VOCAB_DATABASE, TALK_CARDS]) {
            const deck = cards as unknown as GameCard[];
            const seen = Array.from({ length: 80 }, (_, i) => guestFor(deck.slice(i, i + 20), deck, [], seededRand(i))?.mode ?? 'typed');
            expect(seen).toContain('typed');
            expect(seen.some((m) => m !== 'typed')).toBe(true);
            for (const m of seen) if (m !== 'typed') expect(GUESTS[m]).toBeTruthy();
        }
    });

    it('regulars tell a chapter when they warm to you, once', () => {
        expect([0, 1, 2, 3, 5, 6, 20].map(chaptersOpen)).toEqual([0, 1, 1, 2, 2, 3, 3]);
        for (const id of REGULAR_IDS) expect(STORIES[id]).toHaveLength(CHAPTER_AT.length);
        const base = open(1);
        const visit = (right: boolean, owed = false) => ({ id: 'tu' as const, session: 0, cardIds: ['x'], right, owed });
        const n: Night = { ...base, affinity: { ...base.affinity, tu: 3 }, visits: [visit(true, true)] };
        expect(affinityBefore(n, 'tu')).toBe(1);
        expect(newChapters(n).map((c) => c.chapter.title)).toEqual([STORIES.tu[1].title]);
        expect(newChapters({ ...n, visits: [visit(false)] })).toEqual([]);
    });
});

describe('the stall’s memory on the device', () => {
    beforeEach(() => localStorage.clear());
    it('keeps fame, and gives players from before it a fair start', () => {
        saveMemory({ ...emptyMemory(), nights: 3, fame: 7 });
        expect(loadMemory()).toMatchObject({ nights: 3, fame: 7 });
        localStorage.setItem('lexica-market', JSON.stringify({ v: 1, regulars: {}, nights: 5, daily: { '2026-12-20': { score: 10, sessions: 3 }, '2026-12-21': { score: 10, sessions: 4 } } }));
        expect(loadMemory().fame).toBe(3 + 4 + 2 * 3);
    });
});

it('wrong options have the shape of the right one', () => {
    const bank = [...VOCAB_DATABASE, ...TALK_CARDS] as unknown as GameCard[];
    for (const deck of [VOCAB_DATABASE, TALK_CARDS] as unknown as GameCard[][])
        for (const q of [...blitzRounds(deck, bank, 30, seededRand(5)), ...listenRounds(deck, bank, 30, seededRand(6))])
            expect(new Set(q.options.map((o) => /\s/.test(o.trim()))).size).toBe(1);
});

describe('dealing weak words first', () => {
    const cards = Array.from({ length: 40 }, (_, i) => ({ id: `${i}`, need: i < 20 ? 0.9 : 0 }));
    it('puts words close to being forgotten nearer the front, without a fixed order', () => {
        let weak = 0;
        for (let s = 0; s < 100; s++) weak += deal(cards, seededRand(s)).slice(0, 10).filter((c) => c.need > 0).length;
        expect(weak / 1000).toBeGreaterThan(0.7);
        expect(weak / 1000).toBeLessThan(0.98);
        expect(deal(cards, seededRand(1)).map((c) => c.id)).not.toEqual(deal(cards, seededRand(2)).map((c) => c.id));
        expect(new Set(deal(cards, seededRand(3)).map((c) => c.id)).size).toBe(40);
    });
});
