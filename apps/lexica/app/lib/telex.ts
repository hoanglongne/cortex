/**
 * Typing English with a Vietnamese Telex keyboard on. Telex turns "w" into "ư", "ow" into "ơ", "aa" into "â",
 * "dd" into "đ" and a letter plus s, f, r, x or j into a toned vowel, so "wonder" arrives as "ưondẻ" and the
 * learner cannot write a "w" at all. This puts back the keys that were pressed. Use it only where the answer
 * is English; Vietnamese fields must keep what was typed.
 */
const TONE_KEY: Record<string, string> = { '̀': 'f', '̉': 'r', '̃': 'x', '́': 's', '̣': 'j' };
const HAS_VIET = /[À-ỹ]/;

export function fromTelex(text: string): string {
    if (!HAS_VIET.test(text)) return text;
    let out = '';
    for (const cluster of text.normalize('NFD').match(/[^̀-ͯ][̀-ͯ]*/g) ?? []) {
        const base = cluster[0];
        const marks = new Set(cluster.slice(1));
        const upper = base !== base.toLowerCase();
        const low = base.toLowerCase();
        const key = (k: string) => (upper ? k.toUpperCase() : k);
        if (low === 'đ') {
            out += upper ? 'DD' : 'dd';
            continue;
        }
        let letters = base;
        if (marks.has('̛')) letters = low === 'u' ? key('w') : base + key('w'); // ư, ơ
        else if (marks.has('̆')) letters = base + key('w'); // ă
        else if (marks.has('̂')) letters = base + base; // â, ê, ô
        for (const m of marks) if (TONE_KEY[m]) letters += key(TONE_KEY[m]);
        out += letters;
    }
    return out;
}
