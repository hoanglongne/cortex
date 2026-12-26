import { describe, expect, it } from 'vitest';
import { TALK_CARDS, TALK_RETIRED } from '../../app/data/talkCards';
import { talkNewLeft, talkRanOut } from '../../app/lib/journey/talkLeft';

const path = (branch: 'talk' | 'cert') => ({ branch });
const all = Object.fromEntries(TALK_CARDS.map((c) => [c.id, {}]));

describe('Giao tiếp ran out (#218)', () => {
    it('counts phrases not started, at every level', () => {
        // Retired phrases are not counted: they are not dealt any more (#339)
        const dealt = TALK_CARDS.filter((c) => !TALK_RETIRED.has(c.id));
        expect(talkNewLeft({})).toBe(dealt.length);
        expect(talkNewLeft({ [dealt[0].id]: {} }, { [dealt[1].id]: 1 })).toBe(dealt.length - 2);
    });
    it('is false before the learner starts, and for the cert branch', () => {
        expect(talkRanOut(path('talk'), {})).toBe(false);
        expect(talkRanOut(path('cert'), all)).toBe(false);
        expect(talkRanOut(null, all)).toBe(false);
    });
    it('is true once every phrase is started, whatever the level', () => {
        expect(talkRanOut(path('talk'), all)).toBe(true);
        expect(talkRanOut(path('talk'), { [TALK_CARDS[0].id]: {} })).toBe(false);
    });
});
