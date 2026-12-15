import { useEffect, useMemo, useState } from 'react';
import { cancelRender, continueRender, delayRender, interpolate } from 'remotion';
import { asset } from '../asset';
import { useAppear, useTime, usePop } from '../anim';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { type Theme, useTheme } from '../theme';
import { Box } from '../ui/Box';
import { Stage } from '../ui/Stage';

const SHAPES = 'path, line, polyline, polygon, circle, rect, ellipse';
const paletteOf = (C: Theme) => [C.ink, C.surface, C.bg, C.lime, C.sky, C.pink, C.peach, C.rose, C.muted];
const DRAW = 1.2; // seconds to draw the lines
const FILL = 0.5; // then the colours fade in

const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
function nearest(color: string, PALETTE: string[]): string | null {
    const m = color.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!m) return null;
    const hex = m[1].length === 3 ? `#${[...m[1]].map(c => c + c).join('')}` : `#${m[1]}`;
    const [r, g, b] = rgb(hex);
    let best = PALETTE[0];
    let d = Infinity;
    for (const p of PALETTE) {
        const [pr, pg, pb] = rgb(p);
        const e = (r - pr) ** 2 * 0.3 + (g - pg) ** 2 * 0.59 + (b - pb) ** 2 * 0.11;
        if (e < d) [best, d] = [p, e];
    }
    return best;
}

/** Prepare an SVG: every shape gets a length of 1 (for drawing), an ink outline if it has none, and optionally style C colours. */
function prepare(svg: string, recolor: boolean, C: Theme): string {
    const PALETTE = paletteOf(C);
    const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
    const root = doc.documentElement;
    if (root.nodeName !== 'svg') throw new Error('File minh hoạ không phải SVG.');
    root.setAttribute('width', '100%');
    root.setAttribute('height', '100%');
    root.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    doc.querySelectorAll(SHAPES).forEach(el => {
        el.setAttribute('pathLength', '1');
        el.setAttribute('class', `${el.getAttribute('class') ?? ''} ill`.trim());
        if (!el.getAttribute('stroke') || el.getAttribute('stroke') === 'none') {
            el.setAttribute('stroke', C.ink);
            el.setAttribute('stroke-width', '2');
            el.setAttribute('vector-effect', 'non-scaling-stroke');
            el.setAttribute('data-outline', '1');
        }
        if (recolor) {
            for (const a of ['fill', 'stroke']) {
                const v = el.getAttribute(a);
                const n = v && nearest(v, PALETTE);
                if (n) el.setAttribute(a, n);
            }
        }
    });
    return new XMLSerializer().serializeToString(root);
}

const RASTER = /^data:image\/(png|jpeg|webp)|\.(png|jpe?g|webp)$/i;

/** A picture file (png, jpg, webp): shown as it is, popping in; there are no lines to draw. */
function Picture({ scene }: { scene: SceneOf<'illustration'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, stage } = useLayout();
    const p = useAppear(scene.start);
    const cap = useAppear(scene.start + 0.4);
    const side = Math.min(stage.width, stage.height * (scene.caption ? 0.78 : 0.95));
    return (
        <Stage style={{ gap: px(30) }}>
            <Box style={{ width: side, height: side, padding: px(24), boxSizing: 'border-box', ...pop(p) }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset(scene.svg)} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: px(18) }} />
            </Box>
            {scene.caption && <div style={{ color: C.fg, fontSize: px(54), fontWeight: 700, textAlign: 'center', lineHeight: 1.2, ...pop(cap) }}>{scene.caption}</div>}
        </Stage>
    );
}

/** An SVG drawing (made by hand, from an icon set, or traced from a picture), drawn line by line; or a picture file. */
export function Illustration({ scene }: { scene: SceneOf<'illustration'> }) {
    return RASTER.test(scene.svg) ? <Picture scene={scene} /> : <Drawing scene={scene} />;
}

function Drawing({ scene }: { scene: SceneOf<'illustration'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, stage } = useLayout();
    const t = useTime() - scene.start;
    const p = useAppear(scene.start);
    const cap = useAppear(scene.start + DRAW + FILL * 0.5);
    const [raw, setRaw] = useState<string | null>(null);
    const [handle] = useState(() => delayRender(`svg ${scene.svg}`));
    useEffect(() => {
        fetch(asset(scene.svg))
            .then(r => (r.ok ? r.text() : Promise.reject(new Error(`Không mở được ${scene.svg}`))))
            .then(text => {
                setRaw(text);
                continueRender(handle);
            })
            .catch(e => cancelRender(e));
    }, [scene.svg, handle]);
    const html = useMemo(() => (raw ? prepare(raw, scene.recolor, C) : ''), [raw, scene.recolor, C]);

    const drawn = scene.draw ? interpolate(t, [0, DRAW], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
    const fill = scene.draw ? interpolate(t, [DRAW * 0.7, DRAW + FILL], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1;
    const side = Math.min(stage.width, stage.height * (scene.caption ? 0.78 : 0.95));
    return (
        <Stage style={{ gap: px(30) }}>
            <Box style={{ width: side, height: side, padding: px(36), boxSizing: 'border-box', ...pop(p) }}>
                <style>{`.ill-wrap .ill { stroke-dasharray: 1; stroke-dashoffset: ${drawn}; fill-opacity: ${fill}; }`}</style>
                <div className="ill-wrap" style={{ width: '100%', height: '100%' }} dangerouslySetInnerHTML={{ __html: html }} />
            </Box>
            {scene.caption && <div style={{ color: C.fg, fontSize: px(54), fontWeight: 700, textAlign: 'center', lineHeight: 1.2, ...pop(cap) }}>{scene.caption}</div>}
        </Stage>
    );
}
