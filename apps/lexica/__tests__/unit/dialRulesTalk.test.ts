import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DIAL_RULES, ENOUGH_TALK, ownBranch, rulesFor } from '../../app/lib/dial/allRules';
import { compileRules, findHits } from '../../app/lib/dial/match';
import { pickReads, withCards, type ReadText } from '../../app/lib/dial/reads';
import { DIAL_RULES_TALK } from '../../app/lib/dial/rulesTalk';
import { tipFacts } from '../../app/lib/dial/tipCard';
import { TALK_CARDS, TALK_RETIRED } from '../../app/data/talkCards';

const none = new Set<string>();
const idx = compileRules(DIAL_RULES_TALK);
const read = (t: string) => findHits(t, idx).map((h) => `${h.vi}=${h.en}`);
const texts = (JSON.parse(readFileSync(join(process.cwd(), 'app/data/reads.json'), 'utf8')) as { reads: ReadText[] }).reads;

describe('rules for Giao tiếp phrases', () => {
    it('each shows the exact phrase of a card that is still dealt', () => {
        const byId = new Map(TALK_CARDS.map((c) => [c.id, c]));
        for (const r of DIAL_RULES_TALK) {
            expect(byId.get(r.cardId)?.word, r.cardId).toBe(r.en);
            expect(TALK_RETIRED.has(r.cardId), r.cardId).toBe(false);
            expect(r.vi.length, r.cardId).toBeGreaterThan(0);
        }
        expect(new Set(DIAL_RULES_TALK.map((r) => r.cardId)).size).toBeGreaterThan(400);
    });
    it('a phrase with "I" in it replaces the speaker too, only where a clause starts', () => {
        expect(read('Mình hết tiền rồi.')).toEqual(["Mình hết tiền rồi=I'm broke"]);
        expect(read('Thôi, mình cháy túi.')).toEqual(["mình cháy túi=I'm broke"]);
        expect(read('Bạn của mình cháy túi.')).toEqual([]);
        expect(read('Mình cũng không.')).toEqual(['Mình cũng không=me neither']);
        expect(read('Mình cũng không biết.')).toEqual([]);
        expect(read('Tối qua mình nổi nóng.')).toEqual(['nổi nóng=lose my temper']);
        expect(read('Tối qua ông ấy nổi nóng.')).toEqual([]);
    });
    it('leaves look-alikes alone', () => {
        for (const t of ['Mức phí được miễn là vé tham quan.', 'Hiệu trưởng trực tiếp quản lý trường.', 'Theo tìm hiểu của phóng viên, giá tăng.',
            'Năm nay thịt làm giá tăng mạnh.', 'Việc này làm thay đổi cả thành phố.', 'Cả nhà chưa hết tiền điện.', 'Thuốc có tác dụng chống viêm.']) expect(read(t), t).toEqual([]);
    });
});

describe('rules by branch', () => {
    const en = (t: string, branch: 'cert' | 'talk', learned: ReadonlySet<string> = none) => findHits(t, compileRules(rulesFor(branch, learned))).map((h) => h.en);
    it('Giao tiếp reads the phrase, Chứng chỉ the word, or the phrase once it is learned', () => {
        const t = 'Vì trời mưa, cả nhóm quyết định trì hoãn.';
        expect(en(t, 'talk')).toContain('put off');
        expect(en(t, 'cert')).not.toContain('put off');
        expect(en(t, 'cert', new Set(['g484']))).toContain('put off');
        expect(rulesFor('cert', none)).toBe(DIAL_RULES);
    });
    it('drops new exam words once a text has enough phrases', () => {
        const hit = (cardId: string) => ({ cardId, en: 'x', vi: 'x', start: 0, end: 1 });
        const phrases = Array.from({ length: ENOUGH_TALK }, (_, i) => hit(`g10${i}`));
        expect(ownBranch([phrases, [hit('v001'), hit('v002')]], 'talk', new Set(['v002']))[1].map((h) => h.cardId)).toEqual(['v002']);
        expect(ownBranch([phrases.slice(1), [hit('v001')]], 'talk', none)[1]).toHaveLength(1);
        expect(ownBranch([phrases, [hit('v001')]], 'cert', none)[1]).toHaveLength(1);
    });
});

describe('ready texts for Giao tiếp', () => {
    it('come first there, have enough phrases, and are not offered on Chứng chỉ', () => {
        const all = withCards(texts, 'talk');
        const talk = all.filter((r) => r.branch === 'talk');
        expect(talk.length).toBeGreaterThanOrEqual(16);
        for (const r of talk) {
            expect(r.cards.length, r.id).toBeGreaterThanOrEqual(7);
            expect(r.cards.every((c) => c.startsWith('g')), r.id).toBe(true);
        }
        expect(pickReads(all, none, [], 3, 'talk').slice(0, talk.length).every((r) => r.branch === 'talk')).toBe(true);
        expect(withCards(texts).some((r) => r.branch === 'talk')).toBe(false);
    });
});

it('the meaning card says how a phrase is used and keeps its capital I', () => {
    const c = TALK_CARDS.find((x) => x.id === 'g207')!;
    const f = tipFacts(c, { label: 'Tiền bạc', color: '#fff' });
    expect(f.w).toBe("I'm broke");
    expect(f.nt).toBe(c.note);
});
