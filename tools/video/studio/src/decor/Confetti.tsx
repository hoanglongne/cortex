import { useTime } from '../anim';
import { useLayout } from '../layout';
import { useTheme } from '../theme';

const rnd = (i: number, k: number) => {
    let x = ((i + 1) * 374761393 + (k + 1) * 668265263) >>> 0;
    x = ((x ^ (x >>> 13)) * 1274126177) >>> 0;
    return (x % 10000) / 10000;
};

/** A burst of paper from a point: it flies out and falls under gravity for 0.9 s. The path is a formula of time, so every frame is the same everywhere. */
export function Confetti({ at, x, y, pieces = 18 }: { at: number; x: number; y: number; pieces?: number }) {
    const C = useTheme();
    const t = useTime();
    const { px } = useLayout();
    const k = t - at;
    if (k < 0 || k > 0.9) return null;
    const colors = [C.lime, C.sky, C.pink, C.peach, C.rose];
    return (
        <>
            {Array.from({ length: pieces }, (_, i) => {
                const angle = -Math.PI / 2 + (rnd(i, 1) - 0.5) * Math.PI * 1.1;
                const speed = px(500 + rnd(i, 2) * 600);
                const dx = Math.cos(angle) * speed * k;
                const dy = Math.sin(angle) * speed * k + px(1500) * k * k * 0.5;
                const s = px(14 + rnd(i, 3) * 14);
                return (
                    <div
                        key={i}
                        style={{
                            position: 'absolute',
                            left: x + dx,
                            top: y + dy,
                            width: s,
                            height: s,
                            background: colors[i % colors.length],
                            border: `${px(2)}px solid ${C.line}`,
                            borderRadius: rnd(i, 4) > 0.5 ? '50%' : px(3),
                            opacity: Math.min(1, (0.9 - k) * 4),
                            transform: `rotate(${rnd(i, 5) * 360 + k * 500 * (rnd(i, 6) - 0.5)}deg)`,
                        }}
                    />
                );
            })}
        </>
    );
}
