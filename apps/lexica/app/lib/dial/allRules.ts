/** Every Blend rule. A phrase with the same context belongs to the first card that claims it. */
import { dedupeRules, type DialHit, type DialRule } from './match';
import { DIAL_RULES_D0 } from './rules';
import { DIAL_RULES_MORE } from './rulesMore';
import { DIAL_RULES_TALK } from './rulesTalk';

/** Chứng chỉ words. */
export const DIAL_RULES: DialRule[] = dedupeRules([...DIAL_RULES_D0, ...DIAL_RULES_MORE]);

type Branch = 'cert' | 'talk';
const TALK_FIRST = dedupeRules([...DIAL_RULES_TALK, ...DIAL_RULES]);

/**
 * The rules for a learner. On Giao tiếp: the phrases first, then the words, so a news article with few phrases
 * still has something in it. On Chứng chỉ: the words, and only the phrases the learner has met.
 */
export function rulesFor(branch: Branch, learned: ReadonlySet<string>): DialRule[] {
    if (branch === 'talk') return TALK_FIRST;
    const met = DIAL_RULES_TALK.filter((r) => learned.has(r.cardId));
    return met.length ? dedupeRules([...met, ...DIAL_RULES]) : DIAL_RULES;
}

/** Enough of the learner's own phrases for a text to stand on them alone. */
export const ENOUGH_TALK = 5;

/** On Giao tiếp, a text with enough phrases shows those (and words already learned), not new exam words. */
export function ownBranch(hits: DialHit[][], branch: Branch, learned: ReadonlySet<string>): DialHit[][] {
    if (branch !== 'talk') return hits;
    const own = (h: DialHit) => h.cardId.startsWith('g') || learned.has(h.cardId);
    return hits.flat().filter(own).length >= ENOUGH_TALK ? hits.map((hs) => hs.filter(own)) : hits;
}
