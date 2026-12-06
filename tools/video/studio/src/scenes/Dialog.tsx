import { useAppear, usePop } from '../anim';
import { itemTimes } from '../timing';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { edge, shadowOf, type Theme, useTheme } from '../theme';
import { Mark } from '../ui/Box';
import { Stage, Struck } from '../ui/Stage';

const facesOf = (C: Theme) => [C.sky, C.peach, C.pink];

/** Two (or more) people talking. You (me) on the right; others on the left, or alternating when nobody is you. */
export function Dialog({ scene }: { scene: SceneOf<'dialog'> }) {
    const { px } = useLayout();
    const who = [...new Set(scene.lines.map(l => l.who))];
    const at = itemTimes(scene);
    return (
        <Stage style={{ gap: px(30), alignItems: 'stretch' }}>
            {scene.lines.map((l, i) => (
                <Turn key={i} line={l} n={who.indexOf(l.who)} right={scene.lines.some(x => x.me) ? !!l.me : who.indexOf(l.who) % 2 === 1} at={at[i]} />
            ))}
        </Stage>
    );
}

function Turn({ line, n, right, at }: { line: SceneOf<'dialog'>['lines'][number]; n: number; right: boolean; at: number }) {
    const pop = usePop();
    const C = useTheme();
    const p = useAppear(at, 16);
    const { px } = useLayout();
    return (
        <div style={{ display: 'flex', flexDirection: right ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: px(18), ...pop(p) }}>
            <div
                style={{
                    width: px(96),
                    height: px(96),
                    flexShrink: 0,
                    borderRadius: px(48),
                    border: edge(C, px, 5),
                    background: facesOf(C)[n % facesOf(C).length],
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: px(44),
                    fontWeight: 800,
                }}
            >
                {line.who.trim().charAt(0).toUpperCase()}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: right ? 'flex-end' : 'flex-start', gap: px(6), maxWidth: '78%' }}>
                <div style={{ fontSize: px(30), fontWeight: 700, color: C.fgSubtle }}>{line.who}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: px(12), flexDirection: right ? 'row-reverse' : 'row' }}>
                    <div
                        style={{
                            background: line.mark === 'wrong' ? C.pink : line.mark === 'right' ? C.lime : C.surface,
                            border: edge(C, px, 5),
                            borderRadius: px(32),
                            boxShadow: shadowOf(C, px, 6),
                            padding: `${px(18)}px ${px(28)}px`,
                            fontSize: px(46),
                            lineHeight: 1.25,
                            fontWeight: 600,
                        }}
                    >
                        {line.mark === 'wrong' ? <Struck at={at + 0.9}>{line.text}</Struck> : line.text}
                    </div>
                    <Mark mark={line.mark} />
                </div>
            </div>
        </div>
    );
}
