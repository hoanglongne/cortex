import { useAppear, useDep, usePop } from '../anim';
import { itemTimes } from '../timing';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { useTheme } from '../theme';
import { Box } from '../ui/Box';
import { Stage } from '../ui/Stage';

/** Two columns with a heading each; the rows appear one at a time, the right side on the accent colour. */
export function Compare({ scene }: { scene: SceneOf<'compare'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, stage, kind } = useLayout();
    const at = itemTimes(scene);
    const h = useAppear(scene.start);
    const width = Math.min(stage.width, px(kind === 'landscape' ? 1500 : 960));
    const dep = useDep();
    const text = scene.rows.length > 3 ? 38 : 44;
    return (
        <Stage style={{ gap: px(22) }}>
            <div style={{ display: 'flex', gap: px(dep ? 56 : 22), width, ...pop(h) }}>
                {scene.headers.map((t, i) => (
                    <Box
                        key={i}
                        fill={i === 0 ? C.pink : C.lime}
                        radius={26}
                        line={5}
                        shadow={5}
                        style={{ flex: 1, padding: `${px(14)}px ${px(18)}px`, textAlign: 'center', fontSize: px(40), fontWeight: 800 }}
                    >
                        {t}
                    </Box>
                ))}
            </div>
            {scene.rows.map((r, i) => (
                <Row key={i} left={r.left} right={r.right} at={at[i]} width={width} size={text} />
            ))}
        </Stage>
    );
}

function Row({ left, right, at, width, size }: { left: string; right: string; at: number; width: number; size: number }) {
    const pop = usePop();
    const C = useTheme();
    const p = useAppear(at, 16);
    const { px } = useLayout();
    const dep = useDep();
    const cell = {
        flex: 1,
        padding: `${px(18)}px ${px(20)}px`,
        fontSize: px(size),
        lineHeight: 1.2,
        fontWeight: 600,
        textAlign: 'center' as const,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    };
    return (
        <div style={{ position: 'relative', display: 'flex', gap: px(dep ? 56 : 22), width, ...pop(p) }}>
            <Box radius={24} line={5} shadow={5} style={{ ...cell, color: C.muted }}>
                {left}
            </Box>
            {dep && <span style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', fontSize: px(44), fontWeight: 800, color: C.fg }}>→</span>}
            <Box radius={24} line={dep ? 8 : 5} shadow={5} fill={C.surface2} style={cell}>
                {right}
            </Box>
        </div>
    );
}
