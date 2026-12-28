import { describe, expect, it } from 'vitest';
import { TALK_CARDS } from '../../app/data/talkCards';
import { VOCAB_DATABASE } from '../../app/data/vocabCards';
import {
    BOSS_ASKS, buildStock, canSell, CUSTOMERS, daySeed, emptyMemory, EVENTS, freshness, haggle, haggleQuestion, judge, meaningChoices,
    newNight, nightScore, offers, pass, price, proofFor, randFor, remember, rollEvents, seededRand, sell, SESSIONS, shareText, STOCK_SIZE,
    sweep, take, toGoods, typedOk, type Goods, type Night, type NightOptions,
} from '../../app/lib/games/market';
import type { UserCardProgress } from '../../app/lib/eloAlgorithm';

const NOW = Date.UTC(2026, 11, 8);
const DAY = 86_400_000;
/** Seeded random, so runs repeat. */
const seeded = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const prog = (id: string, ago: number, interval: number, state: UserCardProgress['state'] = 'sprout'): UserCardProgress =>
    ({ cardId: id, state, lastReviewedAt: NOW - ago * DAY, nextReviewAt: NOW - ago * DAY + interval * DAY, reviewCount: 3, wrongCount: 0 });

function goodsFrom(cards: readonly (typeof VOCAB_DATABASE)[number][] | typeof TALK_CARDS, n: number, rand = seeded(1)): Goods[] {
    return cards.slice(0, n).map((c, i) => toGoods(c as never, prog(c.id, 1 + (i % 6), 1 + ((i * 7) % 9), i % 4 === 0 ? 'gold' : 'sprout'), NOW)).map((g) => ({ ...g, r: g.r * (0.8 + rand() * 0.2) }));
}

/** Plays a whole night: sells whatever the order allows, each proof right with chance `skill`. */
function play(goods: Goods[], skill: number, seed: number, opts: NightOptions = {}): Night {
    const rand = seeded(seed);
    let n = newNight(buildStock(goods, rand), rand, opts);
    for (let guard = 0; guard < 200 && n.stage !== 'over'; guard++) {
        if (n.stage === 'shop') { n = take(n, offers(n, rand)[0], goods, rand); continue; }
        const o = n.order!;
        if (o.kind === 'swindle') { n = judge(n, rand() < skill ? o.honest : !o.honest, rand).night; continue; }
        if (o.kind === 'haggle' && !o.won) { n = haggle(n, rand() < skill, rand); continue; }
        let ids: string[] = [];
        if (o.kind === 'ask' || o.kind === 'haggle' || o.kind === 'quiz') ids = [o.cardId];
        else ids = n.hand.filter((id) => n.goods[id].topic === o.topic).slice(0, o.count);
        if (!canSell(n, ids)) { n = pass(n, rand); continue; }
        n = sell(n, ids.map((id) => ({ id, proof: proofFor(n, id), right: rand() < skill })), rand).night;
    }
    return n;
}

