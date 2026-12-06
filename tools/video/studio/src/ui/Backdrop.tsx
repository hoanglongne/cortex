import { AbsoluteFill } from 'remotion';
import { useTime } from '../anim';
import { useLayout } from '../layout';
import { useTheme, type Backdrop as BackdropId } from '../theme';
import { Paper } from './Paper';

/** A small deterministic generator, so the grain is the same on every frame and in every renderer */
function lcg(seed: number) {
    let x = seed;
    return () => (x = (x * 1664525 + 1013904223) % 4294967296) / 4294967296;
}

/**
 * Patterned backdrops, drawn as plain SVG shapes (no gradients or masks, which the browser build does not draw).
 * `doi-mau` and `tron` are just colours and are handled by Video.
 */
export function Backdrop({ kind }: { kind: BackdropId }) {
    const C = useTheme();
    const { width, height, px } = useLayout();
    const t = useTime();
    if (kind === 'ke-dong') return <Paper />;
    if (kind === 'cham') {
        const gap = px(56);
        const dots = [];
        for (let y = gap / 2, j = 0; y < height; y += gap, j++) for (let x = gap / 2, i = 0; x < width; x += gap, i++) dots.push(<circle key={`${i}-${j}`} cx={x} cy={y} r={px(3.5)} />);
        return (
            <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }} fill={C.pattern} fillOpacity={0.16}>
                {dots}
            </svg>
        );
    }
    if (kind === 'luoi') {
        const gap = px(64);
        const lines = [];
        for (let x = gap, i = 0; x < width; x += gap, i++) lines.push(<line key={`v${i}`} x1={x} x2={x} y1={0} y2={height} />);
        for (let y = gap, j = 0; y < height; y += gap, j++) lines.push(<line key={`h${j}`} x1={0} x2={width} y1={y} y2={y} />);
        return (
            <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }} stroke={C.pattern} strokeOpacity={0.1} strokeWidth={px(2)}>
                {lines}
            </svg>
        );
    }
    if (kind === 'vet-mau') {
        // Three big soft discs drifting slowly: 40 px at most, over the whole video
        const blobs = [
            { x: 0.15, y: 0.2, r: 420, c: C.lime },
            { x: 0.9, y: 0.5, r: 340, c: C.sky },
            { x: 0.25, y: 0.85, r: 380, c: C.pink },
        ];
        return (
            <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
                {blobs.map((b, i) => (
                    <circle
                        key={i}
                        cx={b.x * width + Math.sin(t * 0.12 + i * 2) * px(40)}
                        cy={b.y * height + Math.cos(t * 0.1 + i * 2) * px(40)}
                        r={px(b.r)}
                        fill={b.c}
                        fillOpacity={C.bg === '#141414' ? 0.14 : 0.3}
                    />
                ))}
            </svg>
        );
    }
    if (kind === 'hat') {
        const rnd = lcg(7);
        const grains = [];
        for (let i = 0; i < 700; i++) grains.push(<circle key={i} cx={rnd() * width} cy={rnd() * height} r={px(1 + rnd() * 1.6)} fillOpacity={0.08 + rnd() * 0.14} />);
        return (
            <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }} fill={C.pattern}>
                {grains}
            </svg>
        );
    }
    return <AbsoluteFill />;
}
