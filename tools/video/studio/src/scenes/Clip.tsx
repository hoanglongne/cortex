import { Video } from '@remotion/media';
import { asset } from '../asset';
import { useAppear, usePop } from '../anim';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { useTheme } from '../theme';
import { Box } from '../ui/Box';
import { Stage } from '../ui/Stage';

/**
 * A clip you filmed, in a frame on the stage: it plays from its start while the scene lasts (looping if the scene is
 * longer). Its own sound is off: the voice track carries the sound. `fit: cover` fills the frame, `contain` shows all of it.
 */
export function Clip({ scene }: { scene: SceneOf<'clip'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, stage } = useLayout();
    const p = useAppear(scene.start);
    const cap = useAppear(scene.start + 0.4);
    const h = stage.height * (scene.caption ? 0.84 : 1);
    return (
        <Stage style={{ gap: px(26) }}>
            <Box style={{ width: stage.width, height: h, overflow: 'hidden', boxSizing: 'border-box', padding: 0, ...pop(p) }}>
                <Video src={asset(scene.src)} muted loop objectFit={scene.fit} trimBefore={Math.round((scene.trim ?? 0) * 1000) / 1000 || undefined} style={{ width: '100%', height: '100%' }} />
            </Box>
            {scene.caption && <div style={{ color: C.fg, fontSize: px(54), fontWeight: 700, textAlign: 'center', lineHeight: 1.2, ...pop(cap) }}>{scene.caption}</div>}
        </Stage>
    );
}
