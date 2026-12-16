import type { DifficultyLevel } from '../../types/vocab';
import { phraseHits, tokens } from './phrases';

/**
 * "Đọc": short passages (docs/LEXICA_FEEDBACK_TASKS.md T7). Each one brings
 * 3–5 deck words the learner may not know yet, among words they may already
 * know. Core passages ship with the app (app/data/passages.ts); Studio
 * publishes more as a pack (manifest `passages`).
 */

export interface PassageQuestion {
    question: string;
    options: string[];
    /** Index of the right option. */
    answer: number;
}

export interface Passage {
    id: string;
    level: DifficultyLevel;
    topic: string;
    title: string;
    /** English text, paragraphs separated by a blank line. */
    text: string;
    /** Vietnamese translation, same paragraphs. */
    translation: string;
    /** Card ids the passage was written to introduce. */
    newWords: string[];
    /** Other deck card ids that appear in the text. */
    words: string[];
    /** Up to two optional comprehension questions. */
    questions?: PassageQuestion[];
    /** 'dialogue' for the Giao tiếp branch: lines "A: ..." / "B: ..."; plain text otherwise. */
    kind?: 'text' | 'dialogue';
}

export const PASSAGE_TOPICS = ['Đời sống', 'Công việc', 'Tiền bạc', 'Công nghệ', 'Giáo dục', 'Sức khoẻ', 'Du lịch', 'Môi trường', 'Xã hội'] as const;

/** Words in a passage written by Studio (core passages may be shorter). */
export const PASSAGE_WORDS: readonly [number, number] = [120, 200];

const LEVELS: DifficultyLevel[] = ['beginner', 'intermediate', 'advanced', 'expert'];
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const strList = (v: unknown, max: number): string[] | null => (Array.isArray(v) && v.every(isStr) ? (v as string[]).slice(0, max) : null);

export function wordCount(text: string): number {
    return text.split(/\s+/).filter((t) => /[a-z]/i.test(t)).length;
}

function parseQuestion(v: unknown): PassageQuestion | null {
    if (!isObj(v) || !isStr(v.question)) return null;
    const options = strList(v.options, 4);
    const answer = v.answer;
    if (!options || options.length < 2 || typeof answer !== 'number' || !Number.isInteger(answer) || answer < 0 || answer >= options.length) return null;
    return { question: v.question, options, answer };
}

/** One passage, or null when it is not usable. */
export function parsePassage(v: unknown): Passage | null {
    if (!isObj(v)) return null;
    const { id, level, topic, title, text, translation } = v;
    if (!isStr(id) || !isStr(topic) || !isStr(title) || !isStr(text) || !isStr(translation)) return null;
    if (!LEVELS.includes(level as DifficultyLevel)) return null;
    const newWords = strList(v.newWords, 8);
    const words = strList(v.words ?? [], 60);
    if (!newWords || newWords.length === 0 || !words) return null;
    if (text.length > 4000 || translation.length > 6000) return null;
    const questions = Array.isArray(v.questions) ? v.questions.map(parseQuestion).filter((q): q is PassageQuestion => q !== null).slice(0, 2) : [];
    return {
        id,
        level: level as DifficultyLevel,
        topic,
        title,
        text: text.trim(),
        translation: translation.trim(),
        newWords,
        words: words.filter((w) => !newWords.includes(w)),
        ...(questions.length > 0 ? { questions } : {}),
        ...(v.kind === 'dialogue' ? { kind: 'dialogue' as const } : {}),
    };
}

/** The passages pack published by Studio; bad entries are skipped. */
export function parsePassages(v: unknown): Passage[] {
    if (!isObj(v) || v.schema !== 1 || !Array.isArray(v.passages)) return [];
    const seen = new Set<string>();
    const out: Passage[] = [];
    for (const raw of v.passages) {
        const p = parsePassage(raw);
        if (!p || seen.has(p.id)) continue;
        seen.add(p.id);
        out.push(p);
    }
    return out;
}

export interface Segment {
    text: string;
    /** Set when this piece is a deck word of the passage. */
    cardId?: string;
}

type Matcher = {
    list: { id: string; word: string; parts: string[]; pattern: string }[];
    byKey: Map<string, { t: { id: string; word: string }; rank: number }>;
};
const ENDINGS = ['s', 'es', 'd', 'ed', 'ing', 'ly'];
const keyOf = (s: string) => s.trim().toLowerCase().split(/\s+/).join(' ');
// One matcher per word list (sorted, with each word's pattern), as the
// core passages are all checked against the same list.
const matchers = new WeakMap<readonly { id: string; word: string }[], Matcher>();

