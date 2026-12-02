// British (RP) IPA for words, from Wiktionary (CC BY-SA); falls back to the first unlabelled
// transcription. Prints JSON {word: ipa | null}. Usage: node scripts/deck/ipa.mjs word1 word2 ...
// Polite: one request at a time, a pause between them, a descriptive user agent.
import { execFileSync } from 'node:child_process';

const words = process.argv.slice(2);
const out = {};
/** Wiktionary's symbols to the deck's (Oxford-like): ɹ → r, ɛ → e, ɛə → eə, tie bars and syllable dots off. */
const deckStyle = (ipa) => {
    const s = ipa.replace(/\./g, '').replace(/[\u0361\u0329\u032F]/g, '').replace(/\(ɹ\)/g, '(r)').replace(/ɹ/g, 'r').replace(/ɛə/g, 'eə').replace(/ɛ/g, 'e').replace(/ɝ/g, 'ɜː')
        // optional sounds are written out, as the deck does: (ə)n → ən, (t)ʃ → tʃ
        .replace(/\(([əɪtpkdb])\)/g, '$1');
    // one syllable takes no stress mark (gain, not ˈgain)
    // a final l, n or m after a consonant is a syllable of its own: total ˈtəʊtl
    const syllables = (s.match(/[aeiouæɑɒɔəɜɪʊʌ]+/g) ?? []).length + (/[^aeiouæɑɒɔəɜɪʊʌːˈˌ][lnm]$/.test(s) ? 1 : 0);
    return syllables <= 1 ? s.replace(/^ˈ/, '') : s;
};
const pick = (raw) => {
    const lines = [...raw.matchAll(/\{\{IPA\|en\|([^}]*)\}\}/g)].map((m) => m[1]);
    const slash = (l) => l.split('|').map((p) => p.match(/^\/[^/]+\//)?.[0]).find(Boolean);
    // British first, then a line with no accent label, then any line with a phonemic form
    const line = lines.find((l) => /a=[^|]*\b(RP|UK)\b/.test(l) && slash(l)) ?? lines.find((l) => !/a=/.test(l) && slash(l)) ?? lines.find(slash);
    return line ? deckStyle(slash(line).replace(/^\/|\/$/g, '')) : null;
};
for (const w of words) {
    try {
        // curl, not fetch: Node's fetch ignores the environment's HTTPS proxy
        // Wiktionary sometimes answers empty under load: try again, slower
        for (let attempt = 0; attempt < 4 && !out[w]; attempt++) {
            if (attempt) await new Promise((res) => setTimeout(res, 3000 * attempt));
            const raw = execFileSync('curl', ['-s', '--max-time', '20', '-A', 'LexicaDeckBuilder/1.0 (educational vocabulary app)', `https://en.wiktionary.org/w/index.php?title=${encodeURIComponent(w)}&action=raw`], { encoding: 'utf8' });
            out[w] = pick(raw);
        }
    } catch {
        out[w] = null;
    }
    await new Promise((res) => setTimeout(res, 400));
}
console.log(JSON.stringify(out, null, 1));
