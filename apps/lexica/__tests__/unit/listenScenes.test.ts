import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import CLIPS from '../../app/data/listenClips.json';
import { CHATS, clipLines, ORDERS, TRIPS } from '../../app/data/listenScenes';
import { getCard, isTooEasy } from '../../app/lib/content/repository';
import { checkOrder, CUSTOMERS, highlight, markPlayed, nextChat, nextOrders, nextTrip, rankScenes, readPlayed, sceneForToday, sceneScore } from '../../app/lib/games/scenes';

const DIR = join(__dirname, '../../public/listen');

describe('listening scenes: content', () => {
    it('has a clip made from the current text for every line, and no leftovers', () => {
        const lines = clipLines();
        expect(new Set(lines.map((l) => l.id)).size).toBe(lines.length);
        // A failure here means a line changed: run `npm run scenes` in tools/lexica-voices.
        const clips = CLIPS as Record<string, { text: string; seconds: number; wave: number[] }>;
        expect(lines.filter((l) => clips[l.id]?.text !== l.text || !existsSync(join(DIR, `${l.id}.mp3`))).map((l) => l.id)).toEqual([]);
        expect(readdirSync(DIR).length).toBe(lines.length);
        expect(lines.filter((l) => !(clips[l.id].seconds > 0.8 && clips[l.id].seconds < 14)).map((l) => l.id)).toEqual([]);
    });

    it('marks only words that are really said', () => {
        const all = [...CHATS.flatMap((c) => c.turns), ...ORDERS, ...TRIPS.flatMap((t) => t.calls)];
        for (const x of all) for (const m of x.marks) expect(x.say).toContain(m);
        expect(highlight('a rain check, please', ['rain check'])).toEqual([{ text: 'a ', on: false }, { text: 'rain check', on: true }, { text: ', please', on: false }]);
    });

    it('turns on phrases that are still taught', () => {
        const ids = [...CHATS.flatMap((c) => c.turns), ...TRIPS.flatMap((t) => t.calls)].flatMap((x) => (x.phrase?.card ? [x.phrase.card] : []));
        expect(ids.length).toBeGreaterThan(25);
        expect(ids.filter((id) => !getCard(id) || isTooEasy(id))).toEqual([]);
    });

    it('gives every message one right and two wrong answers, all different', () => {
        for (const t of CHATS.flatMap((c) => c.turns)) expect(new Set([t.ok, ...t.no.map(([r]) => r)]).size).toBe(3);
    });

    it('can always be ordered from the slip', () => {
        for (const o of ORDERS) {
            expect(o.menu).toHaveLength(4);
            for (const i of Object.keys(o.want)) expect(o.menu).toContain(i);
            for (const e of o.with) expect(o.extras).toContain(e);
            expect(checkOrder(o, o.want, new Set(o.with))).toEqual({ items: [], extras: [] });
        }
        expect(checkOrder(ORDERS[0], { latte: 1, cookie: 1 }, new Set(['oat']))).toEqual({ items: ['cookie'], extras: ['togo'] });
    });

    it('offers the new gate or time as the right answer, and one call for another flight per trip', () => {
        for (const t of TRIPS) {
            expect(t.calls.filter((c) => c.answer === 'other')).toHaveLength(1);
            for (const c of t.calls) {
                const value = c.set?.gate ?? c.set?.time;
                if (value) expect(c.options[c.answer as number]).toMatch(new RegExp(` ${value}$`));
            }
        }
    });
});

describe('listening scenes: which one comes next', () => {
    beforeEach(() => localStorage.clear());

    it('goes through every scene before one comes back, my phrases first', () => {
        expect(nextChat({}, () => false).id).toBe(CHATS[0].id);
        const exam = CHATS.find((c) => c.id === 'exam')!;
        const mine = new Set(exam.turns.map((t) => t.phrase.card));
        expect(nextChat({}, (id) => mine.has(id)).id).toBe('exam');
        const seen: string[] = [];
        for (let i = 0; i < CHATS.length; i++) {
            const s = nextChat(readPlayed(), () => false);
            seen.push(s.id);
            markPlayed('voice', [s.id], i + 1);
        }
        expect(new Set(seen).size).toBe(CHATS.length);
        expect(nextChat(readPlayed(), () => false).id).toBe(seen[0]);
        expect(rankScenes('airport', TRIPS, { 'airport:bangkok': 5 })[0].id).toBe('tokyo');
        expect(nextTrip({}).id).toBe('bangkok');
    });

    it('sends three different customers, and all orders come round', () => {
        const seen = new Set<string>();
        for (let i = 0; i < 6; i++) {
            const os = nextOrders(readPlayed());
            expect(new Set(os.map((o) => o.who)).size).toBe(CUSTOMERS);
            os.forEach((o) => seen.add(o.id));
            markPlayed('order', os.map((o) => o.id), i + 1);
        }
        expect(seen.size).toBe(ORDERS.length);
    });

    it('survives a broken log, and picks the daily scene by branch', () => {
        localStorage.setItem('lexica-scenes-played', '[oops');
        expect(readPlayed()).toEqual({});
        expect(sceneForToday('talk', 4)).toBe('voice');
        expect([sceneForToday('cert', 4), sceneForToday('cert', 5)]).toEqual(['airport', 'order']);
        expect(sceneScore({ first: 2, total: 3 })).toBe(35);
    });
});
