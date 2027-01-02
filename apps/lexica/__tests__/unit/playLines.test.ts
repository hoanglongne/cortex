import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CORE_PASSAGES } from '../../app/data/passages';
import { gameClips } from '../../app/lib/audio/clips';
import { dictationRounds, fillRounds, LINKED } from '../../app/lib/games/listen';
import { sentencesOf, splitSentences } from '../../app/lib/games/rounds';
import { VOCAB_DATABASE } from '../../app/data/vocabCards';

/** The listening games were silent where the device has no English voice: their lines had no clip of their own. */
describe('voices of the listening games', () => {
    it('every line the games can say has a clip made in advance', () => {
        const have = new Set(gameClips(CORE_PASSAGES).map((c) => c.text));
        const texts = CORE_PASSAGES.map((p) => p.text);
        const said = [
            ...LINKED.map((l) => l.said),
            ...dictationRounds(VOCAB_DATABASE, sentencesOf(texts), 300).map((r) => r.sentence),
            ...fillRounds(VOCAB_DATABASE, texts, 300).flatMap((r) => r.lines),
        ];
        expect(said.length).toBeGreaterThan(200);
        expect(said.filter((s) => !have.has(s))).toEqual([]);
    });

    it('does not cut a sentence after "Mr."', () => {
        expect(splitSentences('Mr. Son called Mrs. Lan. "Is Dr. An in?" She waited.').map((s) => s.trim())).toEqual(['Mr. Son called Mrs. Lan.', '"Is Dr. An in?"', 'She waited.']);
    });
});

describe('playLines', () => {
    type Utterance = { text: string; onstart?: () => void; onend?: () => void; onerror?: () => void };
    let speak: (u: Utterance) => void;
    beforeEach(() => {
        vi.resetModules();
        vi.useFakeTimers();
        // No clip can be loaded
        vi.stubGlobal('Audio', class { src = ''; playbackRate = 1; pause() {} addEventListener() {} play() { return Promise.reject(new DOMException('', 'NotSupportedError')); } });
        vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(public text: string) {} });
        Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { speaking: false, pending: false, cancel() {}, resume() {}, getVoices: () => [], speak: (u: Utterance) => speak(u) } });
    });
    afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
    const play = async () => {
        const { playLines } = await import('../../app/lib/audio/AudioService');
        const tier = playLines(['One line.', 'Two lines.']);
        await vi.advanceTimersByTimeAsync(5000);
        return tier;
    };

    it('the device voice reads all of it when there is no clip', async () => {
        const said: string[] = [];
        speak = (u) => { said.push(u.text); u.onstart?.(); };
        expect(await play()).toBe('system');
        expect(said).toEqual(['One line. Two lines.']);
    });
    it('says "none" when the device voice never starts', async () => {
        speak = () => {};
        expect(await play()).toBe('none');
    });
    it('says "none" when the device voice fails at once', async () => {
        speak = (u) => u.onerror?.();
        expect(await play()).toBe('none');
    });
});
