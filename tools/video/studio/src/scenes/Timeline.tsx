import { useAppear, usePop } from '../anim';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { useTheme } from '../theme';
import { itemTimes } from '../timing';
import { Inline } from '../ui/Inline';
import { Stage } from '../ui/Stage';

type Step = SceneOf<'timeline'>['steps'][number];

/** Milestones down a vertical line: a dot, the "when" in bold, the text next to it. */
export function Timeline({ scene }: { scene: SceneOf<'timeline'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, fw } = useLayout();
    const h = useAppear(scene.start);
    const at = itemTimes(scene);
    return (
        <Stage style={{ alignItems: 'flex-start', gap: 0 }}>
            {scene.title && <div style={{ width: fw(1000), color: C.fg, fontSize: px(66), fontWeight: 900, lineHeight: 1.1, marginBottom: px(30), ...pop(h) }}>{scene.title}</div>}
            {scene.steps.map((s, i) => (
                <Row key={i} step={s} at={at[i]} last={i === scene.steps.length - 1} width={fw(1000)} />
            ))}
        </Stage>
    );
}

function Row({ step, at, last, width }: { step: Step; at: number; last: boolean; width: number | string }) {
    const pop = usePop();
    const C = useTheme();
    const { px } = useLayout();
    const p = useAppear(at, 16);
    const dot = px(46);
    return (
        <div style={{ width, display: 'flex', gap: px(30), ...pop(p) }}>
            <div style={{ width: dot, display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                <span style={{ width: dot, height: dot, borderRadius: '50%', background: C.lime, border: `${px(6)}px solid ${C.ink}`, flexShrink: 0 }} />
                {!last && <span style={{ flex: 1, width: px(6), background: C.ink, minHeight: px(40) }} />}
            </div>
            <div style={{ paddingBottom: last ? 0 : px(30), marginTop: -px(4) }}>
                <div style={{ fontSize: px(58), fontWeight: 900, color: C.fg, lineHeight: 1.1 }}>{step.when}</div>
                {step.text && (
                    <div style={{ fontSize: px(50), fontWeight: 600, color: C.fgMuted, lineHeight: 1.25, marginTop: px(6) }}>
                        <Inline text={step.text} from={at} />
                    </div>
                )}
            </div>
        </div>
    );
}
