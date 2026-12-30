import { useSyncExternalStore } from 'react';
import { CERT_TOO_EASY } from '../../data/certTooEasy';
import { TALK_CARDS, TALK_RETIRED } from '../../data/talkCards';
import type { CardQuote, CardQuotes, CardVariants, ContentCard, ContentPack, VariantArchetype } from './pack';
import { deckWordsIn, type Passage } from './passages';

/**
 * Single source of vocabulary cards for the whole app.
 *
 * Core cards (VOCAB_DATABASE, about 700 KB of source) are bundled in a chunk of
 * their own, loaded once at start (loadCoreDeck); the app waits for them in
 * HydrationGate, so components still read cards synchronously. Before that only
 * the small Giao tiếp deck is here. Issue #178: every page used to parse the whole
 * deck in its main bundle.
 * Packs published from Lexica Studio are layered on top once the content
 * loader has fetched them. Retired cards stay resolvable by id, so learned
 * words and reviews keep working, but they are no longer dealt as new cards.
 */

let remote: ContentCard[] = [];
let retired = new Set<string>();
let currentDropId: string | null = null;
let currentDropTitle: string | null = null;

let variants: CardVariants = {};
let quotes: CardQuotes = {};
let remotePassages: Passage[] = [];
let passageCache: Passage[] | null = null;
const wordsCache = new Map<string, { text: string; words: string[] }>();
let wordsKey = '';

/** Bundled cards: the IELTS deck (once loaded) and the first Giao tiếp deck. */
let vocab: readonly ContentCard[] = [];
let CORE: readonly ContentCard[] = [...TALK_CARDS];

let all: readonly ContentCard[] = CORE;
let byId = new Map<string, ContentCard>(CORE.map(c => [c.id, c]));
let byWord = new Map<string, ContentCard>(CORE.map(c => [c.word.trim().toLowerCase(), c]));

let version = 0;
const listeners = new Set<() => void>();

/** Ids of IELTS cards too easy to teach, and of those whose word another IELTS card also has. */
let certTooEasy = new Set<string>();
let repeated = new Set<string>();

function indexCert(cards: readonly ContentCard[]) {
    certTooEasy = new Set(cards.filter(c => CERT_TOO_EASY.has(c.word.toLowerCase())).map(c => c.id));
    const count = new Map<string, number>();
    for (const c of cards) count.set(c.word.toLowerCase(), (count.get(c.word.toLowerCase()) ?? 0) + 1);
    repeated = new Set(cards.filter(c => (count.get(c.word.toLowerCase()) ?? 0) > 1).map(c => c.id));
}

let CORE_IDS = new Set(CORE.map(c => c.id));
let corePassages: readonly Passage[] = [];
/** The deck file; the layout preloads the same address for a returning learner. */
export const DECK_URL = '/deck/core.json';
/** A few easy cards (scripts/build-deck.mjs): enough for a new learner's first screen. */
export const STARTER_URL = '/deck/starter.json';
/** The cards' two lab modules (upgrade, surgery): half the deck's weight, fetched once the first page is up (HydrationGate). */
export const LABS_URL = '/deck/labs.json';
let deckReady = false;
let deckLoading: Promise<void> | null = null;
let starterReady = false;
let starterLoading: Promise<void> | null = null;
let labsReady = false;
let labsLoading: Promise<void> | null = null;

/** Puts the IELTS deck in place (the loader below; tests call it directly). */
export function setCoreDeck(cards: readonly ContentCard[], passages: readonly Passage[] = corePassages) {
    vocab = cards;
    corePassages = passages;
    indexCert(cards);
    CORE = [...cards, ...TALK_CARDS];
    CORE_IDS = new Set(CORE.map(c => c.id));
    // A pack that arrived first may hold an id the core deck has: core wins, as in applyRemoteContent.
    remote = remote.filter(c => !CORE_IDS.has(c.id));
    deckReady = true;
    rebuild();
}

