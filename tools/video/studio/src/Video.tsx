import { useMemo } from 'react';
import { AbsoluteFill, OffthreadVideo, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
import { asset } from './asset';
import { DecorProvider, DepProvider, MotionProvider, useTime } from './anim';
import { FillCtx, OnVideo } from './layout';
import type { Spec } from './spec';
import { makeTheme, ThemeProvider, useTheme } from './theme';
import { Captions } from './ui/Captions';
import { Chrome } from './ui/Chrome';
import { Backdrop } from './ui/Backdrop';
import { Paper } from './ui/Paper';
import { useFont } from './fonts';
import { Counter, Progress, Sfx } from './ui/Extras';
import { SceneLayer } from './SceneLayer';
import { Watermark } from './ui/Watermark';
import { Decor } from './decor/Decor';
import { enterProgress, exitProgress, layerStyle, resolveTransitions, TIMING, wipePosition } from './transitions';

export function Video({ spec }: { spec: Spec }) {
    const C = useMemo(() => makeTheme(spec), [spec]);
    useFont(spec.font);
    const t = useTime();
    const { width, height } = useVideoConfig();
    // kinds[i]: how scene i arrives (and so how scene i-1 leaves)
    const kinds = useMemo(() => resolveTransitions(spec.transition, spec.scenes), [spec.transition, spec.scenes]);
    const onVideo = !!spec.background;
    // The small title under the tag would repeat a title scene's big one
    const current = Math.max(
        0,
        spec.scenes.findIndex((s, i) => t >= s.start && t < Math.max(s.end, spec.scenes[i + 1]?.start ?? spec.duration)),
    );
    const titleOn = spec.scenes.some((s, i) => s.type === 'title' && t >= s.start && t < Math.max(s.end, spec.scenes[i + 1]?.start ?? spec.duration));
    // The "2/5" badge counts the scenes that carry content (not the title or the outro)
    const content = spec.scenes.map((s, i) => (s.type === 'title' || s.type === 'outro' ? -1 : i)).filter(i => i >= 0);
    const rank = content.indexOf(current);
    const counter = spec.counter && rank >= 0 ? { n: rank + 1, of: content.length } : null;
    return (
        <ThemeProvider value={C}>
            <MotionProvider value={spec.motion}>
                <DecorProvider value={spec.decor !== 'khong'}>
                    <DepProvider value={spec.sceneStyle === 'dep'}>
                        <OnVideo.Provider value={onVideo}>
                            <FillCtx.Provider value={spec.fill === 'day'}>
                            <AbsoluteFill style={{ background: onVideo ? C.bg : spec.backdrop === 'doi-mau' ? C.tints[current % C.tints.length] : C.bg, fontFamily: C.font, color: C.ink }}>
                                {spec.background && <OffthreadVideo src={asset(spec.background.video)} muted={spec.background.muted} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                                {!onVideo && (spec.backdrop === 'doi-mau' ? C.paper && <Paper /> : spec.backdrop !== 'tron' && <Backdrop kind={spec.backdrop} />)}
                                {spec.audio && <Audio src={asset(spec.audio)} />}
                                <Chrome tag={spec.tag} title={titleOn ? undefined : spec.title} label={spec.label} onVideo={onVideo} />
                                {spec.scenes.map((scene, i) => {
                                    // Each scene stays until the next one starts, then leaves the way the transition says
                                    const until = Math.max(scene.end, spec.scenes[i + 1]?.start ?? spec.duration);
                                    const leaving = kinds[i + 1] ?? 'mo';
                                    if (t < scene.start || t >= until + TIMING[leaving].exit) return null;
                                    // Leaving takes over from arriving: the two parts of a scene's life use the kind of their own cut
                                    const x = exitProgress(leaving, t, until);
                                    const style = x > 0 ? layerStyle(leaving, 1, x, width, height) : layerStyle(kinds[i], enterProgress(kinds[i], t, scene.start, i === 0), 0, width, height);
                                    return <SceneLayer key={i} scene={scene} index={i} spec={spec} style={style} />;
                                })}
                                {spec.scenes.map((s, i) => (i > 0 && kinds[i] === 'quet' ? <Wipe key={s.start} at={s.start} t={t} /> : null))}
                                {spec.decor !== 'khong' && !onVideo && current >= 0 && spec.scenes[current].type !== 'illustration' && (
                                    <Decor key={current} index={current} start={spec.scenes[current].start} n={spec.decor === 'nhieu' ? 5 : 2} />
                                )}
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
                                {spec.progress && <Progress duration={spec.duration} style={spec.progressStyle} scenes={spec.scenes} />}
                                {counter && <Counter n={counter.n} of={counter.of} />}
                                {spec.watermark && <Watermark mark={spec.watermark} lift={!!counter && spec.watermark.pos === 'tren-trai'} />}
                            </AbsoluteFill>
                            </FillCtx.Provider>
                        </OnVideo.Provider>
                    </DepProvider>
                </DecorProvider>
            </MotionProvider>
        </ThemeProvider>
    );
}

/** The colour band of the `quet` transition, sweeping across the frame over a cut */
function Wipe({ at, t }: { at: number; t: number }) {
    const C = useTheme();
    const x = wipePosition(t, at);
    if (x === null) return null;
    return <AbsoluteFill style={{ left: `${x * 100}%`, width: '100%', background: C.lime }} />;
}
