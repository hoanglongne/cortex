import { useAppear } from '../anim';
import { useLayout } from '../layout';
import { edge, useTheme } from '../theme';

/** A small sticker tilted 6° in the top-right corner of the scene area, popping in half a second after the scene starts. */
export function Sticker({ text, start }: { text: string; start: number }) {
    const C = useTheme();
    const { px, stage } = useLayout();
    const p = useAppear(start + 0.5, 12);
    return (
        <div
            style={{
                position: 'absolute',
                top: stage.top - px(70),
                right: px(60),
                background: C.peach,
                color: C.ink,
                border: edge(C, px, 4),
                borderRadius: px(14),
                padding: `${px(8)}px ${px(22)}px`,
                fontSize: px(38),
                fontWeight: 800,
                opacity: Math.min(1, p * 1.5),
                transform: `rotate(6deg) scale(${p})`,
            }}
        >
            {text}
        </div>
    );
}
