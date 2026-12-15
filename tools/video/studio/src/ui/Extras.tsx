import { useMemo } from 'react';
import { Sequence, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
import { useTime } from '../anim';
import { useLayout } from '../layout';
import { SFX } from '../sfx';
import type { Spec } from '../spec';
import { edge, useTheme } from '../theme';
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

/** How far into the video we are: a thin bar along the top, a piece per scene, or a dot per scene. */
export function Progress({ duration, style = 'thanh', scenes }: { duration: number; style?: 'thanh' | 'doan' | 'cham'; scenes?: Spec['scenes'] }) {
    const C = useTheme();
    const t = useTime();
    const { px, width, stage } = useLayout();
    const h = px(12);
    if (style !== 'thanh' && scenes && scenes.length > 1) {
        const starts = scenes.map(s => s.start);
        const ends = scenes.map((s, i) => starts[i + 1] ?? duration);
        if (style === 'doan') {
            const gap = px(6);
            return (
                <div style={{ position: 'absolute', top: 0, left: 0, width, height: h, display: 'flex', gap }}>
                    {scenes.map((s, i) => {
                        const k = Math.min(1, Math.max(0, (t - starts[i]) / (ends[i] - starts[i])));
                        return (
                            <div key={i} style={{ flex: ends[i] - starts[i], height: h, background: 'rgba(21,21,21,.12)' }}>
                                <div style={{ width: `${k * 100}%`, height: h, background: C.lime, borderBottom: edge(C, px, 3) }} />
                            </div>
                        );
                    })}
                </div>
            );
        }
        const current = Math.max(0, starts.filter(s => s <= t).length - 1);
        const d = px(22);
        return (
            <div style={{ position: 'absolute', top: stage.top + stage.height + px(26), left: 0, width, display: 'flex', justifyContent: 'center', gap: px(16) }}>
                {scenes.map((_, i) => (
                    <div
                        key={i}
                        style={{ width: i === current ? d * 2.2 : d, height: d, borderRadius: d, background: i <= current ? C.lime : 'transparent', border: edge(C, px, 3), boxSizing: 'border-box' }}
                    />
                ))}
            </div>
        );
    }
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
                    borderRight: edge(C, px, 4),
                    borderBottom: edge(C, px, 3),
                }}
            />
        </div>
    );
}

/** The "2/5" badge: which content scene we are on. */
export function Counter({ n, of }: { n: number; of: number }) {
    const C = useTheme();
    const { px, tagTop } = useLayout();
    return (
        <div
            style={{
                position: 'absolute',
                top: tagTop,
                left: px(60),
                background: C.lime,
                color: C.ink,
                border: edge(C, px, 4),
                borderRadius: px(30),
                padding: `${px(4)}px ${px(22)}px`,
                fontSize: px(36),
                fontWeight: 800,
            }}
        >
            {n}/{of}
        </div>
    );
}
