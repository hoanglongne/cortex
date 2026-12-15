import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { interpolate } from 'remotion';
import { useTime } from '../anim';
import { FILL_MAX, FILL_TARGET, useLayout } from '../layout';
import { useTheme } from '../theme';

/**
 * Scale for content in the `fill` layout, measured from the base width every time (so it does not depend on the last
 * frame): small content grows towards FILL_TARGET of the stage (at most FILL_MAX), large content shrinks to fit.
 * The content is laid out at width W / scale, so text keeps its visual width and wraps as it would at a larger size;
 * that changes its height, so the scale is found by a few damped steps.
 */
export function fitScale(el: HTMLElement, width: number, height: number): number {
    const target = height * FILL_TARGET;
    let s = 1;
    for (let i = 0; i < 8; i++) {
        el.style.width = `${width / s}px`;
        const want = Math.min(FILL_MAX, Math.max(0.3, target / el.scrollHeight), el.scrollWidth > el.clientWidth + 1 ? Math.max(0.3, (el.clientWidth / el.scrollWidth) * s) : Infinity);
        if (Math.abs(want - s) < 0.01) break;
        s = (s + want) / 2;
    }
    el.style.width = `${width / s}px`;
    const h = el.scrollHeight;
    return h * s > height ? height / h : s;
}

/** The scene area between the title and the captions, content centred. Content that is too tall shrinks to fit. */
export function Stage({ children, style }: { children: ReactNode; style?: CSSProperties }) {
    const { stage, fill } = useLayout();
    const inner = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);
    useLayoutEffect(() => {
        const el = inner.current;
        if (!el) return;
        if (fill) return setScale(fitScale(el, stage.width, stage.height));
        const h = el.scrollHeight;
        setScale(h > stage.height ? stage.height / h : 1);
    }, [stage.height, stage.width, fill, children]);
    return (
        <div style={{ position: 'absolute', top: stage.top, left: stage.left, width: stage.width, height: stage.height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div
                ref={inner}
                style={{ width: stage.width / scale, flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${scale})`, ...style }}
            >
                {children}
            </div>
        </div>
    );
}

/** Text that gets crossed out from a moment on (a wrong line). Works across wrapped lines. */
export function Struck({ children, at, on = true }: { children: ReactNode; at: number; on?: boolean }) {
    const C = useTheme();
    const t = useTime();
    const { px } = useLayout();
    // line-through (not a drawn gradient): it follows wrapped lines and the browser renderer draws it too
    const p = on ? interpolate(t, [at, at + 0.4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
    const alpha = Math.round(p * 255)
        .toString(16)
        .padStart(2, '0');
    return (
        <span
            style={{
                color: p > 0 ? C.muted : undefined,
                textDecorationLine: p > 0 ? 'line-through' : 'none',
                textDecorationColor: `${C.danger}${alpha}`,
                textDecorationThickness: px(7),
            }}
        >
            {children}
        </span>
    );
}
