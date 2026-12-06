import { useLayout } from '../layout';

/** Lined notebook paper: ruled lines and a red margin. SVG only, so the browser build draws it the same. */
export function Paper() {
    const { width, height, px } = useLayout();
    const gap = px(64);
    const lines = Math.ceil(height / gap);
    return (
        <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            {Array.from({ length: lines }, (_, i) => (
                <line key={i} x1={0} x2={width} y1={gap * (i + 1) + px(24)} y2={gap * (i + 1) + px(24)} stroke="#B9C8E6" strokeWidth={px(2.5)} />
            ))}
            <line x1={px(110)} x2={px(110)} y1={0} y2={height} stroke="#F2A5A5" strokeWidth={px(3)} />
        </svg>
    );
}
