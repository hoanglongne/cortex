import { useAppear, useTime } from '../anim';
import { useLayout } from '../layout';
import { useTheme } from '../theme';
import { SHAPE_NAMES, SHAPES } from './shapes';

/** Deterministic pick from a number, so one video always looks the same */
const hash = (n: number) => {
    let x = (n + 1) * 2654435761;
    x = (x ^ (x >>> 15)) >>> 0;
    return x;
};

/** A few small marks around the scene area (never over the text): stars, scribbles, arrows, rings. `n` of them (2 for "it", 5 for "nhieu"). */
export function Decor({ index, start, n }: { index: number; start: number; n: number }) {
    const C = useTheme();
    const { px, stage } = useLayout();
    const t = useTime();
    const size = px(76);
    const right = stage.left + stage.width;
    const bottom = stage.top + stage.height;
    // Slots in the strips around the stage: above it, and at its sides
    const slots = [
        { x: stage.left - px(10), y: stage.top - px(110) },
        { x: right - size + px(10), y: stage.top - px(110) },
        { x: stage.left - size * 0.7, y: stage.top + stage.height * 0.35 },
        { x: right - size * 0.3, y: stage.top + stage.height * 0.6 },
        { x: stage.left - size * 0.3, y: bottom - px(10) },
        { x: right - size * 0.7, y: bottom - px(10) },
    ];
    const first = hash(index) % slots.length;
    return (
        <>
            {Array.from({ length: Math.min(n, slots.length) }, (_, k) => {
                const slot = slots[(first + k) % slots.length];
                const name = SHAPE_NAMES[hash(index * 7 + k) % SHAPE_NAMES.length];
                return (
                    <Mark
                        key={k}
                        name={name}
                        x={slot.x}
                        y={slot.y}
                        size={size}
                        at={start + 0.1 * (k + 1)}
                        spin={((hash(index + k * 13) % 17) - 8) * 1}
                        t={t}
                        stroke={C.fg}
                        fill={C.lime}
                        w={(px(6) / size) * 100}
                    />
                );
            })}
        </>
    );
}

function Mark({ name, x, y, size, at, spin, t, stroke, fill, w }: { name: string; x: number; y: number; size: number; at: number; spin: number; t: number; stroke: string; fill: string; w: number }) {
    const p = useAppear(at, 12);
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 100 100"
            style={{ position: 'absolute', left: x, top: y, opacity: Math.min(1, p * 1.5), transform: `scale(${p}) rotate(${spin * Math.sin(t * 0.6 + x)}deg)` }}
        >
            {SHAPES[name]({ stroke, fill, w })}
        </svg>
    );
}
