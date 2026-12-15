import type { CSSProperties, ReactNode } from 'react';
import { edge, shadowOf, useTheme } from '../theme';
import { useLayout } from '../layout';

/** The dashboard's outlined block: 2px ink line, small hard shadow, rounded. Scaled for video. */
export function Box({
    children,
    fill: fillIn,
    style,
    radius = 36,
    line = 6,
    shadow = 8,
}: {
    children: ReactNode;
    fill?: string;
    style?: CSSProperties;
    radius?: number;
    line?: number;
    shadow?: number;
}) {
    const C = useTheme();
    const fill = fillIn ?? C.surface;
    const { px } = useLayout();
    return (
        <div
            style={{
                background: fill,
                border: edge(C, px, line),
                borderRadius: px(radius * C.radiusK),
                boxShadow: shadowOf(C, px, shadow),
                color: C.ink,
                ...style,
            }}
        >
            {children}
        </div>
    );
}

/** ✗ / ✓ chip for wrong and right lines. */
export function Mark({ mark }: { mark?: 'wrong' | 'right' }) {
    const C = useTheme();
    const { px } = useLayout();
    if (!mark) return null;
    const wrong = mark === 'wrong';
    return (
        <span
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: px(56),
                height: px(56),
                borderRadius: px(28),
                border: edge(C, px, 4),
                background: wrong ? C.rose : C.lime,
                fontSize: px(34),
                fontWeight: 800,
                flexShrink: 0,
            }}
        >
            {wrong ? '✗' : '✓'}
        </span>
    );
}
