import { getCard } from '../content/repository';
import { CORTEX_API_URL } from '../cortexConfig';
import { voiceFileName } from './voiceKey';
import { synthOnDevice } from './deviceVoice';

/**
 * One place for every sound Lexica speaks (docs/LEXICA_AUDIO_SPEC.md).
 *
 * play(cardId, clip) tries, in order:
 *   1. the pre-generated clip shipped in the content pack (card.audio),
 *   2. for English, a natural voice: first the file already made for it in the
 *      voice cache (public Supabase Storage, made in advance with Kokoro by
 *      tools/lexica-voices), else the Cortex API (GET /v1/lexica/tts),
 *   3. the browser's own voice (speechSynthesis), the best one on the device.
 */

export type Clip = 'word' | 'meaning' | 'scenario';
export type AudioTier = 'file' | 'natural' | 'system' | 'none';

let element: HTMLAudioElement | null = null;
const preloaded = new Map<string, HTMLAudioElement>();

function audioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    element ??= new Audio();
    return element;
}

function speechAvailable(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

const GOOD_VOICE = /natural|neural|online|enhanced|premium|wavenet|siri/i;
const KNOWN_GOOD = /google|samantha|ava|allison|susan|zoe|evan|nathan|daniel|serena|karen|moira|tessa|aria|jenny|guy|linh|hoaimy|namminh/i;
const ROBOTIC = /espeak|compact|eloquence|fred|albert|bad news|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|ralph|kathy|bahh|grandma|grandpa|rocko|shelley|reed|sandy|flo/i;

/** How natural a system voice sounds, from its name: neural and well-known voices first, novelty voices last. */
export function voiceQuality(v: SpeechSynthesisVoice, lang: 'en' | 'vi' = 'en'): number {
    const l = v.lang.toLowerCase().replace('_', '-');
    return (
        (l === (lang === 'en' ? 'en-us' : 'vi-vn') ? 3 : l === 'en-gb' || l === 'en-au' ? 2 : 0) +
        (GOOD_VOICE.test(v.name) ? 5 : 0) +
        (KNOWN_GOOD.test(v.name) ? 3 : 0) -
        (ROBOTIC.test(v.name) ? 20 : 0)
    );
}

/** Best local voice for a language. */
export function pickVoice(voices: SpeechSynthesisVoice[], lang: 'en' | 'vi'): SpeechSynthesisVoice | undefined {
    const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(lang) && v.lang !== 'en-VI');
    return matching.sort((a, b) => voiceQuality(b, lang) - voiceQuality(a, lang))[0];
}

/** Speaks text with the system voice. Returns false when the browser has none. */
export function speakWithSystem(text: string, lang: 'en' | 'vi' = 'en', rate = lang === 'en' ? 0.9 : 1, onEnd?: () => void, onStart?: () => void): boolean {
    if (!speechAvailable() || !text) return false;
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'en' ? 'en-US' : 'vi-VN';
    utterance.rate = rate;
    if (onEnd) {
        utterance.onend = onEnd;
        utterance.onerror = onEnd;
    }
    if (onStart) utterance.onstart = onStart;
    const voice = pickVoice(synth.getVoices(), lang);
    if (voice) utterance.voice = voice;
    // speak() right after cancel() is dropped without a sound by Chrome (Android too) and Safari:
    // when something is speaking or queued, cancel it and speak a moment later. Otherwise speak at once
    // (a first speak must stay inside the learner's tap on iOS). resume() wakes a paused queue (Chrome).
    if (synth.speaking || synth.pending) {
        synth.cancel();
        setTimeout(() => {
            synth.resume();
            synth.speak(utterance);
        }, 80);
    } else {
        synth.resume();
        synth.speak(utterance);
    }
    return true;
}

/** How long the system voice may take to start before the learner is told nothing plays. */
export const SYSTEM_START_MS = 4000;

/**
 * As speakWithSystem, but waits to see it really start: on a device without an English voice speak()
 * does nothing and says nothing, and a listening game would sit there in silence.
 */
export function speakWithSystemHeard(text: string, rate?: number, onEnd?: () => void): Promise<boolean> {
    return new Promise((resolve) => {
        const timer = setTimeout(() => resolve(false), SYSTEM_START_MS);
        const settle = (ok: boolean) => {
            clearTimeout(timer);
            resolve(ok);
        };
        // An end before any start is an error: nothing was heard
        const asked = speakWithSystem(text, 'en', rate, () => {
            settle(false);
            onEnd?.();
        }, () => settle(true));
        if (!asked) settle(false);
    });
}

