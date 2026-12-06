import { useAppear, useDep, usePop, useTime } from '../anim';
import { itemTimes } from '../timing';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { useTheme } from '../theme';
import { Box, Mark } from '../ui/Box';
import { Stage, Struck } from '../ui/Stage';

/** The wrong sentence, crossed out; then the right one; then an optional note. */
export function WrongRight({ scene }: { scene: SceneOf<'wrong-right'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, stage } = useLayout();
    const [tw, tr, tn] = itemTimes(scene);
    const a = useAppear(tw);
    const b = useAppear(tr);
    const c = useAppear(tn);
    const dep = useDep();
    const t = useTime();
    // The cross shakes sideways three times as it lands
    const shake = dep && t >= tw && t < tw + 0.5 ? Math.sin(((t - tw) / 0.5) * Math.PI * 6) * px(14) * (1 - (t - tw) / 0.5) : 0;
    const row = { display: 'flex', alignItems: 'center', gap: px(20), padding: `${px(30)}px ${px(36)}px`, fontSize: px(56), lineHeight: 1.2, fontWeight: 700, width: Math.min(stage.width, px(900)) };
    return (
        <Stage style={{ gap: px(40) }}>
            <Box fill={C.pink} style={{ ...row, ...pop(a), transform: `${pop(a).transform} translateX(${shake}px)` }}>
                <Mark mark="wrong" />
                <Struck at={tw + 0.6}>{scene.wrong}</Struck>
            </Box>
            <Box fill={C.lime} style={{ ...row, ...pop(b) }}>
                <Mark mark="right" />
                <span>{scene.right}</span>
            </Box>
            {scene.note &&
                (dep ? (
                    <div
                        style={{
                            fontSize: px(44),
                            fontWeight: 600,
                            color: '#3B3200',
                            background: '#FFF3B0',
                            border: `${px(3)}px solid #D9C54A`,
                            padding: `${px(16)}px ${px(30)}px`,
                            textAlign: 'center',
                            borderRadius: px(8),
                            ...pop(c),
                            transform: `${pop(c).transform} rotate(2deg)`,
                        }}
                    >
                        {scene.note}
                    </div>
                ) : (
                    <div style={{ fontSize: px(44), fontWeight: 500, color: C.fgMuted, textAlign: 'center', ...pop(c) }}>{scene.note}</div>
                ))}
        </Stage>
    );
}
