/**
 * Blend (docs/LEXICA_WOW_PLAN.md §2.3), layer 1: find Vietnamese phrases in
 * a text that a vetted rule maps to an English card word. Runs on device, no
 * network. Pure and dependency-free so scripts can run it with plain Node.
 *
 * Matching works on syllables. Each syllable is reduced to a key that is
 * lower-case, NFC, with the tone mark moved to the end, so "hoà" and "hòa"
 * (old and new tone placement) give the same key.
 */

export interface DialRule {
    /** Card id, e.g. "v004". */
    cardId: string;
    /** The English word shown in place of the phrase, in base form. */
    en: string;
    /** Vietnamese phrases that certainly mean this word. */
    vi: string[];
    /** Skip a match when one of these phrases ends right before it. */
    notBefore?: string[];
    /** Skip a match when one of these phrases starts right after it. */
    notAfter?: string[];
    /** For ambiguous phrases: match only right after one of these phrases. */
    onlyAfter?: string[];
    /** Skip at the start of a sentence, where the phrase is an adverb ("Cụ thể, ..." = "Specifically, ..."). */
    notAtStart?: boolean;
    /** For ambiguous phrases: match only right before one of these phrases ("chắc chắn sẽ"). */
    onlyBefore?: string[];
    /**
     * Only where a clause starts (the text starts, or punctuation comes right before) or ends. For
     * whole replies: "mình hết tiền" is "I'm broke", but not in "bạn của mình hết tiền".
     */
    clauseStart?: boolean;
    clauseEnd?: boolean;
    /**
     * English rules. Skip when the word before is "a" or "an" and the replacement
     * needs the other one ("a surprising" must not become "a unexpected"); and
     * the neighbour conditions above only count a word right next to the phrase,
     * never one across a full stop or a comma ("relations worsened. The ...").
     */
    article?: boolean;
}

export interface DialHit {
    cardId: string;
    en: string;
    /** The matched text exactly as written in the source. */
    vi: string;
    /** Character offsets into the source text. */
    start: number;
    end: number;
}

interface Token {
    key: string;
    start: number;
    end: number;
    capital: boolean;
}

const TONE = /[̣̀́̃̉]/g;

/** Canonical key of one syllable: lower case, tone mark last. */
export function syllableKey(s: string): string {
    const d = s.normalize('NFD').toLowerCase();
    const tones = d.match(TONE) ?? [];
    const base = d.replace(TONE, '').normalize('NFC');
    return base + (tones[0] ?? '');
}

const WORD = /\p{L}+/gu;

export function tokenize(text: string): Token[] {
    const out: Token[] = [];
    for (const m of text.matchAll(WORD)) {
        const raw = m[0];
        out.push({
            key: syllableKey(raw),
            start: m.index ?? 0,
            end: (m.index ?? 0) + raw.length,
            capital: raw[0] !== raw[0].toLowerCase(),
        });
    }
    return out;
}

const keys = (phrase: string) => phrase.split(/\s+/).filter(Boolean).map(syllableKey);

interface Compiled {
    rule: DialRule;
    phrase: string[];
    notBefore: string[][];
    notAfter: string[][];
    onlyAfter: string[][] | null;
    onlyBefore: string[][] | null;
}

export interface DialIndex {
    byFirst: Map<string, Compiled[]>;
}

export function compileRules(rules: DialRule[]): DialIndex {
    const byFirst = new Map<string, Compiled[]>();
    for (const rule of rules) {
        for (const v of rule.vi) {
            const c: Compiled = {
                rule,
                phrase: keys(v),
                notBefore: (rule.notBefore ?? []).map(keys),
                notAfter: (rule.notAfter ?? []).map(keys),
                onlyAfter: rule.onlyAfter ? rule.onlyAfter.map(keys) : null,
                onlyBefore: rule.onlyBefore ? rule.onlyBefore.map(keys) : null,
            };
            const list = byFirst.get(c.phrase[0]) ?? [];
            list.push(c);
            byFirst.set(c.phrase[0], list);
        }
    }
    // Longest phrase first, so "không thể tránh khỏi" wins over shorter ones.
    for (const list of byFirst.values()) list.sort((a, b) => b.phrase.length - a.phrase.length);
    return { byFirst };
}

function seqAt(tokens: Token[], at: number, seq: string[]): boolean {
    if (at < 0 || at + seq.length > tokens.length) return false;
    return seq.every((k, i) => tokens[at + i].key === k);
}

