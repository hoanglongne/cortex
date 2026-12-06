import { useAppear, useDep, useMotion, useTime, usePop } from '../anim';
import { Confetti } from '../decor/Confetti';
import { itemTimes, revealAt } from '../timing';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { edge, useTheme } from '../theme';
import { Box } from '../ui/Box';
import { Stage } from '../ui/Stage';
import { Inline } from '../ui/Inline';

/** A question, the options one by one; when one is marked ✓ the others dim and it lights up. */
export function Quiz({ scene }: { scene: SceneOf<'quiz'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, stage } = useLayout();
    const t = useTime();
    const h = useAppear(scene.start);
    const at = itemTimes(scene);
    const motion = useMotion();
    const reveal = scene.options.some(o => o.mark === 'right') && t >= revealAt(scene);
    return (
        <>
            <Stage style={{ gap: px(30) }}>
                <Box
                    fill={C.sky}
                    style={{ padding: `${px(30)}px ${px(36)}px`, width: Math.min(stage.width, px(960)), textAlign: 'center', fontSize: px(58), lineHeight: 1.2, fontWeight: 800, ...pop(h) }}
                >
                    <Inline text={scene.question} from={scene.start} />
                </Box>
                {scene.options.map((o, i) => (
                    <Option key={i} n={i} text={o.text} right={o.mark === 'right'} reveal={reveal} at={at[i]} width={Math.min(stage.width, px(960))} />
                ))}
            </Stage>
            {(motion === 'vui' || motion === 'manh') && scene.options.some(o => o.mark === 'right') && (
                <Confetti at={revealAt(scene)} x={stage.left + stage.width / 2} y={stage.top + stage.height * 0.5} />
            )}
        </>
    );
}

function Option({ n, text, right, reveal, at, width }: { n: number; text: string; right: boolean; reveal: boolean; at: number; width: number }) {
    const pop = usePop();
    const C = useTheme();
    const p = useAppear(at, 16);
    const { px } = useLayout();
    const on = reveal && right;
    const dep = useDep();
    return (
        <Box
            fill={on ? C.lime : C.surface}
            radius={28}
            line={5}
            shadow={6}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: px(22),
                padding: `${px(20)}px ${px(28)}px`,
                width,
                ...pop(p),
                opacity: reveal && !right ? 0.35 : pop(p).opacity,
                transform: `${pop(p).transform} scale(${on ? 1.04 : 1})${dep && reveal && !right ? ` rotate(${n % 2 ? 1.5 : -1.5}deg)` : ''}`,
            }}
        >
            <span
                style={{
                    width: px(60),
                    height: px(60),
                    flexShrink: 0,
                    borderRadius: px(30),
                    border: edge(C, px, 4),
                    background: on ? C.surface : C.surface2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: px(32),
                    fontWeight: 800,
                }}
            >
                {on ? '✓' : String.fromCharCode(65 + n)}
            </span>
            <span style={{ fontSize: px(46), lineHeight: 1.2, fontWeight: 600 }}>
                <Inline text={text} from={at} />
            </span>
        </Box>
    );
}
