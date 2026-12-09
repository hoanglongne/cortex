import { useAppear, usePop } from '../anim';
import { Art, ARTWORK } from '../artwork';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { useTheme } from '../theme';
import { Stage } from '../ui/Stage';
import { Inline } from '../ui/Inline';

/** One of the built-in drawings (see artwork/index.tsx), big on the stage, with a caption under it. */
export function Artwork({ scene }: { scene: SceneOf<'artwork'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, stage } = useLayout();
    const a = useAppear(scene.start + 0.05, 11);
    const b = useAppear(scene.start + 0.5);
    const size = Math.min(stage.width * 0.78, stage.height * (scene.caption ? 0.68 : 0.9));
    if (!ARTWORK[scene.name]) return null;
    return (
        <Stage style={{ gap: px(30) }}>
            <div style={{ ...pop(a), transform: `${pop(a).transform} rotate(-2deg)` }}>
                <Art name={scene.name} size={size} C={C} />
            </div>
            {scene.caption && (
                <div style={{ color: C.fg, fontSize: px(58), fontWeight: 800, textAlign: 'center', lineHeight: 1.15, maxWidth: px(900), ...pop(b) }}>
                    <Inline text={scene.caption} from={scene.start} />
                </div>
            )}
        </Stage>
    );
}
