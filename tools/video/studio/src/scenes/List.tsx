import { useAppear, useDep, usePop, useTime, useVariant } from '../anim';
import { itemTimes } from '../timing';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { edge, type Theme, useTheme } from '../theme';
import { Box } from '../ui/Box';
import { Stage } from '../ui/Stage';
import { Inline } from '../ui/Inline';

const dotsOf = (C: Theme) => [C.lime, C.sky, C.pink, C.peach];

/** A heading and points that appear one at a time. Also the slide layout for explainers. */
export function List({ scene }: { scene: SceneOf<'list'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, stage } = useLayout();
    const h = useAppear(scene.start);
    const at = itemTimes(scene);
    const big = scene.items.length <= 3;
    return (
        <Stage style={{ alignItems: 'stretch', gap: px(30) }}>
            {scene.title && <div style={{ color: C.fg, fontSize: px(70), fontWeight: 800, lineHeight: 1.1, letterSpacing: -px(1), ...pop(h) }}>{scene.title}</div>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: px(big ? 26 : 18), width: Math.min(stage.width, px(1400)) }}>
                {scene.items.map((t, i) => (
                    <Item key={i} n={i} text={t} at={at[i]} big={big} nextAt={at[i + 1]} />
                ))}
            </div>
        </Stage>
    );
}

function Item({ n, text, at, big, nextAt }: { n: number; text: string; at: number; big: boolean; nextAt?: number }) {
    const dep = useDep();
    const t = useTime();
    const variant = useVariant();
    const pop = usePop();
    const C = useTheme();
    const p = useAppear(at, 16);
    const { px } = useLayout();
    return (
        <Box
            radius={variant === 1 ? 60 : 28}
            line={5}
            shadow={6}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: px(22),
                padding: `${px(big ? 24 : 16)}px ${px(variant === 1 ? 40 : 28)}px`,
                ...pop(p),
                ...(variant === 2 ? { transform: `${pop(p).transform} translateX(${n % 2 ? px(28) : -px(28)}px) rotate(${n % 2 ? 1.2 : -1.2}deg)` } : {}),
                ...(dep && nextAt !== undefined && t >= nextAt ? { opacity: 0.6 } : {}),
            }}
        >
            {variant !== 1 && (
                <span
                    style={{
                        width: px(64),
                        height: px(64),
                        flexShrink: 0,
                        borderRadius: px(32),
                        border: edge(C, px, 4),
                        background: dotsOf(C)[n % dotsOf(C).length],
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: px(34),
                        fontWeight: 800,
                    }}
                >
                    {n + 1}
                </span>
            )}
            <span style={{ fontSize: px(big ? 52 : 44), lineHeight: 1.22, fontWeight: 600 }}>
                <Inline text={text} from={at} />
            </span>
        </Box>
    );
}
