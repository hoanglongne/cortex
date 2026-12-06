import { useAppear, useDep, usePop } from '../anim';
import { parseInline } from '../inline';
import { Words } from '../ui/Words';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { edge, useTheme } from '../theme';
import { Box } from '../ui/Box';
import { Stage } from '../ui/Stage';
import { Inline } from '../ui/Inline';

/** A line worth remembering, in a quote block, with who said it. */
export function Quote({ scene }: { scene: SceneOf<'quote'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, stage } = useLayout();
    const dep = useDep();
    const a = useAppear(scene.start + 0.1);
    const b = useAppear(scene.start + 0.7);
    const size = scene.text.length > 90 ? 50 : scene.text.length > 50 ? 58 : 68;
    return (
        <Stage style={{ gap: px(30) }}>
            <Box fill={C.surface} style={{ position: 'relative', padding: `${px(70)}px ${px(48)}px ${px(44)}px`, width: Math.min(stage.width, px(960)), ...pop(a) }}>
                <span
                    style={{
                        position: 'absolute',
                        top: -px(34),
                        left: px(30),
                        width: px(92),
                        height: px(92),
                        borderRadius: px(46),
                        border: edge(C, px, 5),
                        background: C.lime,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: px(96),
                        fontWeight: 900,
                        lineHeight: 1,
                        paddingTop: px(22),
                    }}
                >
                    “
                </span>
                <div style={{ fontSize: px(size), lineHeight: 1.25, fontWeight: 700, textAlign: 'center' }}>
                    {dep && !parseInline(scene.text).some(p => p.mark) ? <Words text={scene.text} from={scene.start + 0.4} /> : <Inline text={scene.text} from={scene.start} />}
                </div>
            </Box>
            {scene.by && <div style={{ fontSize: px(42), fontWeight: 600, color: C.fgMuted, ...pop(b) }}>— {scene.by}</div>}
        </Stage>
    );
}