let unlocked = false;
/**
 * Call inside a tap (before anything is awaited): browsers only let a page make sound after the
 * learner touched it, and iOS counts a tap for one voice only if that voice started inside it.
 * A silent clip on the shared audio element and an empty utterance open both for the later,
 * asynchronous plays (a sentence has no ready-made clip, so it is fetched first).
 */
export function unlock(): void {
    if (unlocked || typeof window === 'undefined') return;
    unlocked = true;
    try {
        const el = audioElement();
        if (el && !el.src) {
            el.muted = true;
            el.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
            void el.play().then(() => { el.pause(); el.muted = false; el.removeAttribute('src'); }).catch(() => { el.muted = false; });
        }
        if (speechAvailable()) {
            const u = new SpeechSynthesisUtterance('');
            u.volume = 0;
            window.speechSynthesis.speak(u);
        }
    } catch {
        // No sound available: nothing to open
    }
}

/** Bumped by every play and stop, so a slow clip never starts after the learner moved on. */
let seq = 0;

/** Stops whatever is playing. Internal: a sequence (`playSequence`) goes on through it. */
function halt() {
    seq++;
    element?.pause();
    if (speechAvailable() && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) window.speechSynthesis.cancel();
}

/** Bumped by every real stop and every new sequence, so an old sequence ends at once. */
let run = 0;

export function stop() {
    run++;
    halt();
}

// ─── Natural voices (Cortex API) ─────────────────────────────────────────

export const NATURAL_VOICES = ['Kore', 'Puck', 'Aoede'] as const;
/**
 * After the API fails (usually the voice model's rate limit, a few clips a
 * minute), the natural voice rests for a short while so every tap does not
 * wait for it, then is tried again. It used to stay off for the whole visit,
 * so one hiccup turned every later line into the stiff system voice.
 */
export const CLOUD_REST_MS = 60_000;
let cloudOffUntil = 0;
const cloudOff = () => Date.now() < cloudOffUntil;
/** Test hook: whether the natural voice is resting. */
export const naturalVoiceResting = cloudOff;

/**
 * The voice cache, read straight from public storage: the clips made in advance
 * (and every clip the API made once) are files there. No server in the way,
 * so a sleeping or misconfigured API never stands between the learner and a voice.
 */
export const VOICE_CACHE_URL = (() => {
    const own = process.env.NEXT_PUBLIC_VOICE_CACHE_URL?.trim().replace(/\/+$/, '');
    if (own) return own;
    const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, '');
    return supabase ? `${supabase}/storage/v1/object/public/lexica-content/cache/tts` : null;
})();
/**
 * Cache files that were not there a moment ago: the API is asked for those. The
 * entry expires (the API saves what it makes) and is dropped once the clip played,
 * so a line heard in the natural voice is replayed from the cache, not in the system voice.
 */
export const NOT_STORED_MS = 45_000;
const notStored = new Map<string, number>();
const isNotStored = (url: string) => {
    const at = notStored.get(url);
    if (at === undefined) return false;
    if (Date.now() - at > NOT_STORED_MS) {
        notStored.delete(url);
        return false;
    }
    return true;
};

/** The cached file of a clip, or null (no cache configured, too long, or known missing). */
export function storedVoiceUrl(text: string, opts: { slow?: boolean; voice?: string } = {}): string | null {
    const t = text.trim();
    if (!VOICE_CACHE_URL || !t || t.length > 1200) return null;
    const url = `${VOICE_CACHE_URL}/${voiceFileName({ text: t, voice: opts.voice, slow: opts.slow })}`;
    return isNotStored(url) ? null : url;
}

export function naturalVoiceUrl(text: string, opts: { slow?: boolean; voice?: string } = {}): string | null {
    const t = text.trim();
    if (!CORTEX_API_URL || cloudOff() || !t || t.length > 1200) return null;
    const q = new URLSearchParams({ text: t });
    if (opts.slow) q.set('slow', '1');
    if (opts.voice) q.set('voice', opts.voice);
    return `${CORTEX_API_URL}/v1/lexica/tts?${q}`;
}

/**
 * Plays English text in a natural voice. Resolves true once it plays (or,
 * with `wait`, once it has finished), false when it cannot: then the caller
 * uses the system voice. `rate` is the system-voice rate the caller wanted.
 */
