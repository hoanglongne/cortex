import { pop, useAppear } from '../anim';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { C } from '../theme';
import { Box } from '../ui/Box';

/** Closing line: no call to download, per the agreed voice. */
export function Outro({ scene }: { scene: SceneOf<'outro'> }) {
    const p = useAppear(scene.start);
    const { px, stage } = useLayout();
    return (
        <div style={{ position: 'absolute', top: stage.top, left: stage.left, width: stage.width, height: stage.height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Box fill={C.lime} style={{ padding: px(56), textAlign: 'center', ...pop(p) }}>
                <div style={{ fontSize: px(80), fontWeight: 800, lineHeight: 1.15 }}>{scene.text}</div>
                {scene.sub && <div style={{ marginTop: px(20), fontSize: px(44), fontWeight: 500 }}>{scene.sub}</div>}
            </Box>
        </div>
    );
}
