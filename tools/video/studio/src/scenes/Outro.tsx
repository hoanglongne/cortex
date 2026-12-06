import { useAppear, usePop } from '../anim';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { useTheme } from '../theme';
import { Box } from '../ui/Box';
import { Stage } from '../ui/Stage';

/** Closing line: no call to download, per the agreed voice. */
export function Outro({ scene }: { scene: SceneOf<'outro'> }) {
    const pop = usePop();
    const C = useTheme();
    const p = useAppear(scene.start);
    const { px } = useLayout();
    return (
        <Stage>
            <Box fill={C.lime} style={{ padding: px(56), textAlign: 'center', ...pop(p) }}>
                <div style={{ fontSize: px(80), fontWeight: 800, lineHeight: 1.15 }}>{scene.text}</div>
                {scene.sub && <div style={{ marginTop: px(20), fontSize: px(44), fontWeight: 500 }}>{scene.sub}</div>}
            </Box>
        </Stage>
    );
}