describe('Chợ Đêm, P1 (#220)', () => {
    const vocab = goodsFrom(VOCAB_DATABASE, 120);
    const talk = goodsFrom(TALK_CARDS, 120);

    it('pays more for words close to being forgotten', () => {
        expect(freshness(1)).toBe(1);
        expect(freshness(0.5)).toBe(2);
        expect(freshness(0.9)).toBeCloseTo(1.2);
    });

    it('stocks mostly weak words, and the weakest ones', () => {
        const stock = buildStock(vocab, seeded(3));
        expect(stock).toHaveLength(STOCK_SIZE);
        const weakest = [...vocab].sort((a, b) => a.r - b.r)[0];
        expect(stock.some((g) => g.id === weakest.id)).toBe(true);
        expect(stock.filter((g) => g.r < 0.92).length).toBeGreaterThanOrEqual(12);
    });

    it('turns held words Vietnamese-side up, so selling them is typing', () => {
        const held = toGoods(VOCAB_DATABASE[0] as never, prog(VOCAB_DATABASE[0].id, 1, 10, 'mastered'), NOW);
        const fresh = toGoods(VOCAB_DATABASE[1] as never, prog(VOCAB_DATABASE[1].id, 1, 2), NOW);
        expect(held.face).toBe('vi');
        expect(fresh.face).toBe('en');
    });

    it('a night has three sessions of customers and a hard customer, and always ends', () => {
        const n = play(vocab, 1, 7);
        expect(n.stage).toBe('over');
        expect(n.results).toHaveLength(SESSIONS + 1);
        expect(n.answers.length).toBeGreaterThan(SESSIONS * CUSTOMERS * 0.5);
        expect(n.answers.length).toBeLessThanOrEqual(SESSIONS * CUSTOMERS * 2 + BOSS_ASKS);
    });

    it('works with a phrase-only (Giao tiếp) stall', () => {
        const n = play(talk, 1, 11);
        expect(n.stage).toBe('over');
        expect(n.results.length).toBeGreaterThanOrEqual(SESSIONS);
    });

    it('is beatable by a learner who knows the words, and hard for one who guesses', () => {
        // Tuned by simulation: a player who sells blindly, each proof right with chance `skill`.
        const runs = (skill: number, goods: Goods[]) => Array.from({ length: 80 }, (_, i) => play(goods, skill, 100 + i));
        const survive = (ns: Night[]) => ns.filter((n) => n.reputation > 0).length / ns.length;
        for (const goods of [vocab, talk]) {
            expect(survive(runs(1, goods))).toBeGreaterThan(0.85);
            expect(survive(runs(0.9, goods))).toBeGreaterThan(0.7);
            expect(survive(runs(0.4, goods))).toBeLessThan(0.35);
        }
        // Knowing more always scores more on average
        const mean = (ns: Night[]) => ns.reduce((s, n) => s + nightScore(n), 0) / ns.length;
        expect(mean(runs(0.95, vocab))).toBeGreaterThan(mean(runs(0.6, vocab)));
    });

    it('spoils a wrong card for the night and records every answer', () => {
        const rand = seeded(5);
        let n = newNight(buildStock(vocab, rand), rand);
        for (let k = 0; k < 50 && n.order?.kind !== 'ask'; k++) n = { ...n, order: newNight(buildStock(vocab, rand), rand).order };
        n = { ...n, order: { kind: 'ask', cardId: n.hand[0], text: '', inHand: true } };
        const id = n.hand[0];
        n = sell(n, [{ id, proof: 'pick', right: false }], rand).night;
        expect(n.spoiled).toContain(id);
        expect(n.hand).not.toContain(id);
        expect(n.answers).toEqual([{ cardId: id, correct: false }]);
    });

    it('sells a topic set with a combo', () => {
        const rand = seeded(9);
        const base = newNight(buildStock(vocab, rand), rand);
        const [a, b] = base.hand;
        const same = { ...base, goods: { ...base.goods, [b]: { ...base.goods[b], topic: base.goods[a].topic } } };
        const n: Night = { ...same, order: { kind: 'kind', topic: same.goods[a].topic, count: 2, text: '' } };
        expect(canSell(n, [a, b])).toBe(true);
        const one = sell({ ...n, order: { kind: 'kind', topic: n.goods[a].topic, count: 1, text: '' } }, [{ id: a, proof: 'pick', right: true }], rand).gained;
        const two = sell(n, [{ id: a, proof: 'pick', right: true }, { id: b, proof: 'pick', right: true }], rand).gained;
        expect(two).toBeGreaterThan(one * 2);
    });

    it('the broom redraws the hand once a session', () => {
        const rand = seeded(13);
        const n = { ...newNight(buildStock(vocab, rand), rand), charms: ['broom' as const] };
        const swept = sweep(n, rand);
        expect(swept.broomUsed).toBe(true);
        expect(sweep(swept, rand)).toBe(swept);
    });

    it('checks typed answers kindly but not loosely', () => {
        expect(typedOk('  Abundant ', 'ABUNDANT')).toBe(true);
        expect(typedOk('abundnt', 'abundant')).toBe(true);
        expect(typedOk('abund', 'abundant')).toBe(false);
        expect(typedOk("i'm all ears", "I'm all ears")).toBe(true);
        expect(typedOk('I’m all ears!', "I'm all ears")).toBe(true);
        expect(typedOk('cat', 'car')).toBe(false);
    });

    it('offers three meanings with the right one', () => {
        const g = vocab[0];
        const { options, answer } = meaningChoices(g, VOCAB_DATABASE as never, seeded(2));
        expect(options).toHaveLength(3);
        expect(options[answer]).toBe(g.meaning);
    });

    it('a session can end by letting customers go, and a charm is never held twice', () => {
        const rand = seeded(21);
        let n = newNight(buildStock(vocab, rand), rand);
        for (let k = 0; k < CUSTOMERS; k++) n = pass(n, rand);
        expect(n.stage).toBe('shop');
        expect(n.reputation).toBe(2);
        const once = take(n, { kind: 'charm', charm: 'mirror' }, vocab, rand);
        const twice = take({ ...once, stage: 'shop' }, { kind: 'charm', charm: 'mirror' }, vocab, rand);
        expect(twice.charms.filter((c) => c === 'mirror')).toHaveLength(1);
    });

    // ── P2 ──────────────────────────────────────────────────────────────

    it('rolls events from the second session on, never the same one twice', () => {
        for (let i = 0; i < 200; i++) {
            const e = rollEvents(seeded(i));
            expect(e).toHaveLength(SESSIONS);
            expect(e[0]).toBeNull();
            if (e[1]) expect(e[2]).not.toBe(e[1]);
            expect(e[2]).not.toBe('tourists');
        }
    });

    it('pays more during an event', () => {
        const rand = seeded(31);
        const n = newNight(buildStock(vocab, rand), rand);
        const id = n.hand[0];
        const plain = price({ ...n, session: 1, events: [null, null, null], order: null }, id, 'pick');
        const rain = price({ ...n, session: 1, events: [null, 'rain', null], order: null }, id, 'pick');
        expect(rain).toBeCloseTo(plain * EVENTS.rain.mult);
    });

    it('haggling: right pays more than the first offer, wrong sends the customer away', () => {
        const rand = seeded(33);
        const base = { ...newNight(buildStock(vocab, rand), rand), session: 1 };
        const id = base.hand[0];
        const n: Night = { ...base, order: { kind: 'haggle', cardId: id, text: '', won: false } };
        const offer = sell(n, [{ id, proof: 'pick', right: true }], rand).gained;
        const won = haggle(n, true, rand);
        expect(won.order).toMatchObject({ kind: 'haggle', won: true });
        expect(sell(won, [{ id, proof: 'pick', right: true }], rand).gained).toBeGreaterThan(offer * 2);
        const lost = haggle(n, false, rand);
        expect(lost.served).toBe(n.served + 1);
        expect(lost.hand).toContain(id);
        expect(lost.haggles.lost).toBe(1);
    });

    it('asks a haggle question with the right answer among the options', () => {
        const g = vocab.find((x) => x.nuance)!;
        const q = haggleQuestion(g, vocab, seeded(4))!;
        expect(q.options.length).toBeGreaterThanOrEqual(2);
        expect(g.nuance!.options.map((o) => o.text)).toContain(q.options[q.answer]);
        const t = talk[0];
        const qt = haggleQuestion(t, talk, seeded(4))!;
        expect(qt.options).toHaveLength(3);
        expect(qt.options[qt.answer]).toBe(t.situation!.model.replace(new RegExp(t.word, 'i'), '___'));
        expect(qt.options.join(' ').toLowerCase()).not.toContain(t.word.toLowerCase());
    });

    it('swindlers: catching a lie pays, believing one costs, calling the truth a lie loses the sale', () => {
        const rand = seeded(35);
        const base = { ...newNight(buildStock(vocab, rand), rand), session: 1, revenue: [0, 100] };
        const id = base.hand[0];
        const lie: Night = { ...base, order: { kind: 'swindle', cardId: id, text: '', claim: 'sai', honest: false } };
        const truth: Night = { ...base, order: { kind: 'swindle', cardId: id, text: '', claim: base.goods[id].meaning, honest: true } };
        const caught = judge(lie, false, rand);
        expect(caught.right).toBe(true);
        expect(caught.gained).toBeGreaterThan(0);
        expect(caught.night.hand.concat(caught.night.pile)).toContain(id);
        const fooled = judge(lie, true, rand);
        expect(fooled.right).toBe(false);
        expect(fooled.gained).toBeLessThan(0);
        expect(fooled.night.spoiled).toContain(id);
        const fair = judge(truth, true, rand);
        expect(fair.right).toBe(true);
        expect(fair.night.sold).toContain(id);
        const rude = judge(truth, false, rand);
        expect(rude.right).toBe(false);
        expect(rude.gained).toBe(0);
        expect(rude.night.answers.at(-1)).toEqual({ cardId: id, correct: false });
    });

    it('a regular remembers a word you sold them wrong, and asks for it next night', () => {
        const rand = seeded(37);
        const stock = buildStock(vocab, rand);
        let n = newNight(stock, rand);
        const id = n.hand[0];
        n = { ...n, regularsLeft: ['tu'], order: { kind: 'ask', cardId: id, text: '', inHand: true, regular: 'tu' } };
        n = sell(n, [{ id, proof: 'pick', right: false }], rand).night;
        expect(n.owed.tu).toContain(id);
        const mem = remember(emptyMemory(), n, null);
        expect(mem.regulars.tu?.owed).toContain(id);
        // Next night, from a stock without the word: it is still asked, from memory, typed.
        const other = buildStock(vocab.filter((g) => g.id !== id), rand);
        let next = newNight(other, rand, { memory: mem, all: vocab });
        expect(next.regularsLeft[0]).toBe('tu');
        for (let k = 0; k < 40 && !(next.order?.kind === 'ask' && next.order.owed); k++) next = { ...next, order: newNight(other, seeded(100 + k), { memory: mem, all: vocab }).order };
        expect(next.order).toMatchObject({ kind: 'ask', cardId: id, owed: true, inHand: false, regular: 'tu' });
        expect(proofFor(next, id)).toBe('type');
        const after = sell(next, [{ id, proof: 'type', right: true }], rand).night;
        expect(after.owed.tu).not.toContain(id);
        expect(after.affinity.tu).toBe(2);
    });

    it('the shared daily night deals the same events and dice to everyone', () => {
        const seed = daySeed('2026-12-09');
        expect(daySeed('2026-12-09')).toBe(seed);
        expect(daySeed('2026-12-10')).not.toBe(seed);
        const stock = buildStock(vocab, seeded(3));
        const a = newNight(stock, seededRand(seed), { seed });
        const b = newNight(stock, seededRand(seed), { seed });
        expect(a.events).toEqual(b.events);
        expect(a.order).toEqual(b.order);
        expect(randFor(a)()).toBe(randFor(b)());
        expect(randFor({ ...a, seed: null })).toBe(Math.random);
        const done = play(vocab, 1, 3);
        expect(shareText(done, '2026-12-09')).toMatch(/^Chợ Đêm · phiên chung 9\/12\n/);
        expect(shareText(done, '2026-12-09')).not.toContain(done.goods[done.sold[0]]?.word ?? '§');
    });

    it('keeps the first daily result of a day', () => {
        const n = play(vocab, 1, 3);
        const once = remember(emptyMemory(), n, '2026-12-09');
        const twice = remember(once, { ...n, revenue: [0] }, '2026-12-09');
        expect(twice.daily['2026-12-09']).toEqual(once.daily['2026-12-09']);
        expect(twice.nights).toBe(2);
    });
});