function matcherFor(targets: readonly { id: string; word: string }[]): Matcher | null {
    const cached = matchers.get(targets);
    if (cached) return cached;
    const list = [...targets].filter((t) => t.word.trim()).sort((a, b) => b.word.length - a.word.length);
    if (list.length === 0) return null;
    const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // A phrase ("follow up on") takes its ending on the first word: "followed up on", "makes sense".
    const pattern = (word: string) => {
        const [head, ...rest] = word.trim().toLowerCase().split(/\s+/);
        return [`${esc(head)}(?:s|es|d|ed|ing|ly)?`, ...rest.map(esc)].join('\\s+');
    };
    const byKey: Matcher['byKey'] = new Map();
    list.forEach((t, rank) => {
        const k = keyOf(t.word);
        if (!byKey.has(k)) byKey.set(k, { t, rank });
    });
    const m = { list: list.map((t) => ({ ...t, parts: t.word.toLowerCase().match(/\w+/g) ?? [], pattern: pattern(t.word) })), byKey };
    matchers.set(targets, m);
    return m;
}

/**
 * The regex for one text, over only the words that can occur in it: each of a word's parts
 * must be a whole word of the text, the one before an ending possibly with it. A word left
 * out could never match, so the result is the same as with the whole list, and much faster
 * than one pattern of 2,000 words.
 */
function regexFor(m: Matcher, text: string): RegExp | null {
    const seen = new Set(text.toLowerCase().match(/\w+/g) ?? []);
    const has = (w: string) => seen.has(w) || ENDINGS.some((e) => seen.has(w + e));
    const fit = m.list.filter((t) => t.parts.length > 0 && t.parts.every(has));
    return fit.length ? new RegExp(`\\b(${fit.map((t) => t.pattern).join('|')})\\b`, 'gi') : null;
}

/** The word a match stands for: the longest (first-listed) word whose form it is. */
function targetOf(m: Matcher, found: string): { id: string; word: string } | undefined {
    const [head, ...rest] = keyOf(found).split(' ');
    const tail = rest.length ? ` ${rest.join(' ')}` : '';
    let best: { t: { id: string; word: string }; rank: number } | undefined;
    for (const h of [head, ...ENDINGS.filter((e) => head.endsWith(e)).map((e) => head.slice(0, -e.length))]) {
        const hit = m.byKey.get(h + tail);
        if (hit && (!best || hit.rank < best.rank)) best = hit;
    }
    return best?.t;
}

/**
 * Splits the text into plain pieces and deck words, matching each word and
 * its simple forms ("dilemmas", "mitigated"). The longest word wins when two
 * overlap.
 */
export function splitByWords(text: string, targets: readonly { id: string; word: string }[]): Segment[] {
    const m = matcherFor(targets);
    if (!m) return [{ text }];
    const { list } = m;
    const re = regexFor(m, text);
    const hits: { start: number; end: number; cardId: string }[] = [];
    for (const found of re ? text.matchAll(re) : []) {
        const target = targetOf(m, found[0]);
        if (target && found.index !== undefined) hits.push({ start: found.index, end: found.index + found[0].length, cardId: target.id });
    }
    // Phrases also in other forms and split ("came up with", "push the show back").
    const toks = tokens(text);
    // Only phrases whose later words all occur in the text can match (the first word may be in any form), so skip the rest.
    const have = new Set(toks.map((k) => k.word));
    for (const t of list) {
        const phrase = t.word.trim().toLowerCase();
        if (!phrase.includes(' ')) continue;
        if (!phrase.split(/\s+/).slice(1).every((part) => have.has(part))) continue;
        for (const h of phraseHits(toks, phrase)) hits.push({ ...h, cardId: t.id });
    }
    hits.sort((x, y) => x.start - y.start || y.end - x.end);
    const out: Segment[] = [];
    let last = 0;
    for (const h of hits) {
        if (h.start < last) continue;
        if (h.start > last) out.push({ text: text.slice(last, h.start) });
        out.push({ text: text.slice(h.start, h.end), cardId: h.cardId });
        last = h.end;
    }
    if (last < text.length) out.push({ text: text.slice(last) });
    return out;
}

/** Card ids of deck words found in `text` (for core passages, computed once). */
export function deckWordsIn(text: string, deck: readonly { id: string; word: string }[]): string[] {
    const seen = new Set<string>();
    for (const seg of splitByWords(text, deck)) if (seg.cardId) seen.add(seg.cardId);
    return [...seen];
}
