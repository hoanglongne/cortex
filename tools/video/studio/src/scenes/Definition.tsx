import { useAppear, usePop } from '../anim';
import { useLayout } from '../layout';
import type { SceneOf } from '../spec';
import { useTheme } from '../theme';
import { itemTimes } from '../timing';
import { Inline } from '../ui/Inline';
import { Stage } from '../ui/Stage';

/** A dictionary entry: the word big, how it is said, what it means, and a sentence with it. The parts come in one by one. */
export function Definition({ scene }: { scene: SceneOf<'definition'> }) {
    const pop = usePop();
    const C = useTheme();
    const { px, fw } = useLayout();
    const at = itemTimes(scene);
    const parts = [scene.phonetic, scene.meaning, scene.example].filter(Boolean).length;
    const w = useAppear(at[0] ?? scene.start);
    const ph = useAppear(at[1] ?? scene.start + 0.4);
    const mean = useAppear(at[scene.phonetic ? 2 : 1] ?? scene.start + 0.8);
    const ex = useAppear(at[parts] ?? scene.start + 1.2);
    const size = scene.word.length > 22 ? 96 : scene.word.length > 12 ? 124 : 156;
    return (
        <Stage style={{ alignItems: 'flex-start', gap: px(26) }}>
            <div style={{ width: fw(960), ...pop(w) }}>
                <div style={{ fontSize: px(size), fontWeight: 900, lineHeight: 1.02, letterSpacing: -px(3), color: C.fg }}>
                    <Inline text={scene.word} from={at[0] ?? scene.start} />
                </div>
                <div style={{ height: px(14), width: '38%', background: C.lime, borderRadius: px(7), marginTop: px(18) }} />
            </div>
            {scene.phonetic && <div style={{ fontSize: px(52), fontWeight: 500, color: C.fgMuted, letterSpacing: px(1), ...pop(ph) }}>{scene.phonetic}</div>}
            {scene.meaning && (
                <div style={{ width: fw(960), fontSize: px(64), fontWeight: 700, lineHeight: 1.2, color: C.fg, ...pop(mean) }}>
                    <Inline text={scene.meaning} from={at[scene.phonetic ? 2 : 1] ?? scene.start} />
                </div>
            )}
            {scene.example && (
                <div style={{ width: fw(960), display: 'flex', gap: px(24), ...pop(ex) }}>
                    <div style={{ width: px(10), flexShrink: 0, background: C.lime, borderRadius: px(5) }} />
                    <div style={{ fontSize: px(48), fontWeight: 500, lineHeight: 1.3, color: C.fgMuted, fontStyle: 'italic' }}>
                        <Inline text={scene.example} from={at[parts] ?? scene.start} />
                    </div>
                </div>
            )}
        </Stage>
    );
}
