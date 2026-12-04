import { pop, useAppear } from '../anim';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { Box } from '../ui/Box';

/** Big text in a card. Lines in the text become lines on screen. */
export function Card({ scene }: { scene: SceneOf<'card'> }) {
    const p = useAppear(scene.start);
    const { px, stage } = useLayout();
    return (
        <div style={{ position: 'absolute', top: stage.top, left: stage.left, width: stage.width, height: stage.height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Box style={{ padding: px(60), width: '100%', textAlign: 'center', fontSize: px(74), lineHeight: 1.22, fontWeight: 700, whiteSpace: 'pre-line', ...pop(p) }}>{scene.text}</Box>
        </div>
    );
}
