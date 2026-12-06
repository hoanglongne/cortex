import { useAppear, useDep, usePop, useTime } from '../anim';
import { parseInline } from '../inline';
import { Words } from '../ui/Words';
import { useLayout } from '../layout';
import { Stage } from '../ui/Stage';
import type { SceneOf } from '../spec';
import { edge, useTheme } from '../theme';
import { Inline } from '../ui/Inline';

/** Opening title; the subtitle follows a beat later. */
export function Title({ scene }: { scene: SceneOf<'title'> }) {
    const pop = usePop();
    const C = useTheme();
    const dep = useDep();
    const t = useTime();
    // The opening title of the video comes in big and settles, with an underline that draws itself
    const hook = dep && scene.start < 0.05;
    const hasMarks = parseInline(scene.title).some(p => p.mark);
    const a = useAppear(scene.start);
    const b = useAppear(scene.start + 0.35);
    const { px } = useLayout();
    return (
        <Stage style={{ gap: px(36), textAlign: 'center' }}>
            <div
                style={{
                    color: C.fg,
                    fontSize: px(104),
                    lineHeight: 1.08,
                    fontWeight: 800,
                    letterSpacing: -px(2),
                    ...pop(a),
                    ...(hook ? { transform: `${pop(a).transform} scale(${1 + 0.25 * (1 - Math.min(1, a))})` } : {}),
                }}
            >
                {dep && !hasMarks ? <Words text={scene.title} from={scene.start + 0.1} step={0.15} maxSpan={1.2} /> : <Inline text={scene.title} from={scene.start} />}
            </div>
            {hook && (
                <div
                    style={{
                        width: `${Math.min(1, Math.max(0, (t - scene.start - 0.3) / 0.5)) * 60}%`,
                        height: px(12),
                        background: C.lime,
                        border: edge(C, px, 3),
                        borderRadius: px(8),
                        marginTop: -px(20),
                    }}
                />
            )}
            {scene.subtitle && (
                <div
                    style={{
                        fontSize: px(50),
                        fontWeight: 500,
                        color: C.muted,
                        background: C.sky,
                        border: edge(C, px, 5),
                        borderRadius: px(24),
                        padding: `${px(12)}px ${px(28)}px`,
                        ...pop(b),
                    }}
                >
                    <Inline text={scene.subtitle} from={scene.start} />
                </div>
            )}
        </Stage>
    );
}
