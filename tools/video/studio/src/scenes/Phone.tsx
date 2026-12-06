import { interpolate, OffthreadVideo, Sequence, useVideoConfig } from 'remotion';
import { asset } from '../asset';
import { useAppear, useTime, usePop } from '../anim';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { edge, shadowOf, useTheme } from '../theme';

const ZOOM_IN = 0.45;
const ZOOM_HOLD = 1.4;

/**
 * A screen recording of the app inside a phone, with a ring where each step taps, the
 * step's label, and an optional zoom on the spot. Steps come from tools/video/studio/record.mjs.
 */
export function Phone({ scene }: { scene: SceneOf<'phone'> }) {
    const pop = usePop();
    const C = useTheme();
    const { fps } = useVideoConfig();
    const { px, stage, labelTop, kind } = useLayout();
    const t = useTime() - scene.start; // seconds into the scene = into the recording (after videoStart)
    const enter = useAppear(scene.start);

    // The phone gets the stage plus the captions area: feature videos speak through the labels
    const side = kind === 'landscape';
    const top = stage.top;
    const bottom = labelTop - px(30);
    const phoneBottom = side ? bottom : bottom - px(150); // room for the step label under the phone
    const aspect = (scene.screen?.width ?? 390) / (scene.screen?.height ?? 844);
    const bezel = px(18);
    let h = phoneBottom - top;
    let w = h * aspect;
    const maxW = kind === 'portrait' ? stage.width : stage.width * 0.5;
    if (w > maxW) [w, h] = [maxW, maxW / aspect];
    const left = kind === 'landscape' ? stage.left + px(40) : (stage.left * 2 + stage.width - w) / 2;

    const steps = scene.steps;
    const current = [...steps].reverse().find(s => t >= s.at);
    const idx = current ? steps.indexOf(current) : -1;
    const until = idx >= 0 ? (steps[idx + 1]?.at ?? scene.end - scene.start) : 0;

    // Zoom: in on the step's spot, hold, back out
    let zoom = 1;
    let ox = 0.5;
    let oy = 0.5;
    for (const s of steps) {
        if (!s.zoom || s.x === undefined || s.y === undefined) continue;
        const z = interpolate(t, [s.at, s.at + ZOOM_IN, s.at + ZOOM_IN + ZOOM_HOLD, s.at + 2 * ZOOM_IN + ZOOM_HOLD], [1, s.zoom, s.zoom, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        if (z > zoom) [zoom, ox, oy] = [z, s.x, s.y];
    }

    return (
        <div style={{ position: 'absolute', inset: 0 }}>
            <div
                style={{
                    position: 'absolute',
                    top: top + (phoneBottom - top - h) / 2,
                    left,
                    width: w,
                    height: h,
                    borderRadius: px(64),
                    border: `${bezel}px solid ${C.line}`,
                    background: C.line,
                    boxShadow: shadowOf(C, px, 12),
                    overflow: 'hidden',
                    ...pop(enter),
                }}
            >
                <div style={{ position: 'absolute', inset: 0, borderRadius: px(46), overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `${ox * 100}% ${oy * 100}%` }}>
                        <Sequence from={Math.round(scene.start * fps)} layout="none">
                            <OffthreadVideo src={asset(scene.video)} startFrom={Math.round((scene.videoStart ?? 0) * fps)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </Sequence>
                        {current && current.x !== undefined && current.y !== undefined && <Ring at={current.at} t={t} x={current.x} y={current.y} />}
                    </div>
                </div>
            </div>
            {current && t < until + 0.1 && <StepLabel key={idx} n={idx + 1} label={current.label} at={scene.start + current.at} side={side} box={{ top, left, w, h, bottom }} />}
        </div>
    );
}

/** Where the tap lands: a lime ring that pulses twice. */
function Ring({ at, t, x, y }: { at: number; t: number; x: number; y: number }) {
    const C = useTheme();
    const { px } = useLayout();
    const k = t - at;
    if (k < 0 || k > 2.2) return null;
    const pulse = (k % 0.9) / 0.9;
    const size = px(70) + pulse * px(40);
    const o = interpolate(k, [0, 0.15, 1.9, 2.2], [0, 1, 1, 0]) * (1 - pulse * 0.6);
    return (
        <div
            style={{
                position: 'absolute',
                left: `${x * 100}%`,
                top: `${y * 100}%`,
                width: size,
                height: size,
                marginLeft: -size / 2,
                marginTop: -size / 2,
                borderRadius: '50%',
                border: `${px(8)}px solid ${C.lime}`,
                boxShadow: `0 0 0 ${px(4)}px ${C.line}`,
                opacity: o,
            }}
        />
    );
}

function StepLabel({ n, label, at, side, box }: { n: number; label: string; at: number; side: boolean; box: { top: number; left: number; w: number; h: number; bottom: number } }) {
    const pop = usePop();
    const C = useTheme();
    const { px, width } = useLayout();
    const p = useAppear(at, 15);
    const pill = (
        <div
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: px(18),
                background: C.lime,
                border: edge(C, px, 5),
                borderRadius: px(30),
                boxShadow: shadowOf(C, px, 6),
                padding: `${px(16)}px ${px(28)}px`,
                fontSize: px(side ? 52 : 46),
                fontWeight: 700,
                lineHeight: 1.2,
                maxWidth: side ? width - box.left - box.w - px(160) : px(900),
                ...pop(p),
            }}
        >
            <span
                style={{
                    flexShrink: 0,
                    width: px(54),
                    height: px(54),
                    borderRadius: px(27),
                    background: C.surface,
                    border: edge(C, px, 4),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: px(30),
                    fontWeight: 800,
                }}
            >
                {n}
            </span>
            {label}
        </div>
    );
    if (side) return <div style={{ position: 'absolute', left: box.left + box.w + px(80), top: box.top, height: box.bottom - box.top, display: 'flex', alignItems: 'center' }}>{pill}</div>;
    // Portrait/square: under the phone, so the app's own buttons stay visible
    return <div style={{ position: 'absolute', left: 0, width, top: box.bottom - px(130), display: 'flex', justifyContent: 'center', padding: `0 ${px(60)}px`, boxSizing: 'border-box' }}>{pill}</div>;
}