/** Loads the IELTS deck's chunk once; resolves when cards are readable. */
export function loadCoreDeck(): Promise<void> {
    if (deckReady) return Promise.resolve();
    // public/deck/core.json (scripts/build-deck.mjs), preloaded by the layout so it downloads
    // alongside the main JavaScript. Without it (a dev server that skipped the script), the same
    // data comes from chunks of their own. The core passages (~100 KB) travel with the deck.
    deckLoading ??= fetch(DECK_URL)
        .then((r) => (r.ok ? (r.json() as Promise<{ cards: ContentCard[]; passages: Passage[] }>) : Promise.reject(new Error(`deck ${r.status}`))))
        .then((d) => {
            if (!Array.isArray(d?.cards) || d.cards.length === 0 || !Array.isArray(d.passages)) throw new Error('deck shape');
            return d;
        })
        .then((d) => ({ ...d, full: false }))
        .catch(() =>
            Promise.all([import('../../data/vocabCards'), import('../../data/passages')]).then(([m, p]) => ({
                cards: m.VOCAB_DATABASE as unknown as ContentCard[],
                passages: p.CORE_PASSAGES,
                full: true, // the bundled source still holds the lab modules
            })),
        )
        .then(
            ({ cards, passages, full }) => {
                if (full) labsReady = true;
                setCoreDeck(cards, passages); // HydrationGate fetches labs.json once the page is up
            },
            (e) => {
                deckLoading = null; // a later call tries again (offline, chunk not cached yet)
                throw e;
            },
        );
    return deckLoading;
}

export const isDeckReady = () => deckReady;

/**
 * Adds the lab modules (public/deck/labs.json) to the core cards once the deck is in.
 * The cards are updated in place, so a card a page already holds gains them too.
 */
export function loadLabs(): Promise<void> {
    if (labsReady) return Promise.resolve();
    labsLoading ??= loadCoreDeck()
        .then(() => (labsReady ? null : fetch(LABS_URL)))
        .then((r) => {
            if (!r) return;
            if (!r.ok) throw new Error(`labs ${r.status}`);
            return (r.json() as Promise<Record<string, Partial<ContentCard>>>).then((labs) => {
                if (!labs || typeof labs !== 'object') throw new Error('labs shape');
                if (labsReady) return;
                for (const c of vocab) {
                    const lab = labs[c.id];
                    if (lab) Object.assign(c as ContentCard, lab);
                }
                labsReady = true;
                rebuild();
            });
        })
        .catch((e) => {
            labsLoading = null; // a later call tries again
            throw e;
        });
    return labsLoading;
}

export const isLabsReady = () => labsReady;

/**
 * Loads the starter cards: a new learner's first screen (the try-first card) needs only a
 * few easy cards, so it shows without waiting for the whole deck, which keeps loading after.
 * The full deck replaces them when it arrives; their ids are the same.
 */
export function loadStarterDeck(): Promise<void> {
    if (deckReady || starterReady) return Promise.resolve();
    starterLoading ??= fetch(STARTER_URL)
        .then((r) => (r.ok ? (r.json() as Promise<{ cards: ContentCard[] }>) : Promise.reject(new Error(`starter ${r.status}`))))
        .then(
            (d) => {
                if (!Array.isArray(d?.cards) || d.cards.length === 0) throw new Error('starter shape');
                starterReady = true;
                if (deckReady) return;
                CORE = [...d.cards, ...TALK_CARDS];
                CORE_IDS = new Set(CORE.map(c => c.id));
                rebuild();
            },
            (e) => {
                starterLoading = null;
                throw e;
            },
        );
    return starterLoading;
}

/** Enough cards for a new learner's first screen: the starter cards or the whole deck. */
export const isStarterReady = () => starterReady || deckReady;

/** The IELTS deck only (no Giao tiếp, no Studio packs): Blend's own word list. */
export function getCoreVocab(): readonly ContentCard[] {
    return vocab;
}

function rebuild() {
    all = [...CORE, ...remote].map(c => withVariants(c, variants[c.id]));
    byId = new Map(all.map(c => [c.id, c]));
    byWord = new Map();
    for (const c of all) {
        const key = c.word.trim().toLowerCase();
        if (!byWord.has(key)) byWord.set(key, c);
    }
    passageCache = null;
    version++;
    listeners.forEach(l => l());
}

/** Every known card, including retired ones. Use for lookups and distractor pools. */
export function getAllCards(): readonly ContentCard[] {
    return all;
}

export function getCard(id: string): ContentCard | undefined {
    return byId.get(id);
}

