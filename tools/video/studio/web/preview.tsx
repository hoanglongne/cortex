/**
 * A live preview of a spec inside the dashboard (no sound of voices: it plays the same picture,
 * captions and UI sounds the build makes). Bundled into lexvid.js with the builder.
 */
import { createElement, type RefObject } from 'react';
import { createRoot } from 'react-dom/client';
import { Player, type PlayerRef } from '@remotion/player';
import { checkSpec, type Spec } from '../src/spec';
import { DIMENSIONS } from '../src/theme';
import { Video } from '../src/Video';

export type PreviewHandle = {
    /** Show another spec (the same player and position when the size does not change) */
    update: (spec: unknown) => string[];
    seek: (seconds: number) => void;
    destroy: () => void;
};

export function mountPreview(el: HTMLElement, first: unknown): PreviewHandle {
    const root = createRoot(el);
    const player: { current: PlayerRef | null } = { current: null };
    let last: Spec | null = null;
    const show = (spec: Spec) => {
        const { width, height } = DIMENSIONS[spec.size];
        last = spec;
        root.render(
            createElement(Player, {
                ref: player as RefObject<PlayerRef>,
                component: Video as never,
                inputProps: { spec } as never,
                durationInFrames: Math.max(1, Math.ceil(spec.duration * spec.fps)),
                fps: spec.fps,
                compositionWidth: width,
                compositionHeight: height,
                controls: true,
                loop: true,
                clickToPlay: true,
                acknowledgeRemotionLicense: true,
                style: { width: '100%', aspectRatio: `${width} / ${height}`, borderRadius: 12, overflow: 'hidden' },
            }),
        );
    };
    const update = (input: unknown) => {
        const r = checkSpec(input);
        if (!r.ok) return r.errors;
        show(r.spec);
        return [];
    };
    const errors = update(first);
    if (errors.length) throw new Error(`spec sai:\n${errors.join('\n')}`);
    return {
        update,
        seek: s => player.current?.seekTo(Math.round(s * (last?.fps ?? 30))),
        destroy: () => root.unmount(),
    };
}
