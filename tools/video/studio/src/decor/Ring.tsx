import { useTime } from '../anim';
import { useLayout } from '../layout';
import { useTheme } from '../theme';

/** A hand-drawn ring that draws itself round the box it sits in (the parent needs position: relative). */
export function Ring({ at, dur = 0.5 }: { at: number; dur?: number }) {
    const C = useTheme();
    const t = useTime();
    const { px } = useLayout();
    const p = Math.min(1, Math.max(0, (t - at) / dur));
    if (p <= 0) return null;
    return (
        <svg
            viewBox="0 0 200 100"
            preserveAspectRatio="none"
            style={{ position: 'absolute', left: -px(24), top: -px(20), width: `calc(100% + ${px(48)}px)`, height: `calc(100% + ${px(40)}px)`, pointerEvents: 'none', overflow: 'visible' }}
        >
            <path
                d="M104 4 C 170 2, 198 20, 196 50 C 194 84, 140 98, 100 96 C 48 96, 4 82, 6 50 C 8 20, 50 6, 120 8"
                fill="none"
                stroke={C.danger}
                strokeWidth={px(6)}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - p}
            />
        </svg>
    );
}
