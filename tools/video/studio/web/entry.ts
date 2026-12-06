/**
 * Build a video in the browser (dashboard → "Dựng trên máy này"). Bundled by web/build.mjs into
 * apps/dashboard/public/lexvid-web/lexvid.js, so the dashboard loads it without importing Remotion.
 */
import { canRenderMediaOnWeb, renderMediaOnWeb, renderStillOnWeb } from '@remotion/web-renderer';
import { Cover } from '../src/Cover';
import { loadFont } from '../src/fonts';
import { checkSpec, type Spec } from '../src/spec';
import { DIMENSIONS } from '../src/theme';
import { Video } from '../src/Video';

export { mountPreview } from './preview';
export type Progress = (done: number) => void;

function composition(spec: Spec, id: 'Video' | 'Cover') {
    const { width, height } = DIMENSIONS[spec.size];
    return { id, component: (id === 'Video' ? Video : Cover) as React.FC<{ spec: Spec }>, width, height, fps: spec.fps, durationInFrames: id === 'Video' ? Math.ceil(spec.duration * spec.fps) : 1 };
}

function parse(input: unknown): Spec {
    const r = checkSpec(input);
    if (!r.ok) throw new Error(`spec sai:\n${r.errors.join('\n')}`);
    return r.spec;
}

/** mp4 (H.264 + AAC) when this browser can encode it, else WebM. */
export async function pickFormat(spec: unknown) {
    const s = parse(spec);
    await loadFont(s.font);
    for (const [container, videoCodec, audioCodec] of [
        ['mp4', 'h264', 'aac'],
        ['webm', 'vp9', 'opus'],
        ['webm', 'vp8', 'opus'],
    ] as const) {
        const r = await canRenderMediaOnWeb({ container, videoCodec, audioCodec, width: DIMENSIONS[s.size].width, height: DIMENSIONS[s.size].height });
        if (r.canRender) return { container, videoCodec, audioCodec };
    }
    return null;
}

export async function renderVideo(spec: unknown, opts: { onProgress?: Progress; signal?: AbortSignal } = {}) {
    const s = parse(spec);
    await loadFont(s.font);
    const fmt = await pickFormat(s);
    if (!fmt) throw new Error('Trình duyệt này không mã hoá được video (cần Chrome hoặc Edge bản mới).');
    const r = await renderMediaOnWeb({
        composition: composition(s, 'Video'),
        inputProps: { spec: s },
        ...fmt,
        licenseKey: 'free-license',
        scale: s.quality === 'nhe' ? 2 / 3 : 1,
        signal: opts.signal ?? null,
        onProgress: p => opts.onProgress?.(p.progress),
    });
    return { blob: await r.getBlob(), ext: fmt.container };
}

export async function renderCover(spec: unknown): Promise<Blob> {
    const s = parse(spec);
    await loadFont(s.font);
    const r = await renderStillOnWeb({ composition: composition(s, 'Cover'), inputProps: { spec: s }, frame: 0, licenseKey: 'free-license' });
    return r.blob({ format: 'png' });
}

/** One frame of the video as a PNG, drawn by the web renderer (used by scripts/snap.mjs to check how a browser build looks) */
export async function renderFrame(spec: unknown, seconds: number): Promise<Blob> {
    const s = parse(spec);
    await loadFont(s.font);
    const frame = Math.min(Math.ceil(s.duration * s.fps) - 1, Math.max(0, Math.round(seconds * s.fps)));
    const r = await renderStillOnWeb({ composition: composition(s, 'Video'), inputProps: { spec: s }, frame, licenseKey: 'free-license' });
    return r.blob({ format: 'png' });
}
