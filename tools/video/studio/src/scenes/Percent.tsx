import { useAppear, usePop } from '../anim';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { useTheme } from '../theme';
import { Stage } from '../ui/Stage';

/** A ring filled to a share (0–100), the figure inside, a label and a smaller line below. */
export function Percent({ scene }: { scene: SceneOf<'percent'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, stage } = useLayout();
    const a = useAppear(scene.start + 0.05, 12);
    const fill = useAppear(scene.start + 0.3, 30);
    const b = useAppear(scene.start + 0.9);
    const c = useAppear(scene.start + 1.2);
    const size = Math.min(px(620), stage.width);
    const r = 150;
    const len = 2 * Math.PI * r;
    const share = Math.max(0, Math.min(100, scene.value)) / 100;
    const shown = Math.min(1, fill);
    const chars = [...scene.text].length;
    return (
        <Stage style={{ gap: px(36) }}>
            <div style={{ position: 'relative', width: size, height: size, ...pop(a) }}>
                <svg viewBox="0 0 400 400" width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
                    <circle cx="200" cy="200" r={r} fill="none" stroke={C.surface2} strokeWidth="56" />
                    <circle cx="200" cy="200" r={r} fill="none" stroke={C.ink} strokeWidth="68" strokeDasharray={`${len * share * shown} ${len}`} />
                    <circle cx="200" cy="200" r={r} fill="none" stroke={C.lime} strokeWidth="48" strokeDasharray={`${len * share * shown} ${len}`} />
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: px(chars <= 3 ? 150 : chars <= 5 ? 110 : 76), fontWeight: 900, color: C.fg, letterSpacing: -px(4) }}>{scene.text}</div>
            </div>
            {scene.label && <div style={{ fontSize: px(62), fontWeight: 900, color: C.fg, textAlign: 'center', lineHeight: 1.15, maxWidth: stage.width, ...pop(b) }}>{scene.label}</div>}
            {scene.sub && <div style={{ fontSize: px(42), fontWeight: 600, color: C.fgMuted, textAlign: 'center', lineHeight: 1.25, maxWidth: stage.width, ...pop(c) }}>{scene.sub}</div>}
        </Stage>
    );
}