/** Every card id with the same word as this one (the deck has a few duplicates). */
export function sameWordIds(id: string): string[] {
    const word = byId.get(id)?.word.trim().toLowerCase();
    if (!word) return [id];
    return all.filter(c => c.word.trim().toLowerCase() === word).map(c => c.id);
}

export function getCardByWord(word: string): ContentCard | undefined {
    return byWord.get(word.trim().toLowerCase());
}

/** A bundled card with nothing to teach (data/talkNotes.ts, data/certTooEasy.ts): not dealt, reviewed, played or collected. */
export const isTooEasy = (cardId: string): boolean => TALK_RETIRED.has(cardId) || certTooEasy.has(cardId);

/**
 * One card per word: the bundled IELTS deck holds some words two to five times under different ids.
 * The one kept is the first the learner has started (`mine`), else the first in the deck.
 */
function onePerWord(cards: readonly ContentCard[], mine: Record<string, unknown> = {}): ContentCard[] {
    const kept = new Map<string, ContentCard>();
    for (const c of cards) {
        if (!repeated.has(c.id)) continue;
        const key = c.word.toLowerCase();
        const have = kept.get(key);
        if (!have || (!mine[have.id] && mine[c.id])) kept.set(key, c);
    }
    return cards.filter(c => !repeated.has(c.id) || kept.get(c.word.toLowerCase()) === c);
}

/** The cards the Album is made of: every card that can still be earned, each word once. */
export function getAlbumCards(progress: Record<string, unknown> = {}): ContentCard[] {
    return onePerWord(all.filter(c => !isTooEasy(c.id)), progress);
}

function isDealable(card: ContentCard, now: number): boolean {
    if (retired.has(card.id)) return false;
    if (isTooEasy(card.id)) return false;
    const expiresAt = card.trend?.expiresAt;
    if (expiresAt && Date.parse(expiresAt) < now) return false;
    return true;
}

/** Cards that may be dealt as new cards: not retired, trend not expired, each word once. */
export function getDeckCards(now = Date.now()): ContentCard[] {
    return onePerWord(all.filter(c => isDealable(c, now)));
}

/** Cards of the drop that is currently live, if any. */
export function getCurrentDropCards(now = Date.now()): ContentCard[] {
    if (!currentDropId) return [];
    return remote.filter(c => c.trend?.dropId === currentDropId && isDealable(c, now));
}

export function getCurrentDropId(): string | null {
    return currentDropId;
}

/** The live Trend Drop, if one is loaded: title, end date and its dealable cards. */
export function getCurrentDrop(now = Date.now()): { id: string; title: string; expiresAt?: string; cards: ContentCard[] } | null {
    if (!currentDropId) return null;
    const cards = getCurrentDropCards(now);
    if (cards.length === 0) return null;
    return { id: currentDropId, title: currentDropTitle ?? currentDropId, expiresAt: cards[0].trend?.expiresAt, cards };
}

/** Replaces the remote layer. Called by the content loader. */
export function applyRemoteContent(input: {
    packs: ContentPack[];
    retired: string[];
    currentDropId: string | null;
    variants?: CardVariants;
    quotes?: CardQuotes;
    passages?: Passage[];
}) {
    // Core cards win on id collisions (Studio ids never start with "v").
    const seen = new Set<string>(CORE_IDS);
    remote = [];
    for (const pack of input.packs) {
        for (const card of pack.cards) {
            if (seen.has(card.id)) continue;
            seen.add(card.id);
            remote.push(card);
        }
    }
    retired = new Set(input.retired);
    currentDropId = input.currentDropId;
    currentDropTitle = input.packs.find(p => p.id === input.currentDropId)?.title ?? null;
    variants = input.variants ?? {};
    quotes = input.quotes ?? {};
    remotePassages = input.passages ?? [];
    rebuild();
}

/** "Ngoài đời" quotes for a card; empty when Studio has published none. */
export function getQuotes(cardId: string): CardQuote[] {
    return quotes[cardId] ?? [];
}

/** A core reading teaches at least this many words. */
const MIN_NEW_WORDS = 4;

/**
 * Every "Đọc" passage: core ones first, then Studio's. Core passages get
 * their `words` (other deck words in the text) from the deck here.
 */
