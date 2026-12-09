import { useAppear, usePop } from '../anim';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { useTheme } from '../theme';
import { Box } from '../ui/Box';
import { Inline } from '../ui/Inline';
import { Stage } from '../ui/Stage';

/** A note box: a small tag (tip, careful…) and the text. `✗` on the first line makes it a warning (pink). */
export function Callout({ scene }: { scene: SceneOf<'callout'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, fw } = useLayout();
    const a = useAppear(scene.start + 0.1, 12);
    const b = useAppear(scene.start + 0.5);
    const warn = scene.mark === 'wrong';
    return (
        <Stage>
            <div style={{ width: fw(960), position: 'relative', ...pop(a), transform: `${pop(a).transform} rotate(-1.5deg)` }}>
                <Box fill={warn ? C.pink : C.lime} style={{ padding: `${px(70)}px ${px(56)}px ${px(56)}px`, fontSize: px(60), fontWeight: 800, lineHeight: 1.25, color: C.ink, textAlign: 'left' }}>
                    {scene.text && <Inline text={scene.text} from={scene.start + 0.5} />}
                </Box>
                <span
                    style={{
                        position: 'absolute',
                        top: -px(34),
                        left: px(40),
                        padding: `${px(8)}px ${px(30)}px`,
                        background: C.ink,
                        color: warn ? C.pink : C.lime,
                        borderRadius: px(999),
                        fontSize: px(44),
                        fontWeight: 900,
                        opacity: pop(b).opacity,
                    }}
                >
                    {warn ? '⚠ ' : '💡 '}
                    {scene.label}
                </span>
            </div>
        </Stage>
    );
}
