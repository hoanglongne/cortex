import { pop, useAppear } from '../anim';
import { itemTimes } from '../timing';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { useTheme } from '../theme';
import { Box, Mark } from '../ui/Box';
import { Stage, Struck } from '../ui/Stage';

type Msg = SceneOf<'chat'>['messages'][number];

/** Phone messages, one after another. Your messages on the right in lime; a wrong one gets crossed out. */
export function Chat({ scene }: { scene: SceneOf<'chat'> }) {
    const C = useTheme();
    const { px, stage } = useLayout();
    const at = itemTimes(scene);
    const frame = useAppear(scene.start);
    return (
        <Stage>
            <Box fill={C.surface2} style={{ width: Math.min(stage.width, px(860)), padding: px(28), display: 'flex', flexDirection: 'column', gap: px(22), ...pop(frame) }}>
                {scene.header && (
                    <div style={{ textAlign: 'center', fontSize: px(36), fontWeight: 700, color: C.muted, paddingBottom: px(8), borderBottom: `${px(3)}px solid ${C.line}` }}>{scene.header}</div>
                )}
                {scene.messages.map((m, i) => (
                    <Bubble key={i} m={m} at={at[i]} named={!!m.from && m.from !== scene.header} />
                ))}
            </Box>
        </Stage>
    );
}

function Bubble({ m, at, named }: { m: Msg; at: number; named: boolean }) {
    const C = useTheme();
    const p = useAppear(at, 16);
    const { px } = useLayout();
    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: m.me ? 'flex-end' : 'flex-start', gap: px(6), ...pop(p) }}>
            {named && !m.me && <div style={{ fontSize: px(30), fontWeight: 700, color: C.subtle, marginLeft: px(12) }}>{m.from}</div>}
            <div style={{ display: 'flex', alignItems: 'center', gap: px(14), flexDirection: m.me ? 'row-reverse' : 'row', maxWidth: '92%' }}>
                <div
                    style={{
                        background: m.mark === 'wrong' ? C.pink : m.me ? C.lime : C.surface,
                        border: `${px(5)}px solid ${C.line}`,
                        borderRadius: px(34),
                        [m.me ? 'borderBottomRightRadius' : 'borderBottomLeftRadius']: px(8),
                        padding: `${px(18)}px ${px(28)}px`,
                        fontSize: px(46),
                        lineHeight: 1.25,
                        fontWeight: 600,
                    }}
                >
                    {m.mark === 'wrong' ? <Struck at={at + 0.9}>{m.text}</Struck> : m.text}
                </div>
                <Mark mark={m.mark} />
            </div>
        </div>
    );
}
