import { useAppear, useDep, usePop } from '../anim';
import { useTheme } from '../theme';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { Box } from '../ui/Box';
import { Stage } from '../ui/Stage';
import { Inline } from '../ui/Inline';

/** Big text in a card. Lines in the text become lines on screen. */
export function Card({ scene }: { scene: SceneOf<'card'> }) {
    const pop = usePop();
    const p = useAppear(scene.start);
    const { px } = useLayout();
    const dep = useDep();
    const C = useTheme();
    if (dep) {
        // The shorter the text, the bigger it is; the first line is heavy, the rest lighter
        const [first, ...rest] = scene.text.split('\n');
        const n = scene.text.length;
        const size = n <= 20 ? 110 : n <= 40 ? 92 : n <= 80 ? 74 : 64;
        return (
            <Stage>
                <Box style={{ padding: px(60), width: '100%', textAlign: 'center', fontSize: px(size), lineHeight: 1.2, fontWeight: 500, ...pop(p), transform: `${pop(p).transform} rotate(-1deg)` }}>
                    <div style={{ fontWeight: 800 }}>
                        <Inline text={first} from={scene.start} />
                    </div>
                    {rest.length > 0 && (
                        <div style={{ whiteSpace: 'pre-line', color: C.muted }}>
                            <Inline text={rest.join('\n')} from={scene.start} />
                        </div>
                    )}
                </Box>
            </Stage>
        );
    }
    return (
        <Stage>
            <Box style={{ padding: px(60), width: '100%', textAlign: 'center', fontSize: px(74), lineHeight: 1.22, fontWeight: 700, whiteSpace: 'pre-line', ...pop(p) }}>
                <Inline text={scene.text} from={scene.start} />
            </Box>
        </Stage>
    );
}
