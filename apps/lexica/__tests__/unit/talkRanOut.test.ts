import { describe, expect, it } from 'vitest';
import { TALK_CARDS, TALK_RETIRED } from '../../app/data/talkCards';
import { talkNewLeft, talkRanOut } from '../../app/lib/journey/talkLeft';

const path = (branch: 'talk' | 'cert', level: 'beginner' | 'intermediate' | 'advanced' = 'beginner') => ({ branch, level });
const seen = (level: string) => Object.fromEntries(TALK_CARDS.filter((c) => c.level === level).map((c) => [c.id, {}]));

describe('Giao tiếp ran out (#218)', () => {
    it('counts unseen phrases at the level', () => {
        // Retired phrases are not counted: they are not dealt any more (#339)
        expect(talkNewLeft({}, 'beginner')).toBe(TALK_CARDS.filter((c) => c.level === 'beginner' && !TALK_RETIRED.has(c.id)).length);
        expect(talkNewLeft(seen('beginner'), 'beginner')).toBe(0);
    });
    it('is false before the learner starts, and for the cert branch', () => {
        expect(talkRanOut(path('talk'), {})).toBe(false);
        expect(talkRanOut(path('cert'), seen('beginner'))).toBe(false);
        expect(talkRanOut(null, seen('beginner'))).toBe(false);
    });
    it('is true once every phrase at the level is started', () => {
        expect(talkRanOut(path('talk'), seen('beginner'))).toBe(true);
        expect(talkRanOut(path('talk', 'intermediate'), seen('beginner'))).toBe(false);
    });
});
