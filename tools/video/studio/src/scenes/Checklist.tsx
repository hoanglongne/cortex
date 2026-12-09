import { useAppear, usePop, useTime } from '../anim';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { useTheme } from '../theme';
import { itemTimes } from '../timing';
import { Inline } from '../ui/Inline';
import { Stage } from '../ui/Stage';

type Item = SceneOf<'checklist'>['items'][number];

/** A list of things done: each row's box gets ticked as the row arrives (a `✗` row is crossed instead). */
export function Checklist({ scene }: { scene: SceneOf<'checklist'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, fw } = useLayout();
    const h = useAppear(scene.start);
    const at = itemTimes(scene);
    return (
        <Stage style={{ alignItems: 'flex-start', gap: px(26) }}>
            {scene.title && <div style={{ width: fw(1000), color: C.fg, fontSize: px(68), fontWeight: 900, lineHeight: 1.1, ...pop(h) }}>{scene.title}</div>}
            {scene.items.map((it, i) => (
                <Row key={i} item={it} at={at[i]} width={fw(1000)} />
            ))}
        </Stage>
    );
}

function Row({ item, at, width }: { item: Item; at: number; width: number | string }) {
    const pop = usePop();
    const C = useTheme();
    const p = useAppear(at, 16);
    const tick = useAppear(at + 0.35, 12);
    const t = useTime();
    const { px } = useLayout();
    const wrong = item.mark === 'wrong';
    const done = t >= at + 0.35;
    const size = px(60);
    return (
        <div style={{ width, display: 'flex', alignItems: 'center', gap: px(28), ...pop(p) }}>
            <span
                style={{
                    width: size,
                    height: size,
                    flexShrink: 0,
                    borderRadius: px(16),
                    border: `${px(6)}px solid ${C.ink}`,
                    background: done ? (wrong ? C.pink : C.lime) : C.surface,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: px(46),
                    fontWeight: 900,
                    lineHeight: 1,
                    color: C.ink,
                    transform: `scale(${done ? 0.85 + 0.15 * Math.min(1.2, tick) : 1})`,
                }}
            >
                {done ? (wrong ? '✗' : '✓') : ''}
            </span>
            <span style={{ fontSize: px(52), lineHeight: 1.2, fontWeight: 700, color: wrong && done ? C.fgMuted : C.fg, textDecorationLine: wrong && done ? 'line-through' : 'none', textDecorationColor: C.danger, textDecorationThickness: px(6) }}>
                <Inline text={item.text} from={at} />
            </span>
        </div>
    );
}
