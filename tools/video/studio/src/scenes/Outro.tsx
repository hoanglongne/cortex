import { useAppear, useDep, usePop, useTime } from '../anim';
import { edge } from '../theme';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { useTheme } from '../theme';
import { Box } from '../ui/Box';
import { Stage } from '../ui/Stage';
import { Inline } from '../ui/Inline';

/** Closing line: no call to download, per the agreed voice. */
export function Outro({ scene }: { scene: SceneOf<'outro'> }) {
    const pop = usePop();
    const C = useTheme();
    const p = useAppear(scene.start);
    const dep = useDep();
    const t = useTime();
    const b = useAppear(scene.start + 0.7);
    const { px } = useLayout();
    return (
        <Stage style={dep ? { gap: px(36) } : undefined}>
            <Box fill={C.lime} style={{ padding: px(56), textAlign: 'center', ...pop(p) }}>
                <div style={{ fontSize: px(80), fontWeight: 800, lineHeight: 1.15 }}>
                    <Inline text={scene.text} from={scene.start} />
                </div>
                {scene.sub && (
                    <div style={{ marginTop: px(20), fontSize: px(44), fontWeight: 500 }}>
                        <Inline text={scene.sub} from={scene.start} />
                    </div>
                )}
            </Box>
            {dep && (
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: px(14),
                        background: C.surface,
                        color: C.ink,
                        border: edge(C, px, 5),
                        borderRadius: px(40),
                        padding: `${px(10)}px ${px(34)}px`,
                        fontSize: px(44),
                        fontWeight: 700,
                        ...pop(b),
                        transform: `${pop(b).transform} scale(${1 + 0.04 * Math.sin(t * 5)})`,
                    }}
                >
                    🔖 Lưu lại
                </div>
            )}
        </Stage>
    );
}
