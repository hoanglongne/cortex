/**
 * Ready texts for Blend (issue #222): short everyday pieces written for Lexica (app/data/reads.json, copied
 * to public/deck by scripts/build-deck.mjs and kept offline with the deck), so a learner on a phone can start with one tap, without finding a link first. Written
 * with phrases Blend can swap; which cards a text has is worked out from the rules, so the two never disagree.
 */
import { ownBranch, rulesFor } from './allRules';
import { compileRules, findHits } from './match';

export interface ReadText {
    id: string;
    title: string;
    paragraphs: string[];
    /** Written in the way people talk, for Giao tiếp; the others are for Chứng chỉ. */
    branch?: 'talk';
}

export interface Read extends ReadText {
    minutes: number;
    /** Cards with a rule that matches somewhere in the text. */
    cards: string[];
}

/** Fewer than this and a text is not worth offering. */
const MIN_CARDS = 5;

/** The texts for a learner's branch, each with the cards Blend would find in it. */
export function withCards(texts: ReadText[], branch: 'cert' | 'talk' = 'cert', learned: ReadonlySet<string> = new Set()): Read[] {
    const index = compileRules(rulesFor(branch, learned));
    return texts.filter((t) => branch === 'talk' || t.branch !== 'talk').map((t) => ({
        ...t,
        minutes: Math.max(1, Math.round(t.paragraphs.join(' ').split(/\s+/).length / 150)),
        cards: [...new Set(ownBranch(t.paragraphs.map((p) => findHits(p, index)), branch, learned).flat().map((h) => h.cardId))],
    })).filter((r) => r.cards.length >= MIN_CARDS);
}

const READ_KEY = 'lexica-blend-read-v1';

export function readIds(): string[] {
    try {
        const v = JSON.parse(localStorage.getItem(READ_KEY) || '[]') as unknown;
        return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
    } catch {
        return [];
    }
}

export function markRead(id: string) {
    try {
        localStorage.setItem(READ_KEY, JSON.stringify([...readIds().filter((x) => x !== id), id].slice(-200)));
    } catch {
        // Private mode: the text may be offered again.
    }
}

/** How many of the learner's words a text has. */
export const ownWords = (r: Read, learned: ReadonlySet<string>) => r.cards.filter((c) => learned.has(c)).length;

/**
 * Texts to offer today: unread ones first, those with more of the learner's words before the rest.
 * Texts that are about as good change places from day to day, so the list does not look the same each morning.
 */
export function pickReads(all: Read[], learned: ReadonlySet<string>, read: readonly string[], day: number, branch: 'cert' | 'talk' = 'cert'): Read[] {
    const at = new Map(all.map((r, i) => [r.id, i]));
    const turn = (r: Read) => ((at.get(r.id)! + 1) * 7919 + day * 104_729) % 997;
    // On Giao tiếp every text written for it goes before the others.
    const band = (r: Read) => (branch === 'talk' && r.branch === 'talk' ? 10 : 0) + Math.min(4, Math.floor(ownWords(r, learned) / 2));
    const old = (r: Read) => read.indexOf(r.id);
    return [...all].sort((a, b) => {
        const [x, y] = [old(a), old(b)];
        if (x < 0 !== y < 0) return x < 0 ? -1 : 1;
        if (x >= 0) return x - y; // both read: the one read longest ago first
        return band(b) - band(a) || turn(a) - turn(b);
    });
}
