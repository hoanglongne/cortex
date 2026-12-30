import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { readIncoming } from '../../app/lib/dial/extract';
import { markRead, pickReads, readIds, withCards, type Read, type ReadText } from '../../app/lib/dial/reads';

const pub = (f: string) => join(process.cwd(), 'public', f);
const texts = (JSON.parse(readFileSync(join(process.cwd(), 'app/data/reads.json'), 'utf8')) as { reads: ReadText[] }).reads;

describe('what the share sheet and a paste bring in', () => {
    const link = 'https://vnexpress.net/mot-bai-bao-4900001.html';
    it('opens the link of a news app that shares its headline too', () => {
        const headline = 'Người trẻ chọn sống chậm giữa thành phố lớn, nhiều chuyên gia cho là xu hướng bền vững';
        expect(readIncoming(`${headline}\n${link}`)).toEqual({ kind: 'link', url: link });
        expect(readIncoming(` ${link}. `)).toEqual({ kind: 'link', url: link });
    });
    it('reads a post as text even with a link in it, and says no to a bare link it cannot open', () => {
        const post = `${'Hôm nay mình muốn kể một chuyện khá dài. '.repeat(3)} https://example.com/x`;
        expect(readIncoming(post)?.kind).toBe('text');
        expect(readIncoming('https://www.facebook.com/share/p/abc')?.kind).toBe('site');
        expect(readIncoming(`${'Một bài dài. '.repeat(60)} ${link}`)?.kind).toBe('text');
        expect(readIncoming('   ')).toBeNull();
    });
});

describe('ready texts', () => {
    const all = withCards(texts);
    it('each has enough words Blend can swap, and is short', () => {
        for (const r of all) {
            expect(r.cards.length, r.id).toBeGreaterThanOrEqual(7);
            expect(r.minutes, r.id).toBeLessThanOrEqual(3);
        }
        expect(new Set(all.map((r) => r.id)).size).toBe(all.length);
    });
    beforeEach(() => localStorage.clear());
    it('offers texts with the learner’s words first and read ones last', () => {
        const mk = (id: string, cards: string[]): Read => ({ id, title: id, paragraphs: [], minutes: 2, cards });
        const some = [mk('a', ['v001']), mk('b', ['v001', 'v002', 'v003', 'v004']), mk('c', [])];
        const learned = new Set(['v001', 'v002', 'v003', 'v004']);
        expect(pickReads(some, learned, [], 1)[0].id).toBe('b');
        expect(pickReads(some, learned, ['b'], 1).at(-1)!.id).toBe('b');
        markRead('x'); markRead('y'); markRead('x');
        expect(readIds()).toEqual(['y', 'x']);
    });
    it('changes the order from day to day for a new learner', () => {
        const first = [1, 2, 3, 4, 5].map((d) => pickReads(all, new Set(), [], d)[0].id);
        expect(new Set(first).size).toBeGreaterThan(1);
    });
});

/** Android only offers Lexica in the share sheet once it is installed, and it cannot install with a missing icon. */
describe('web app manifest', () => {
    const m = JSON.parse(readFileSync(pub('manifest.json'), 'utf8')) as { icons: { src: string; sizes: string; purpose: string }[]; share_target: { action: string; params: Record<string, string> } };
    it('every icon is a real file of the size it says', () => {
        for (const i of m.icons) {
            const file = pub(i.src.replace(/^\//, ''));
            expect(existsSync(file), i.src).toBe(true);
            const b = readFileSync(file);
            expect(`${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`, i.src).toBe(i.sizes);
        }
        expect(m.icons.some((i) => i.purpose === 'any' && i.sizes === '192x192')).toBe(true);
        expect(m.icons.some((i) => i.purpose === 'any' && i.sizes === '512x512')).toBe(true);
    });
    it('shares go to Blend', () => expect(m.share_target.action).toBe('/blend'));
});
