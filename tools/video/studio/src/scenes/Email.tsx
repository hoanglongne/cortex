import { useAppear, useDep, usePop, useTime } from '../anim';
import { itemTimes } from '../timing';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { edge, useTheme } from '../theme';
import { Box, Mark } from '../ui/Box';
import { Stage, Struck } from '../ui/Stage';
import { plainText } from '../inline';
import { Inline } from '../ui/Inline';

/** An email being written: header, then the lines one by one. */
export function Email({ scene }: { scene: SceneOf<'email'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, stage } = useLayout();
    const p = useAppear(scene.start);
    const at = itemTimes(scene);
    const dep = useDep();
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
                <div
                    style={{
                        background: C.sky,
                        borderBottom: edge(C, px, 5),
                        padding: `${px(14)}px ${px(32)}px`,
                        fontSize: px(32),
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        gap: px(10),
                    }}
                >
                    {dep && ['#FF6B6B', '#FFD25C', '#5FD38D'].map(c => <span key={c} style={{ width: px(18), height: px(18), borderRadius: '50%', background: c, border: edge(C, px, 2) }} />)}
                    <span style={{ marginLeft: dep ? px(8) : 0 }}>✉ Thư mới</span>
                </div>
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
    const dep = useDep();
    const t = useTime();
    // Typed out: the rest of the line is there but clear, so the lines do not jump as it grows
    const plain = plainText(text);
    const typed = dep && mark !== 'wrong' ? Math.max(0, Math.floor((t - at) * 30)) : plain.length;
    const done = typed >= plain.length;
    const body = done ? (
        <Inline text={text} from={at} />
    ) : (
        <>
            {plain.slice(0, typed)}
            <span style={{ color: 'transparent' }}>{plain.slice(typed)}</span>
        </>
    );
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: px(16), fontSize: px(44), lineHeight: 1.3, fontWeight: 600, ...pop(p) }}>
            <Mark mark={mark} />
            <span style={{ background: mark === 'right' ? C.lime : 'transparent', borderRadius: px(10), padding: mark === 'right' ? `0 ${px(8)}px` : 0 }}>
                {mark === 'wrong' ? (
                    <Struck at={at + 0.9}>
                        <Inline text={text} from={at} />
                    </Struck>
                ) : (
                    body
                )}
            </span>
        </div>
    );
}
