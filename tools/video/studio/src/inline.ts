/** Marks inside the text of a scene (the CHỮ: lines): *highlight*, _underline_, ~crossed out~. */
export type Piece = { text: string; mark?: 'hl' | 'ul' | 'del' };

// _ only counts at the edge of a word, so snake_case and a_b stay as they are
const MARKS = /\*([^*\n]+)\*|(?<![\w])_([^_\n]+)_(?![\w])|~([^~\n]+)~/g;

export function parseInline(text: string): Piece[] {
    const out: Piece[] = [];
    let at = 0;
    for (const m of text.matchAll(MARKS)) {
        if (m.index > at) out.push({ text: text.slice(at, m.index) });
        out.push({ text: m[1] ?? m[2] ?? m[3], mark: m[1] !== undefined ? 'hl' : m[2] !== undefined ? 'ul' : 'del' });
        at = m.index + m[0].length;
    }
    if (at < text.length) out.push({ text: text.slice(at) });
    return out;
}

/** The text without its marks */
export const plainText = (text: string) =>
    parseInline(text)
        .map(p => p.text)
        .join('');
