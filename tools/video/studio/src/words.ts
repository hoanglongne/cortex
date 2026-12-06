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

/**
 * Word timings for one caption line. We only know when the whole line is said, so each
 * word gets a share of the line's time by its length (approximate, but close for speech).
 */
export function wordsOf(cue: Cue): Caption[] {
    const words = cue.text.split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];
    const weight = words.map(w => w.length + 2);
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
export function pagesOf(cues: Cue[], pageMs = PAGE_MS): Page[] {
    return cues.flatMap(cue => {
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
