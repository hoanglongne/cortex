import { useAppear, usePop } from '../anim';
import { itemTimes } from '../timing';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { useTheme } from '../theme';
import { Box } from '../ui/Box';
import { Stage } from '../ui/Stage';
import { Inline } from '../ui/Inline';

/** Horizontal bars (they fit a tall frame): the label above each bar, the value at its end. The biggest bar is on the accent colour. */
export function Chart({ scene }: { scene: SceneOf<'chart'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, fw } = useLayout();
    const at = itemTimes(scene);
    const h = useAppear(scene.start + 0.1);
    const max = Math.max(...scene.bars.map(b => b.value), 0);
    const top = scene.bars.findIndex(b => b.value === max);
    const width = fw(960);
    return (
        <Stage style={{ gap: px(scene.bars.length > 4 ? 18 : 28) }}>
            {scene.title && (
                <div style={{ width, fontSize: px(54), fontWeight: 800, color: C.fg, lineHeight: 1.15, ...pop(h) }}>
                    <Inline text={scene.title} from={scene.start} />
                </div>
            )}
            {scene.bars.map((b, i) => (
                <Bar key={i} label={b.label} text={b.text} share={max > 0 ? Math.max(0, b.value) / max : 0} at={at[i]} width={width} top={i === top} compact={scene.bars.length > 4} />
            ))}
        </Stage>
    );
}

function Bar({ label, text, share, at, width, top, compact }: { label: string; text: string; share: number; at: number; width: number | string; top: boolean; compact: boolean }) {
    const pop = usePop();
    const C = useTheme();
    const p = useAppear(at, 16);
    const { px } = useLayout();
    return (
        <div style={{ width, display: 'flex', flexDirection: 'column', gap: px(8), ...pop(p) }}>
            <div style={{ fontSize: px(compact ? 38 : 44), fontWeight: 700, color: C.fg, lineHeight: 1.15 }}>
                <Inline text={label} from={at} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: px(18) }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                    {/* The bar grows with the scene's pop; a floor keeps a tiny value visible */}
                    <Box radius={20} line={5} shadow={5} fill={top ? C.lime : C.surface2} style={{ height: px(compact ? 56 : 72), width: `${Math.max(6, share * 100 * Math.min(1, Math.max(0, p)))}%` }}>
                        {null}
                    </Box>
                </div>
                <div style={{ fontSize: px(compact ? 40 : 48), fontWeight: 800, color: C.fg, minWidth: px(150), textAlign: 'right' }}>{text}</div>
            </div>
        </div>
    );
}
