import { useAppear, useDep, usePop, useTime } from '../anim';
import { countUp } from '../countup';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { useTheme } from '../theme';
import { Box } from '../ui/Box';
import { Stage } from '../ui/Stage';
import { Inline } from '../ui/Inline';

/** One big figure on the accent colour, a label under it, a smaller line under that. */
export function NumberScene({ scene }: { scene: SceneOf<'number'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, stage } = useLayout();
    const dep = useDep();
    const t = useTime();
    const a = useAppear(scene.start + 0.1, 11);
    const b = useAppear(scene.start + 0.5);
    const c = useAppear(scene.start + 0.8);
    const chars = [...scene.value].length;
    const size = chars <= 3 ? 330 : chars <= 5 ? 250 : chars <= 8 ? 170 : 120;
    return (
        <Stage style={{ gap: px(36) }}>
            <Box
                fill={C.lime}
                style={{
                    padding: `${px(24)}px ${px(56)}px`,
                    maxWidth: stage.width,
                    fontSize: px(size),
                    fontWeight: 900,
                    letterSpacing: -px(6),
                    lineHeight: 1.05,
                    textAlign: 'center',
                    ...pop(a),
                    transform: `${pop(a).transform} rotate(-2deg)`,
                }}
            >
                {/* The box is sized by the final value, the digits hide behind it until counted */}
                {dep ? (
                    <span style={{ position: 'relative', display: 'inline-block' }}>
                        <span style={{ visibility: 'hidden' }}>{scene.value}</span>
                        <span style={{ position: 'absolute', inset: 0, textAlign: 'center' }}>{countUp(scene.value, t, scene.start + 0.1)}</span>
                    </span>
                ) : (
                    scene.value
                )}
            </Box>
            {scene.label && (
                <div style={{ color: C.fg, fontSize: px(62), fontWeight: 800, lineHeight: 1.15, textAlign: 'center', maxWidth: px(900), ...pop(b) }}>
                    <Inline text={scene.label} from={scene.start} />
                </div>
            )}
            {scene.sub && (
                <div style={{ fontSize: px(44), fontWeight: 500, color: C.fgMuted, textAlign: 'center', maxWidth: px(900), ...pop(c) }}>
                    <Inline text={scene.sub} from={scene.start} />
                </div>
            )}
        </Stage>
    );
}
