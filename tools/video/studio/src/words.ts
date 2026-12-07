import { createTikTokStyleCaptions, type Caption, type TikTokPage } from '@remotion/captions';

export type Cue = {
    start: number;
    end: number;
    text: string;
    lang: 'vi' | 'en';
};
export type Page = TikTokPage & { lang: Cue['lang'] };

/** How long one page of words may cover before a new page starts (ms). */
export const PAGE_MS = 1600;

/** Syllables of an English word, estimated by groups of vowels (a silent final "e" does not count). */
export function syllables(word: string): number {
    const w = word.toLowerCase().replace(/[^a-z]/g, '');
    if (!w) return 1;
    const groups = w.replace(/e$/, '').match(/[aeiouy]+/g)?.length ?? 0;
    return Math.max(1, groups);
}

/**
 * Relative time a word takes. A Vietnamese word is one syllable whatever its letters, so every word weighs about the
 * same; an English word weighs by its syllables. A comma or full stop at the end adds the pause the voice makes there.
 */
export function weightOf(word: string, lang: Cue['lang']): number {
    const base = lang === 'vi' ? 3 : 1.2 + 1.8 * syllables(word);
    const pause = /[.!?…]$/.test(word) ? 3 : /[,;:]$/.test(word) ? 1.5 : 0;
    return base + pause;
}

/**
 * Word timings for one caption line. We only know when the whole line is said, so each word gets a share of the
 * line's time by its estimated syllables and the pauses at punctuation (an estimate; the voice engine gives no word times).
 */
export function wordsOf(cue: Cue): Caption[] {
    const words = cue.text.split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];
    const weight = words.map(w => weightOf(w, cue.lang));
    const total = weight.reduce((a, b) => a + b, 0);
    const span = (cue.end - cue.start) * 1000;
    let at = cue.start * 1000;
    return words.map((w, i) => {
        const len = (span * weight[i]) / total;
        const c: Caption = {
            text: (i === 0 ? '' : ' ') + w,
            startMs: Math.round(at),
            endMs: Math.round(at + len),
            timestampMs: Math.round(at + len / 2),
            confidence: null,
        };
        at += len;
        return c;
    });
}

/** Captions → short pages of words (TikTok style). A page never spans two caption lines. */
export function pagesOf(cues: Cue[], pageMs = PAGE_MS, maxWords?: number): Page[] {
    return cues.flatMap(cue => {
        if (maxWords) return fixedPages(cue, maxWords);
        const { pages } = createTikTokStyleCaptions({
            captions: wordsOf(cue),
            combineTokensWithinMilliseconds: pageMs,
        });
        // A last page of one or two words looks like a stray: join it to the page before
        const last = pages[pages.length - 1];
        if (pages.length > 1 && last.tokens.length <= 2) {
            const prev = pages[pages.length - 2];
            // A page's first word has no leading space; once joined it needs one
            const joined = last.tokens.map((t, i) => (i === 0 && !t.text.startsWith(' ') ? { ...t, text: ` ${t.text}` } : t));
            pages.splice(-2, 2, {
                ...prev,
                text: prev.text + (last.text.startsWith(' ') ? '' : ' ') + last.text,
                tokens: [...prev.tokens, ...joined],
                durationMs: last.startMs + last.durationMs - prev.startMs,
            });
        }
        return pages.map((p, i) => {
            // The last page holds until the line ends, so the text does not blink off early
            const end = i === pages.length - 1 ? cue.end * 1000 : p.startMs + p.durationMs;
            return { ...p, durationMs: end - p.startMs, lang: cue.lang };
        });
    });
}

/** Pages of at most `maxWords` words, split evenly (never a stray one-word page), each lasting until the next starts */
function fixedPages(cue: Cue, maxWords: number): Page[] {
    const ws = wordsOf(cue);
    if (ws.length === 0) return [];
    const n = Math.ceil(ws.length / maxWords);
    // Sizes differ by at most one, the longer pages first: 7 words, at most 3 → 3, 2, 2
    const out: Page[] = [];
    for (let i = 0, k = 0; i < ws.length; k++) {
        const size = Math.floor(ws.length / n) + (k < ws.length % n ? 1 : 0);
        const chunk = ws.slice(i, i + size);
        const startMs = chunk[0].startMs;
        const next = ws[i + size];
        const endMs = next ? next.startMs : cue.end * 1000;
        // A page's first word has no leading space
        const tokens = chunk.map((w, j) => ({ text: j === 0 ? w.text.trimStart() : w.text, fromMs: w.startMs, toMs: w.endMs }));
        out.push({ text: tokens.map(t => t.text).join(''), startMs, durationMs: endMs - startMs, tokens, lang: cue.lang });
        i += size;
    }
    return out;
}
