import { pop, useAppear } from '../anim';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { C } from '../theme';

/** Opening title; the subtitle follows a beat later. */
export function Title({ scene }: { scene: SceneOf<'title'> }) {
    const a = useAppear(scene.start);
    const b = useAppear(scene.start + 0.35);
    const { px, stage } = useLayout();
    return (
        <div style={{ position: 'absolute', top: stage.top, left: stage.left, width: stage.width, height: stage.height, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: px(36), textAlign: 'center' }}>
            <div style={{ fontSize: px(104), lineHeight: 1.08, fontWeight: 800, letterSpacing: -px(2), ...pop(a) }}>{scene.title}</div>
            {scene.subtitle && (
                <div style={{ fontSize: px(50), fontWeight: 500, color: C.muted, background: C.sky, border: `${px(5)}px solid ${C.line}`, borderRadius: px(24), padding: `${px(12)}px ${px(28)}px`, ...pop(b) }}>{scene.subtitle}</div>
            )}
        </div>
    );
}
