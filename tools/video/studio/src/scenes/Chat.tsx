import { useAppear, useDep, usePop, useTime } from '../anim';
import { itemTimes } from '../timing';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { edge, useTheme } from '../theme';
import { Box, Mark } from '../ui/Box';
import { Stage, Struck } from '../ui/Stage';
import { Inline } from '../ui/Inline';

type Msg = SceneOf<'chat'>['messages'][number];

/** Phone messages, one after another. Your messages on the right in lime; a wrong one gets crossed out. */
export function Chat({ scene }: { scene: SceneOf<'chat'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, stage } = useLayout();
    const at = itemTimes(scene);
    const frame = useAppear(scene.start);
    const dep = useDep();
    return (
        <Stage>
            <Box fill={C.surface2} style={{ width: Math.min(stage.width, px(860)), padding: px(28), display: 'flex', flexDirection: 'column', gap: px(22), ...pop(frame) }}>
                {scene.header && (
                    <div style={{ textAlign: 'center', fontSize: px(36), fontWeight: 700, color: C.muted, paddingBottom: px(8), borderBottom: edge(C, px, 3) }}>
                        {scene.header}
                        {dep && (
                            <div style={{ fontSize: px(26), fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: px(10) }}>
                                <span style={{ width: px(16), height: px(16), borderRadius: '50%', background: C.ok }} /> đang hoạt động
                            </div>
                        )}
                    </div>
                )}
                {scene.messages.map((m, i) => (
                    <Bubble key={i} m={m} at={at[i]} named={!!m.from && m.from !== scene.header} seenAt={scene.messages[i + 1] ? at[i + 1] : undefined} last={i === scene.messages.length - 1} />
                ))}
            </Box>
        </Stage>
    );
}

function Bubble({ m, at, named, seenAt, last }: { m: Msg; at: number; named: boolean; seenAt?: number; last: boolean }) {
    const dep = useDep();
    const t = useTime();
    const pop = usePop();
    const C = useTheme();
    const p = useAppear(at, 16);
    const { px } = useLayout();
    const typing = dep && !m.me && t >= at - 0.5 && t < at;
    return (
        <div style={{ position: 'relative' }}>
            {typing && (
                <div
                    style={{
                        position: 'absolute',
                        left: 0,
                        bottom: 0,
                        display: 'flex',
                        gap: px(10),
                        background: C.surface,
                        border: edge(C, px, 5),
                        borderRadius: px(34),
                        borderBottomLeftRadius: px(8),
                        padding: `${px(24)}px ${px(30)}px`,
                    }}
                >
                    {[0, 1, 2].map(k => (
                        <span
                            key={k}
                            style={{
                                width: px(16),
                                height: px(16),
                                borderRadius: '50%',
                                background: C.subtle,
                                transform: `translateY(${-Math.abs(Math.sin((t * 6 - k * 0.7) % Math.PI)) * px(10)}px)`,
                            }}
                        />
                    ))}
                </div>
            )}
            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: m.me ? 'flex-end' : 'flex-start', gap: px(6), ...pop(p) }}>
                {named && !m.me && <div style={{ fontSize: px(30), fontWeight: 700, color: C.subtle, marginLeft: px(12) }}>{m.from}</div>}
                <div style={{ display: 'flex', alignItems: 'center', gap: px(14), flexDirection: m.me ? 'row-reverse' : 'row', maxWidth: '92%' }}>
                    <div
                        style={{
                            background: m.mark === 'wrong' ? C.pink : m.me ? C.lime : C.surface,
                            border: edge(C, px, 5),
                            borderRadius: px(34),
                            [m.me ? 'borderBottomRightRadius' : 'borderBottomLeftRadius']: px(8),
                            padding: `${px(18)}px ${px(28)}px`,
                            fontSize: px(46),
                            lineHeight: 1.25,
                            fontWeight: 600,
                        }}
                    >
                        {m.mark === 'wrong' ? (
                            <Struck at={at + 0.9}>
                                <Inline text={m.text} from={at} />
                            </Struck>
                        ) : (
                            <Inline text={m.text} from={at} />
                        )}
                    </div>
                    <Mark mark={m.mark} />
                </div>
                {dep && m.me && seenAt !== undefined && t >= seenAt && <div style={{ fontSize: px(26), color: C.subtle, fontWeight: 500 }}>Đã xem</div>}
                {dep && last && <div style={{ fontSize: px(26), color: C.subtle, fontWeight: 500 }}>9:41</div>}
            </div>
        </div>
    );
}
