import { useMemo } from 'react';
import { Sequence, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
import { useTime } from '../anim';
import { useLayout } from '../layout';
import { SFX } from '../sfx';
import type { Spec } from '../spec';
import { useTheme } from '../theme';
import { sfxEvents } from '../timing';

/** One short sound per scene change, item and tap. */
export function Sfx({ scenes }: { scenes: Spec['scenes'] }) {
    const { fps } = useVideoConfig();
    const events = useMemo(() => sfxEvents(scenes), [scenes]);
    return (
        <>
            {events.map((e, i) => (
                <Sequence key={i} from={Math.round(e.at * fps)} durationInFrames={Math.round(fps * 1.2)} layout="none">
                    <Audio src={SFX[e.kind].src} volume={SFX[e.kind].volume} />
                </Sequence>
            ))}
        </>
    );
}

/** A thin bar along the top edge: how far into the video we are. */
export function Progress({ duration }: { duration: number }) {
    const C = useTheme();
    const t = useTime();
    const { px, width } = useLayout();
    const h = px(12);
    return (
        <div
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width,
                height: h,
                background: 'rgba(21,21,21,.12)',
            }}
        >
            <div
                style={{
                    width: `${Math.min(100, (t / duration) * 100)}%`,
                    height: h,
                    background: C.lime,
                    borderRight: `${px(4)}px solid ${C.line}`,
                    borderBottom: `${px(3)}px solid ${C.line}`,
                }}
            />
        </div>
    );
}
