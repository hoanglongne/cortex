// Writes public/deck/core.json (and labs.json and starter.json, below): the IELTS deck and the core passages, which the app
// fetches at start (app/lib/content/repository.ts, issue #178). The layout preloads it,
// so it downloads alongside the main JavaScript instead of after it. Generated from
// app/data/*.ts before dev and build (package.json); not committed.
// Usage (from apps/lexica): node scripts/build-deck.mjs
import fs from 'node:fs';
import ts from 'typescript';

const root = new URL('..', import.meta.url).pathname;
const load = (file) => {
    const out = ts.transpileModule(fs.readFileSync(`${root}${file}`, 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS } }).outputText;
    const mod = { exports: {} };
    const req = (p) => (p.startsWith('./morePassages/') ? load(`app/data/${p.slice(2)}.ts`) : {});
    new Function('exports', 'module', 'require', out)(mod.exports, mod, req);
    return mod.exports;
};
const { VOCAB_DATABASE } = load('app/data/vocabCards.ts');
const { CERT_TOO_EASY } = load('app/data/certTooEasy.ts');
const { CORE_PASSAGES } = load('app/data/passages.ts');
if (!Array.isArray(VOCAB_DATABASE) || VOCAB_DATABASE.length < 100 || !Array.isArray(CORE_PASSAGES)) throw new Error('deck not read');
fs.mkdirSync(`${root}public/deck`, { recursive: true });
// The two lab modules are half the deck's weight and only a few pages use them (write, play,
// learned words, album), so they travel in labs.json, which the app fetches right after core.json.
const LAB_KEYS = ['upgradeModule', 'surgeryModule'];
const labs = {};
const lean = VOCAB_DATABASE.map((c) => {
    const rest = { ...c };
    const lab = {};
    for (const k of LAB_KEYS) if (k in rest) { lab[k] = rest[k]; delete rest[k]; }
    if (Object.keys(lab).length) labs[c.id] = lab;
    return rest;
});
fs.writeFileSync(`${root}public/deck/core.json`, JSON.stringify({ cards: lean, passages: CORE_PASSAGES }));
fs.writeFileSync(`${root}public/deck/labs.json`, JSON.stringify(labs));
// The starter cards: a new learner's first screen (TryFirst picks an easy beginner word) shows
// with these while the whole deck loads (components/HydrationGate.tsx).
const starter = VOCAB_DATABASE.filter((c) => c.level === 'beginner' && c.word.length <= 9 && !CERT_TOO_EASY.has(c.word.toLowerCase())).slice(0, 40);
fs.writeFileSync(`${root}public/deck/starter.json`, JSON.stringify({ cards: starter }));
// Blend's ready texts (app/data/reads.json): loaded only on the Blend page, so not part of the app's code
fs.copyFileSync(`${root}app/data/reads.json`, `${root}public/deck/reads.json`);
console.log(`public/deck/core.json: ${VOCAB_DATABASE.length} cards, ${CORE_PASSAGES.length} passages; labs.json: ${Object.keys(labs).length}; starter.json: ${starter.length} cards`);