export function getPassages(): readonly Passage[] {
    if (passageCache) return passageCache;
    // Giao tiếp phrases ("to go", "on sale") are common English: only dialogues mark them.
    const deck = [...byWord.values()].filter(c => c.branch !== 'talk').map(c => ({ id: c.id, word: c.word }));
    const talkDeck = [...byWord.values()].filter(c => !isTooEasy(c.id)).map(c => ({ id: c.id, word: c.word }));
    const seen = new Set<string>();
    passageCache = [];
    // Finding a passage's deck words is the slow part. The result depends only on which words are in the deck, so keep it
    // until that changes (a rebuild for labs or variants leaves it as it was).
    const deckKey = `${byWord.size}|${all.length}`;
    if (deckKey !== wordsKey) {
        wordsKey = deckKey;
        wordsCache.clear();
    }
    for (const raw of [...corePassages, ...remotePassages]) {
        if (seen.has(raw.id)) continue;
        seen.add(raw.id);
        const p = raw.newWords.some(isTooEasy) ? { ...raw, newWords: raw.newWords.filter((id) => !isTooEasy(id)) } : raw;
        let words = p.words;
        if (words.length === 0) {
            const hit = wordsCache.get(p.id);
            if (hit && hit.text === p.text) words = hit.words;
            else {
                words = deckWordsIn(p.text, p.kind === 'dialogue' ? talkDeck : deck).filter(id => !p.newWords.includes(id));
                wordsCache.set(p.id, { text: p.text, words });
            }
        }
        // A core reading that lost easy words teaches the hardest deck words of its own text instead.
        const short = p.kind === 'dialogue' ? 0 : Math.min(raw.newWords.length, MIN_NEW_WORDS) - p.newWords.length;
        if (short > 0) {
            const more = words.filter(id => !isTooEasy(id)).sort((a, b) => (byId.get(b)?.elo ?? 0) - (byId.get(a)?.elo ?? 0)).slice(0, short);
            passageCache.push({ ...p, newWords: [...p.newWords, ...more], words: words.filter(id => !more.includes(id)) });
            continue;
        }
        passageCache.push({ ...p, words });
    }
    return passageCache;
}

export function getPassage(id: string): Passage | undefined {
    return getPassages().find(p => p.id === id);
}

/** Test helper: back to core-only content. */
export function resetContent() {
    remote = [];
    variants = {};
    quotes = {};
    remotePassages = [];
    retired = new Set();
    currentDropId = null;
    currentDropTitle = null;
    rebuild();
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

const getVersion = () => version;

/** Re-renders the caller when the deck loads or remote content changes. */
export function useContentVersion(): number {
    return useSyncExternalStore(subscribe, getVersion, getVersion);
}

/** Whether the IELTS deck is loaded; false on the server. */
export function useDeckReady(): boolean {
    return useSyncExternalStore(subscribe, isDeckReady, () => false);
}

export function useStarterReady(): boolean {
    return useSyncExternalStore(subscribe, isStarterReady, () => false);
}

export function useLabsReady(): boolean {
    return useSyncExternalStore(subscribe, isLabsReady, () => false);
}

/**
 * Adds a card's archetype sentences as `scenarios` (its own scenario is the
 * casual one). A sentence that does not contain the card's word is dropped:
 * recall checks hide the word in it.
 */
export function withVariants(card: ContentCard, entry: CardVariants[string] | undefined): ContentCard {
    if (!entry) return card;
    const word = card.word.toLowerCase();
    // A rewrite from Studio replaces the card's own sentence, if it still teaches the word
    const rewrite = entry.casual && entry.casual.toLowerCase().includes(word) ? entry.casual : null;
    const base = rewrite ? { ...card, scenario: rewrite } : card;
    const scenarios: NonNullable<ContentCard['scenarios']> = { ...base.scenarios, casual: base.scenario };
    let added = false;
    for (const [archetype, sentence] of Object.entries(entry)) {
        if (archetype === 'casual') continue;
        if (sentence && sentence.toLowerCase().includes(word)) {
            scenarios[archetype as VariantArchetype] = sentence;
            added = true;
        }
    }
    return added ? { ...base, scenarios } : base;
}
