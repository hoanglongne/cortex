import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { interpolate } from 'remotion';
import { useTime } from '../anim';
import { useLayout } from '../layout';
import { C } from '../theme';

/** The scene area between the title and the captions, content centred. Content that is too tall shrinks to fit. */
export function Stage({ children, style }: { children: ReactNode; style?: CSSProperties }) {
    const { stage } = useLayout();
    const inner = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);
    useLayoutEffect(() => {
        const el = inner.current;
        if (!el) return;
        const h = el.scrollHeight;
        setScale(h > stage.height ? stage.height / h : 1);
    }, [stage.height, children]);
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
    const t = useTime();
    const { px } = useLayout();
    const w = on ? interpolate(t, [at, at + 0.4], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
    return (
        <span
            style={{
                color: w > 0 ? C.muted : undefined,
                backgroundImage: `linear-gradient(${C.danger}, ${C.danger})`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: '0 56%',
                backgroundSize: `${w}% ${px(7)}px`,
                boxDecorationBreak: 'clone',
                WebkitBoxDecorationBreak: 'clone',
            }}
        >
            {children}
        </span>
    );
}
