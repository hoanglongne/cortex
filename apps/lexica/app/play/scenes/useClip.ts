'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import CLIPS from '../../data/listenClips.json';
import { AudioService } from '../../lib/audio/AudioService';

export interface ClipInfo { text: string; seconds: number; wave: number[] }
export const clipInfo = (id: string): ClipInfo => (CLIPS as Record<string, ClipInfo>)[id];

/** Share of a clip to hear before it counts as heard. */
const HEARD_AT = 0.4;
const SLOW = 0.78;

/**
 * Plays the ready-made clips of a listening scene, one at a time. A clip that cannot load (offline)
 * is read by the app's other voices instead, and the learner is never locked out: it counts as heard.
 */
export function useClip() {
    const el = useRef<HTMLAudioElement | null>(null);
    const [current, setCurrent] = useState<string | null>(null);
    const [playing, setPlaying] = useState(false);
    const [at, setAt] = useState(0);
    const [heard, setHeard] = useState<ReadonlySet<string>>(new Set());
    const [failed, setFailed] = useState(false);
    /** Only the newest play may change what is shown. */
    const turn = useRef(0);

    const hear = useCallback((id: string) => setHeard((h) => (h.has(id) ? h : new Set(h).add(id))), []);

    const stop = useCallback(() => {
        turn.current++;
        el.current?.pause();
        AudioService.stop();
        setPlaying(false);
    }, []);

    useEffect(() => () => {
        turn.current++;
        el.current?.pause();
        AudioService.stop();
    }, []);

    const play = useCallback((id: string, opts: { slow?: boolean; onEnd?: () => void } = {}) => {
        AudioService.unlock();
        AudioService.stop();
        const mine = ++turn.current;
        const live = () => mine === turn.current;
        const a = (el.current ??= new Audio());
        a.pause();
        a.src = `/listen/${id}.mp3`;
        a.playbackRate = opts.slow ? SLOW : 1;
        setCurrent(id);
        setAt(0);
        setFailed(false);
        setPlaying(true);
        a.ontimeupdate = () => {
            if (!live() || !a.duration) return;
            const share = a.currentTime / a.duration;
            setAt(share);
            if (share >= HEARD_AT) hear(id);
        };
        a.onended = () => {
            if (!live()) return;
            setAt(1);
            setPlaying(false);
            hear(id);
            opts.onEnd?.();
        };
        a.play().catch(async (e: unknown) => {
            if (!live()) return;
            setPlaying(false);
            // The browser wants a tap first: the play button is still there
            if (e instanceof DOMException && (e.name === 'NotAllowedError' || e.name === 'AbortError')) return;
            const tier = await AudioService.playText(clipInfo(id).text, 'en', opts.slow ? 0.7 : undefined).catch(() => 'none' as const);
            if (!live()) return;
            if (tier === 'none') setFailed(true);
            hear(id);
            opts.onEnd?.();
        });
    }, [hear]);

    /** The round button: plays, or stops the clip that is playing. */
    const toggle = useCallback((id: string, slow?: boolean) => (playing && current === id && !slow ? stop() : play(id, { slow })), [playing, current, play, stop]);

    return { current, playing, at, heard, failed, play, stop, toggle };
}

export type Clip = ReturnType<typeof useClip>;
