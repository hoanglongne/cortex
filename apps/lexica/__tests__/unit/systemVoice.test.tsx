import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';

/**
 * Issue #219, "Nghe chép": the listening games gave no sound and no sign why.
 * - the system voice must not speak straight after a cancel (browsers drop that utterance silently);
 * - the game shows "loading" while a voice is fetched, and says so when none could play.
 */
function fakeSynth(state: { speaking: boolean; pending: boolean }) {
    const calls: string[] = [];
    const synth = {
        get speaking() { return state.speaking; },
        get pending() { return state.pending; },
        cancel: vi.fn(() => calls.push('cancel')),
        resume: vi.fn(),
        speak: vi.fn(() => calls.push('speak')),
        getVoices: () => [] as SpeechSynthesisVoice[],
    };
    vi.stubGlobal('speechSynthesis', synth);
    // jsdom has no SpeechSynthesisUtterance
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(public text: string) {} lang = ''; rate = 1; voice: unknown = null; volume = 1; onend: unknown; onerror: unknown; });
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    return { synth, calls };
}

describe('speakWithSystem', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('speaks at once when nothing is speaking (a first speak stays inside the tap)', async () => {
        const { synth } = fakeSynth({ speaking: false, pending: false });
        const { speakWithSystem } = await import('../../app/lib/audio/AudioService');
        expect(speakWithSystem('hello there')).toBe(true);
        expect(synth.speak).toHaveBeenCalledTimes(1);
        expect(synth.cancel).not.toHaveBeenCalled();
    });

    it('waits a moment after a cancel instead of speaking in the same breath', async () => {
        const { synth, calls } = fakeSynth({ speaking: true, pending: false });
        const { speakWithSystem } = await import('../../app/lib/audio/AudioService');
        expect(speakWithSystem('second line')).toBe(true);
        expect(calls).toEqual(['cancel']);
        vi.advanceTimersByTime(100);
        expect(calls).toEqual(['cancel', 'speak']);
        expect(synth.resume).toHaveBeenCalled();
    });
});

describe('useSpeaker', () => {
    afterEach(() => {
        vi.resetModules();
        vi.doUnmock('../../app/lib/audio/AudioService');
    });

    async function withTier(tier: 'natural' | 'system' | 'none' | Promise<'none'>) {
        const unlock = vi.fn();
        const playLines = vi.fn(() => (tier instanceof Promise ? tier : Promise.resolve(tier)));
        vi.doMock('../../app/lib/audio/AudioService', () => ({ AudioService: { unlock, playLines, stop: vi.fn() } }));
        const { useSpeaker } = await import('../../app/play/useSpeaker');
        return { ...renderHook(() => useSpeaker()), unlock, playLines };
    }

    it('is idle after a voice played', async () => {
        const { result, unlock } = await withTier('natural');
        await act(() => result.current.say('hi'));
        expect(result.current.state).toBe('idle');
        expect(unlock).toHaveBeenCalledTimes(1);
    });

    it('says "failed" when no voice could play, so the game can tell the learner', async () => {
        const { result } = await withTier('none');
        await act(() => result.current.say('hi'));
        expect(result.current.state).toBe('failed');
    });

    it('shows "loading" while the voice is fetched, and unlocks the sound before anything is awaited', async () => {
        let done!: (t: 'none') => void;
        const slow = new Promise<'none'>((r) => (done = r));
        const { result, unlock, playLines } = await withTier(slow);
        let said!: Promise<void>;
        act(() => {
            said = result.current.say('a long sentence', 0.7);
        });
        expect(unlock).toHaveBeenCalledTimes(1);
        expect(playLines).toHaveBeenCalledWith(['a long sentence'], 0.7);
        await waitFor(() => expect(result.current.state).toBe('loading'));
        await act(async () => {
            done('none');
            await said;
        });
        expect(result.current.state).toBe('failed');
    });
});