export async function speakNatural(text: string, opts: { slow?: boolean; voice?: string; rate?: number; wait?: boolean; onStart?: () => void } = {}): Promise<boolean> {
    const el = audioElement();
    if (!el) return false;
    // The cached file first: instant, no server, no quota.
    const stored = storedVoiceUrl(text, opts);
    if (stored) {
        halt();
        const mine = seq;
        el.src = stored;
        el.playbackRate = opts.rate ? Math.min(1.3, Math.max(0.6, opts.rate / 0.9)) : 1;
        try {
            const started = await Promise.race([el.play().then(() => 'ok' as const), new Promise<'timeout'>((r) => setTimeout(() => r('timeout'), 3000))]);
            if (mine !== seq) return true;
            if (started === 'ok') {
                opts.onStart?.();
                if (opts.wait) await untilDone(el);
                return true;
            }
            el.pause();
        } catch (e) {
            if (mine !== seq) return true;
            if (e instanceof DOMException && e.name === 'NotAllowedError') return false;
            // Not made yet: the API makes it (and caches it for everyone).
            notStored.set(stored, Date.now());
        }
    }
    // The voice made on this device, when the learner turned it on and it passed the speed test
    const made = await synthOnDevice(text, opts);
    if (made) {
        halt();
        const mine = seq;
        const local = URL.createObjectURL(made);
        el.src = local;
        el.playbackRate = opts.rate ? Math.min(1.3, Math.max(0.6, opts.rate / 0.9)) : 1;
        try {
            await el.play();
            if (mine !== seq) return true;
            opts.onStart?.();
            if (opts.wait) await untilDone(el);
            return true;
        } catch (e) {
            if (mine !== seq) return true;
            if (e instanceof DOMException && e.name === 'NotAllowedError') return false;
        } finally {
            setTimeout(() => URL.revokeObjectURL(local), 60_000);
        }
    }
    const url = naturalVoiceUrl(text, opts);
    if (!url) return false;
    halt();
    const mine = seq;
    el.src = url;
    el.playbackRate = opts.rate ? Math.min(1.3, Math.max(0.6, opts.rate / 0.9)) : 1;
    // A text is generated on first request; do not keep the learner waiting forever. When the
    // natural voice is late, the system voice speaks this once and the natural one keeps loading
    // for next time. Slowness never switches the natural voice off: voices changing from one tap
    // to the next sounded broken.
    const waitMs = text.length <= 40 ? 4500 : Math.min(6500, 3500 + text.length * 15);
    const timeout = new Promise<'timeout'>((r) => setTimeout(() => r('timeout'), waitMs));
    try {
        const started = await Promise.race([el.play().then(() => 'ok' as const), timeout]);
        if (mine !== seq) return true; // stopped meanwhile: nothing else should play
        if (started === 'timeout') {
            el.pause();
            warm(url);
            return false;
        }
    } catch (e) {
        if (mine !== seq) return true;
        // Autoplay rules are not the API's fault; anything else turns it off for the session.
        if (!(e instanceof DOMException && e.name === 'NotAllowedError')) cloudOffUntil = Date.now() + CLOUD_REST_MS;
        return false;
    }
    // It played: the API has made the clip, so it is a stored file from now on
    if (stored) notStored.delete(stored);
    opts.onStart?.();
    if (opts.wait) await untilDone(el);
    return true;
}

const untilDone = (el: HTMLAudioElement) =>
    new Promise<void>((r) => {
        el.addEventListener('ended', () => r(), { once: true });
        el.addEventListener('pause', () => r(), { once: true });
    });

async function fallback(cardId: string, clip: Clip): Promise<AudioTier> {
    const card = getCard(cardId);
    if (card && clip === 'word' && (await speakNatural(card.word))) return 'natural';
    return systemFallback(cardId, clip);
}

function systemFallback(cardId: string, clip: Clip): AudioTier {
    const card = getCard(cardId);
    if (!card) return 'none';
    const text = clip === 'word' ? card.word : clip === 'meaning' ? card.translationHint : card.scenario;
    // Vietnamese system voices read the embedded English word badly, so the
    // scenario only falls back to the word itself.
    if (clip === 'scenario') return speakWithSystem(card.word, 'en') ? 'system' : 'none';
    return speakWithSystem(text ?? '', clip === 'meaning' ? 'vi' : 'en') ? 'system' : 'none';
}

