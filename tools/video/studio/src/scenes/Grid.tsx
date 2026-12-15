import { useAppear, usePop } from '../anim';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { useTheme } from '../theme';
import { itemTimes } from '../timing';
import { Box } from '../ui/Box';
import { Stage } from '../ui/Stage';

type Cell = SceneOf<'grid'>['cells'][number];

/** 2–6 cards in two columns, each with a big word and a small line under it. */
export function Grid({ scene }: { scene: SceneOf<'grid'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, fw } = useLayout();
    const h = useAppear(scene.start);
    const at = itemTimes(scene);
    const fills = [C.lime, C.sky, C.pink, C.peach];
    return (
        <Stage style={{ gap: px(30) }}>
            {scene.title && <div style={{ width: fw(1000), color: C.fg, fontSize: px(62), fontWeight: 900, lineHeight: 1.1, ...pop(h) }}>{scene.title}</div>}
            <div style={{ width: fw(1000), display: 'grid', gridTemplateColumns: '1fr 1fr', gap: px(26) }}>
                {scene.cells.map((c, i) => (
                    <Item key={i} cell={c} at={at[i]} fill={fills[i % fills.length]} tilt={i % 2 ? 1.2 : -1.2} />
                ))}
            </div>
        </Stage>
    );
}

function Item({ cell, at, fill, tilt }: { cell: Cell; at: number; fill: string; tilt: number }) {
    const pop = usePop();
    const { px } = useLayout();
    const p = useAppear(at, 12);
    const long = [...cell.text].length > 10;
    return (
        <div style={{ ...pop(p), transform: `${pop(p).transform} rotate(${tilt}deg)` }}>
            <Box fill={fill} style={{ padding: `${px(34)}px ${px(24)}px`, minHeight: px(220), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: px(10), textAlign: 'center' }}>
                <div style={{ fontSize: px(long ? 48 : 64), fontWeight: 900, lineHeight: 1.1, color: '#111' }}>{cell.text}</div>
                {cell.sub && <div style={{ fontSize: px(34), fontWeight: 700, lineHeight: 1.2, color: '#333' }}>{cell.sub}</div>}
            </Box>
        </div>
    );
}
