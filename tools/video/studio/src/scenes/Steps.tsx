import { interpolate } from 'remotion';
import { useAppear, useDep, useTime, usePop } from '../anim';
import { itemTimes } from '../timing';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { edge, shadowOf, type Theme, useTheme } from '../theme';
import { Stage } from '../ui/Stage';
import { Inline } from '../ui/Inline';

const dotsOf = (C: Theme) => [C.lime, C.sky, C.pink, C.peach];

/** Numbered steps joined by a line that grows as each step arrives. */
export function Steps({ scene }: { scene: SceneOf<'steps'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, stage } = useLayout();
    const t = useTime();
    const h = useAppear(scene.start);
    const at = itemTimes(scene);
    const last = at[at.length - 1];
    const grow = interpolate(t, [at[0], last + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const big = scene.steps.length <= 4;
    const dot = px(big ? 76 : 64);
    return (
        <Stage style={{ alignItems: 'stretch', gap: px(34) }}>
            {scene.title && <div style={{ color: C.fg, fontSize: px(70), fontWeight: 800, lineHeight: 1.1, letterSpacing: -px(1), ...pop(h) }}>{scene.title}</div>}
            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: px(big ? 34 : 24), width: Math.min(stage.width, px(1400)) }}>
                {scene.steps.length > 1 && (
                    <div style={{ position: 'absolute', left: dot / 2 - px(3), top: dot / 2, width: px(6), height: `calc((100% - ${dot}px) * ${grow})`, background: C.fg, borderRadius: px(3) }} />
                )}
                {scene.steps.map((s, i) => (
                    <Step key={i} n={i} text={s} at={at[i]} dot={dot} big={big} nextAt={at[i + 1]} />
                ))}
            </div>
        </Stage>
    );
}

function Step({ n, text, at, dot, big, nextAt }: { n: number; text: string; at: number; dot: number; big: boolean; nextAt?: number }) {
    const dep = useDep();
    const t = useTime();
    const past = dep && nextAt !== undefined && t >= nextAt;
    const now = dep && !past;
    const pop = usePop();
    const C = useTheme();
    const p = useAppear(at, 16);
    const { px } = useLayout();
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: px(28), position: 'relative', ...pop(p), ...(now ? { transform: `${pop(p).transform} scale(1.03)` } : {}) }}>
            <span
                style={{
                    width: dot,
                    height: dot,
                    flexShrink: 0,
                    borderRadius: dot / 2,
                    border: edge(C, px, 5),
                    background: dotsOf(C)[n % dotsOf(C).length],
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: px(big ? 40 : 34),
                    fontWeight: 800,
                    boxShadow: shadowOf(C, px, 4),
                }}
            >
                {past ? '✓' : n + 1}
            </span>
            <span style={{ color: C.fg, fontSize: px(big ? 52 : 44), lineHeight: 1.2, fontWeight: 600 }}>
                <Inline text={text} from={at} />
            </span>
        </div>
    );
}