/** True when a token starts a sentence (nothing before it but punctuation ending a sentence). */
function sentenceStart(text: string, tokens: Token[], i: number): boolean {
    if (i === 0) return true;
    const gap = text.slice(tokens[i - 1].end, tokens[i].start);
    return /[.!?:…\n"“”]/.test(gap);
}

/** Punctuation, a line break or the edge of the text between two places: a clause starts or ends there. */
function clauseBreak(text: string, from: number, to: number): boolean {
    const gap = text.slice(from, to);
    return from === 0 || to === text.length || /[^\s\p{L}\p{N}-]|\n| [-–—] /u.test(gap);
}

/** Tokens i..j-1 must not be split by punctuation (a phrase never crosses a comma). A bare hyphen joins ("old-fashioned"). */
function contiguous(text: string, tokens: Token[], i: number, n: number): boolean {
    for (let k = i; k < i + n - 1; k++) {
        if (!/^(\s+|-)$/.test(text.slice(tokens[k].end, tokens[k + 1].start))) return false;
    }
    return true;
}

/** Whether an English word is said with a vowel first, so it takes "an" ("an unexpected", "a unique", "an hour"). */
export function takesAn(word: string): boolean {
    const w = word.toLowerCase();
    if (/^(hour|honest|honor|honour|heir)/.test(w)) return true;
    if (/^(uni|use|usu|uti|eu|one|ubi)/.test(w)) return false;
    return /^[aeiou]/.test(w);
}

/** The word before the hit is "a" or "an" and the replacement needs the other one. */
function articleClash(text: string, tokens: Token[], i: number, en: string): boolean {
    const prev = tokens[i - 1];
    if (!prev || (prev.key !== 'a' && prev.key !== 'an')) return false;
    if (!/^\s+$/.test(text.slice(prev.end, tokens[i].start))) return false;
    return takesAn(en) !== (prev.key === 'an');
}

export function findHits(text: string, index: DialIndex): DialHit[] {
    const src = text.normalize('NFC');
    const tokens = tokenize(src);
    const hits: DialHit[] = [];
    let i = 0;
    while (i < tokens.length) {
        const cands = index.byFirst.get(tokens[i].key);
        let taken = 0;
        if (cands) {
            for (const c of cands) {
                const n = c.phrase.length;
                if (!seqAt(tokens, i, c.phrase) || !contiguous(src, tokens, i, n)) continue;
                // A capital letter mid-sentence means a proper name ("Bộ Tài chính").
                if (tokens[i].capital && !sentenceStart(src, tokens, i)) continue;
                // English rules: a neighbour across punctuation is not a neighbour.
                const near = c.rule.article === true;
                const closeBefore = !near || (i > 0 && /^(\s+|-)$/.test(src.slice(tokens[i - 1].end, tokens[i].start)));
                const closeAfter = !near || (i + n < tokens.length && /^(\s+|-)$/.test(src.slice(tokens[i + n - 1].end, tokens[i + n].start)));
                if (closeBefore && c.notBefore.some((p) => seqAt(tokens, i - p.length, p))) continue;
                if (closeAfter && c.notAfter.some((p) => seqAt(tokens, i + n, p))) continue;
                if (c.onlyAfter && !(closeBefore && c.onlyAfter.some((p) => seqAt(tokens, i - p.length, p)))) continue;
                if (c.rule.notAtStart && sentenceStart(src, tokens, i)) continue;
                if (c.rule.clauseStart && !clauseBreak(src, i > 0 ? tokens[i - 1].end : 0, tokens[i].start)) continue;
                if (c.rule.clauseEnd && !clauseBreak(src, tokens[i + n - 1].end, i + n < tokens.length ? tokens[i + n].start : src.length)) continue;
                if (c.onlyBefore && !(closeAfter && c.onlyBefore.some((p) => seqAt(tokens, i + n, p)))) continue;
                if (c.rule.article && articleClash(src, tokens, i, c.rule.en)) continue;
                // A capital inside the phrase means a name ("cầu Kỳ Hà").
                if (tokens.slice(i + 1, i + n).some((t) => t.capital)) continue;
                hits.push({
                    cardId: c.rule.cardId,
                    en: c.rule.en,
                    vi: src.slice(tokens[i].start, tokens[i + n - 1].end),
                    start: tokens[i].start,
                    end: tokens[i + n - 1].end,
                });
                taken = n;
                break;
            }
        }
        i += taken || 1;
    }
    return hits;
}

/** Drop a phrase (with the same context) already claimed by an earlier rule. */
export function dedupeRules(rules: DialRule[]): DialRule[] {
    const seen = new Set<string>();
    return rules
        .map((r) => ({
            ...r,
            vi: r.vi.filter((v) => {
                const key = `${v.normalize('NFC').toLowerCase()}|${(r.onlyAfter ?? []).join(',')}|${(r.onlyBefore ?? []).join(',')}|${r.clauseStart ? 's' : ''}${r.clauseEnd ? 'e' : ''}`;
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            }),
        }))
        .filter((r) => r.vi.length > 0);
}
