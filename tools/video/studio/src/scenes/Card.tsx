import { useAppear, usePop } from '../anim';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { Box } from '../ui/Box';
import { Stage } from '../ui/Stage';

/** Big text in a card. Lines in the text become lines on screen. */
export function Card({ scene }: { scene: SceneOf<'card'> }) {
    const pop = usePop();
    const p = useAppear(scene.start);
    const { px } = useLayout();
    return (
        <Stage>
            <Box style={{ padding: px(60), width: '100%', textAlign: 'center', fontSize: px(74), lineHeight: 1.22, fontWeight: 700, whiteSpace: 'pre-line', ...pop(p) }}>{scene.text}</Box>
        </Stage>
    );
}