/** Plays one clip of a card; resolves with the tier that was used. */
export async function play(cardId: string, clip: Clip = 'word'): Promise<AudioTier> {
    const url = getCard(cardId)?.audio?.[clip];
    const el = audioElement();
    if (url && el) {
        halt();
        el.src = url;
        try {
            await el.play();
            return 'file';
        } catch {
            // Offline, blocked autoplay or a missing file: use another voice.
        }
    }
    return fallback(cardId, clip);
}

/** Speaks free text (words the user looked up, "Đọc" passages); `rate` defaults per language. */
export async function playText(text: string, lang: 'en' | 'vi' = 'en', rate?: number): Promise<AudioTier> {
    if (lang === 'en' && (await speakNatural(text, { rate, slow: rate !== undefined && rate < 0.8 }))) return 'natural';
    return speakWithSystem(text, lang, rate) ? 'system' : 'none';
}

/**
 * A listening game's line (or lines, one after another), from the clips made in advance (gameClips).
 * Slower or faster is the same clip stretched. Resolves once it is heard to start, with the voice used;
 * 'none' when nothing on this device could say it.
 */
export function playLines(lines: readonly string[], rate?: number): Promise<AudioTier> {
    const mine = ++run;
    return new Promise((resolve) => {
        void (async () => {
            for (let i = 0; i < lines.length; i++) {
                const next = lines[i + 1] ? storedVoiceUrl(lines[i + 1]) : null;
                if (next) warm(next);
                const ok = await speakNatural(lines[i], { rate, wait: true, onStart: () => resolve('natural') });
                // Stopped, or another line was asked for: nothing is wrong, and nothing more to say
                if (mine !== run) return resolve('natural');
                if (!ok) return resolve((await speakWithSystemHeard(lines.slice(i).join(' '), rate)) || mine !== run ? 'system' : 'none');
            }
            resolve('natural');
        })();
    });
}

/**
 * Reads several short texts one after another ("Nghe cả đoạn"). One long text
 * made the natural voice wait for a whole passage to be generated; short parts
 * start in seconds, and the next part is requested while this one plays.
 * `onEnd` runs when the last part ends (also when a part falls back to the
 * system voice), but not when the learner stops it.
 */
export async function playSequence(texts: readonly string[], rate?: number, onEnd?: () => void): Promise<void> {
    const mine = ++run;
    const slow = rate !== undefined && rate < 0.8;
    for (let i = 0; i < texts.length; i++) {
        if (mine !== run) return;
        const next = texts[i + 1] ? naturalVoiceUrl(texts[i + 1], { slow }) : null;
        if (next && !cloudOff()) warm(next);
        const ok = await speakNatural(texts[i], { rate, slow, wait: true });
        if (mine !== run) return;
        if (!ok) {
            // The system voice reads the rest in one go
            const rest = texts.slice(i).join(' ');
            if (!speakWithSystem(rest, 'en', rate, () => mine === run && onEnd?.())) onEnd?.();
            return;
        }
    }
    onEnd?.();
}

/** Starts loading an audio URL so playing it later is instant (the browser keeps it cached). */
function warm(url: string) {
    if (typeof Audio === 'undefined' || preloaded.has(url)) return;
    const a = new Audio();
    a.preload = 'auto';
    a.src = url;
    preloaded.set(url, a);
    if (preloaded.size > 30) {
        const [oldest] = preloaded.keys();
        preloaded.delete(oldest);
    }
}

/**
 * Warms the cache for the next cards' word clips: the card's own file, or
 * else the natural voice the API makes (generated on first request, which
 * was the slow part when a learner tapped to listen).
 */
export function preload(cardIds: string[], clip: Clip = 'word') {
    for (const id of cardIds) {
        const card = getCard(id);
        const url = card?.audio?.[clip] ?? (card && clip === 'word' ? storedVoiceUrl(card.word) : null);
        if (url) warm(url);
    }
}

/**
 * Starts loading the natural voice for these texts, so the first tap plays at
 * once. Only cached files: preloading never asks the API to make a voice
 * (that spent its daily quota on clips nobody played).
 */
export function preloadText(texts: readonly { text: string; slow?: boolean; voice?: string }[]) {
    for (const t of texts) {
        const url = storedVoiceUrl(t.text, t);
        if (url) warm(url);
    }
}

export const AudioService = { play, playText, playLines, playSequence, preload, preloadText, stop, unlock };
