import { useAppear, useDep, usePop } from '../anim';
import { Words } from '../ui/Words';
import { useLayout } from '../layout';
import { Stage } from '../ui/Stage';
import type { SceneOf } from '../spec';
import { edge, useTheme } from '../theme';

/** Opening title; the subtitle follows a beat later. */
export function Title({ scene }: { scene: SceneOf<'title'> }) {
    const pop = usePop();
    const C = useTheme();
    const dep = useDep();
    const a = useAppear(scene.start);
    const b = useAppear(scene.start + 0.35);
    const { px } = useLayout();
    return (
        <Stage style={{ gap: px(36), textAlign: 'center' }}>
            <div style={{ color: C.fg, fontSize: px(104), lineHeight: 1.08, fontWeight: 800, letterSpacing: -px(2), ...pop(a) }}>
                {dep ? <Words text={scene.title} from={scene.start + 0.1} step={0.15} maxSpan={1.2} /> : scene.title}
            </div>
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
                    {scene.subtitle}
                </div>
            )}
        </Stage>
    );
}
