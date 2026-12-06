import { useMemo } from 'react';
import { AbsoluteFill, interpolate, OffthreadVideo } from 'remotion';
import { Audio } from '@remotion/media';
import { asset } from './asset';
import './fonts';
import { useTime } from './anim';
import { OnVideo } from './layout';
import { SCENES } from './scenes';
import type { Spec } from './spec';
import { FONT, makeTheme, ThemeProvider, useTheme } from './theme';
import { Captions } from './ui/Captions';
import { Chrome } from './ui/Chrome';
import { Paper } from './ui/Paper';
import { Progress, Sfx } from './ui/Extras';

const FADE = 0.2;

export function Video({ spec }: { spec: Spec }) {
    const C = useMemo(() => makeTheme(spec), [spec]);
    const t = useTime();
    const onVideo = !!spec.background;
    // The small title under the tag would repeat a title scene's big one
    const current = Math.max(
        0,
        spec.scenes.findIndex((s, i) => t >= s.start && t < Math.max(s.end, spec.scenes[i + 1]?.start ?? spec.duration)),
    );
    const titleOn = spec.scenes.some((s, i) => s.type === 'title' && t >= s.start && t < Math.max(s.end, spec.scenes[i + 1]?.start ?? spec.duration));
    return (
        <ThemeProvider value={C}>
            <OnVideo.Provider value={onVideo}>
                <AbsoluteFill style={{ background: onVideo ? C.bg : C.tints[current % C.tints.length], fontFamily: FONT, color: C.ink }}>
                    {spec.background && <OffthreadVideo src={asset(spec.background.video)} muted={spec.background.muted} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                    {C.paper && !onVideo && <Paper />}
                    {spec.audio && <Audio src={asset(spec.audio)} />}
                    <Chrome tag={spec.tag} title={titleOn ? undefined : spec.title} label={spec.label} onVideo={onVideo} />
                    {spec.scenes.map((scene, i) => {
                        // Each scene stays until the next one starts, then fades out
                        const until = Math.max(scene.end, spec.scenes[i + 1]?.start ?? spec.duration);
                        if (t < scene.start || t >= until + FADE) return null;
                        const Comp = SCENES[scene.type];
                        const out = interpolate(t, [until, until + FADE], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
                        return (
                            <AbsoluteFill key={i} style={{ opacity: out }}>
                                {Comp ? <Comp scene={scene} /> : <Missing type={scene.type} />}
                            </AbsoluteFill>
                        );
                    })}
                    {spec.captionStyle !== 'off' && (
                        <Captions
                            captions={spec.captions}
                            onVideo={onVideo}
                            style={spec.captionStyle === 'line' ? 'line' : 'word'}
                            look={spec.captionLook}
                            pos={spec.captionPos}
                            size={spec.captionSize}
                            words={spec.captionWords}
                            hasTag={!!spec.tag}
                        />
                    )}
                    {spec.sfx && <Sfx scenes={spec.scenes} />}
                    {spec.progress && <Progress duration={spec.duration} />}
                </AbsoluteFill>
            </OnVideo.Provider>
        </ThemeProvider>
    );
}

function Missing({ type }: { type: string }) {
    const C = useTheme();
    return <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', fontSize: 60, color: C.danger }}>Chưa có cảnh kiểu &quot;{type}&quot;</AbsoluteFill>;
}
