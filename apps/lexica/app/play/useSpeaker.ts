'use client';

import { useCallback, useState } from 'react';
import { AudioService } from '../lib/audio/AudioService';

/**
 * Speaking a line in a listening game, with the state the learner needs to see: "loading" while the
 * voice is fetched (it can take a second or two, and looked like a dead button), and "failed" when no voice could play it (so the game says so and
 * lets the learner go on, instead of a button that does nothing, issue #219).
 */
export type SpeakState = 'idle' | 'loading' | 'failed';

export function useSpeaker() {
    const [state, setState] = useState<SpeakState>('idle');
    const say = useCallback(async (text: string | readonly string[], rate?: number) => {
        AudioService.unlock(); // inside the tap, before anything is awaited
        setState('loading');
        try {
            const tier = await AudioService.playLines(typeof text === 'string' ? [text] : text, rate);
            setState(tier === 'none' ? 'failed' : 'idle');
        } catch {
            setState('failed');
        }
    }, []);
    return { state, say };
}
