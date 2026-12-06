import { useAppear, usePop } from '../anim';
import { itemTimes } from '../timing';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { edge, useTheme } from '../theme';
import { Box, Mark } from '../ui/Box';
import { Stage, Struck } from '../ui/Stage';

/** An email being written: header, then the lines one by one. */
export function Email({ scene }: { scene: SceneOf<'email'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, stage } = useLayout();
    const p = useAppear(scene.start);
    const at = itemTimes(scene);
    const head = (k: string, v?: string) =>
        v && (
            <div style={{ display: 'flex', gap: px(16), fontSize: px(34), padding: `${px(14)}px ${px(32)}px`, borderBottom: edge(C, px, 3) }}>
                <span style={{ color: C.subtle, fontWeight: 500 }}>{k}</span>
                <span style={{ fontWeight: 700 }}>{v}</span>
            </div>
        );
    return (
        <Stage>
            <Box style={{ width: Math.min(stage.width, px(900)), overflow: 'hidden', ...pop(p) }}>
                <div style={{ background: C.sky, borderBottom: edge(C, px, 5), padding: `${px(14)}px ${px(32)}px`, fontSize: px(32), fontWeight: 800 }}>✉ Thư mới</div>
                {head('Tới', scene.to)}
                {head('Tiêu đề', scene.subject)}
                <div style={{ padding: px(32), display: 'flex', flexDirection: 'column', gap: px(18) }}>
                    {scene.lines.map((l, i) => (
                        <Line key={i} text={l.text} mark={l.mark} at={at[i]} />
                    ))}
                </div>
            </Box>
        </Stage>
    );
}

function Line({ text, mark, at }: { text: string; mark?: 'wrong' | 'right'; at: number }) {
    const pop = usePop();
    const C = useTheme();
    const p = useAppear(at, 16);
    const { px } = useLayout();
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: px(16), fontSize: px(44), lineHeight: 1.3, fontWeight: 600, ...pop(p) }}>
            <Mark mark={mark} />
            <span style={{ background: mark === 'right' ? C.lime : 'transparent', borderRadius: px(10), padding: mark === 'right' ? `0 ${px(8)}px` : 0 }}>
                {mark === 'wrong' ? <Struck at={at + 0.9}>{text}</Struck> : text}
            </span>
        </div>
    );
}
