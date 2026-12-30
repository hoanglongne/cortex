import { describe, expect, it } from 'vitest';
import { blendBadge, blendPreamble, blendState, eventsFromPage } from '../../app/lib/dial/blendBrowser';

describe('blendState', () => {
    it('keeps review times and known words for real cards only', () => {
        const s = blendState({
            cardProgress: { v004: { nextReviewAt: 5 }, v078: { nextReviewAt: 'x' }, junk: { nextReviewAt: 9 } },
            dialKnown: { v100: 7, bad: 1, v101: 'no' },
        });
        expect(s).toEqual({ due: { v004: 5 }, known: { v100: 7 }, learned: 1, branch: 'cert' });
    });
    it('copes with an empty store', () => {
        expect(blendState(null)).toEqual({ due: {}, known: {}, learned: 0, branch: 'cert' });
    });
    it('carries Giao tiếp phrases and the branch', () => {
        const s = blendState({ cardProgress: { g028: { nextReviewAt: 5 } }, dialKnown: { g031: 7 }, path: { branch: 'talk' } });
        expect(s).toEqual({ due: { g028: 5 }, known: { g031: 7 }, learned: 1, branch: 'talk' });
    });
});

describe('blendPreamble', () => {
    it('hands the script a lexica block it can parse', () => {
        const line = blendPreamble({ due: { v004: 5 }, known: {}, learned: 1, branch: 'cert' });
        expect(line.startsWith('window.__LEXICA_BLEND__ = ')).toBe(true);
        const json = JSON.parse(line.replace('window.__LEXICA_BLEND__ = ', '').replace(/;\s*$/, ''));
        expect(json.lexica.due).toEqual({ v004: 5 });
    });
});

describe('eventsFromPage', () => {
    const now = 1_000_000;
    it('accepts taps and known words from the page', () => {
        const ev = eventsFromPage({ type: 'lexica-blend', events: [{ kind: 'tap', cardId: 'v004', at: now }, { kind: 'known', cardId: 'v078', at: now }] }, now);
        expect(ev.map((e) => e.kind)).toEqual(['tap', 'known']);
    });
    it('drops other messages and malformed events', () => {
        expect(eventsFromPage({ type: 'other', events: [] }, now)).toEqual([]);
        expect(eventsFromPage({ type: 'lexica-blend', events: [{ kind: 'tap', cardId: '<script>', at: now }, { kind: 'evil', cardId: 'v004', at: now }] }, now)).toEqual([]);
        expect(eventsFromPage(null, now)).toEqual([]);
    });
});

describe('blendBadge', () => {
    it('keeps the script text intact and parses as one expression', () => {
        const body = "var s = 'a\\nb'; window.__ran = (window.__ran || 0) + 1;";
        const out = blendBadge(body, 3);
        expect(out).toContain(body);
        expect(() => new Function(out)).not.toThrow();
    });

    it('waits for the body when injected early, and runs once however often it is injected', () => {
        const w = window as unknown as { __ran?: number; __lexicaBlendOn?: number };
        delete w.__ran; delete w.__lexicaBlendOn;
        const run = new Function(blendBadge('window.__ran = (window.__ran || 0) + 1;', 3));
        const body = document.body;
        body.remove();
        run(); run();
        expect(w.__ran).toBeUndefined();
        document.documentElement.append(body);
        document.dispatchEvent(new Event('DOMContentLoaded'));
        run();
        expect(w.__ran).toBe(1);
    });
});
