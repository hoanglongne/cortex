import type { CSSProperties, ReactNode } from 'react';

/** One cell per CSS feature the plan (.agents/style-video-plan-2026-12.md) may use. */
export const CELLS: { id: string; render: () => ReactNode; style?: CSSProperties }[] = [
    { id: 'linear-gradient', render: () => null, style: { background: 'linear-gradient(135deg, #FF9EC7, #6AA8FF)' } },
    { id: 'radial-gradient', render: () => null, style: { background: 'radial-gradient(circle at 30% 30%, #FFE45C, #FF6B6B)' } },
    { id: 'repeating-lines', render: () => null, style: { backgroundColor: '#FFF8EE', backgroundImage: 'repeating-linear-gradient(0deg, transparent 0 38px, #24407A 38px 40px)' } },
    { id: 'dots-radial', render: () => null, style: { backgroundColor: '#FFF8EE', backgroundImage: 'radial-gradient(#151515 4px, transparent 5px)', backgroundSize: '40px 40px' } },
    { id: 'clip-path-circle', render: () => null, style: { background: '#C6F432', clipPath: 'circle(40% at 50% 50%)' } },
    { id: 'clip-path-polygon', render: () => null, style: { background: '#C6F432', clipPath: 'polygon(50% 0, 100% 100%, 0 100%)' } },
    { id: 'filter-blur', render: () => <div style={{ width: 120, height: 120, background: '#151515', filter: 'blur(10px)' }} /> },
    { id: 'filter-drop-shadow', render: () => <div style={{ width: 120, height: 120, background: '#C6F432', filter: 'drop-shadow(14px 14px 0 #151515)' }} /> },
    { id: 'box-shadow-hard', render: () => <div style={{ width: 120, height: 120, background: '#C6F432', border: '6px solid #151515', boxShadow: '12px 12px 0 #151515' }} /> },
    { id: 'box-shadow-soft', render: () => <div style={{ width: 120, height: 120, background: '#fff', boxShadow: '0 12px 32px rgba(0,0,0,.35)' }} /> },
    { id: 'text-stroke', render: () => <div style={{ fontSize: 80, fontWeight: 800, color: '#fff', WebkitTextStroke: '8px #151515', paintOrder: 'stroke fill' }}>Aa Tiếng</div> },
    {
        id: 'text-shadow',
        render: () => (
            <div style={{ fontSize: 80, fontWeight: 800, color: '#fff', textShadow: '4px 0 #151515, -4px 0 #151515, 0 4px #151515, 0 -4px #151515, 3px 3px #151515, -3px -3px #151515' }}>Aa Tiếng</div>
        ),
    },
    {
        id: 'mix-blend-mode',
        render: () => (
            <div style={{ width: 160, height: 160, background: '#FF9EC7', position: 'relative' }}>
                <div style={{ position: 'absolute', inset: 40, background: '#6AA8FF', mixBlendMode: 'multiply' }} />
            </div>
        ),
    },
    {
        id: 'mask-image',
        render: () => null,
        style: { background: '#C6F432', WebkitMaskImage: 'radial-gradient(circle, #000 40%, transparent 41%)', maskImage: 'radial-gradient(circle, #000 40%, transparent 41%)' },
    },
    {
        id: 'svg-dash-draw',
        render: () => {
            const p = 0.5;
            return (
                <svg width="220" height="220" viewBox="0 0 220 220">
                    <path d="M20 160 C 60 20, 160 20, 200 160" fill="none" stroke="#151515" strokeWidth="10" strokeLinecap="round" strokeDasharray="400" strokeDashoffset={400 * (1 - p)} />
                </svg>
            );
        },
    },
    {
        id: 'svg-fill',
        render: () => (
            <svg width="200" height="200" viewBox="0 0 100 100">
                <polygon points="50,5 61,38 95,38 67,58 78,92 50,71 22,92 33,58 5,38 39,38" fill="#FFE45C" stroke="#151515" strokeWidth="4" />
            </svg>
        ),
    },
    { id: 'border-dashed', render: () => <div style={{ width: 160, height: 120, border: '6px dashed #151515', borderRadius: 24 }} /> },
    { id: 'outline', render: () => <div style={{ width: 160, height: 120, background: '#fff', outline: '6px solid #FF6B6B', outlineOffset: 8 }} /> },
    { id: 'emoji', render: () => <div style={{ fontSize: 90 }}>🔥✅😀</div> },
    { id: 'font-inter', render: () => <div style={{ fontSize: 56, fontWeight: 700, fontFamily: "'Inter', system-ui, sans-serif" }}>Tiếng Việt Ưu Ở</div> },
    { id: 'transform-rotate-skew', render: () => <div style={{ width: 120, height: 120, background: '#B9D8FF', border: '6px solid #151515', transform: 'rotate(12deg) skewX(8deg)' }} /> },
    {
        id: 'transform-3d-flip',
        render: () => (
            <div style={{ perspective: 600 }}>
                <div style={{ width: 140, height: 140, background: '#FFB86B', border: '6px solid #151515', transform: 'rotateY(50deg)' }} />
            </div>
        ),
    },
    {
        id: 'nested-opacity',
        render: () => (
            <div style={{ opacity: 0.5, background: '#FF6B6B', padding: 20 }}>
                <div style={{ opacity: 0.5, background: '#151515', width: 100, height: 100 }} />
            </div>
        ),
    },
    {
        id: 'overflow-radius',
        render: () => (
            <div style={{ width: 160, height: 160, borderRadius: 80, overflow: 'hidden', border: '6px solid #151515' }}>
                <div style={{ width: 300, height: 80, background: '#C6F432' }} />
                <div style={{ width: 300, height: 120, background: '#FF9EC7' }} />
            </div>
        ),
    },
    {
        id: 'backdrop-filter',
        render: () => (
            <div style={{ position: 'relative', width: 200, height: 160, background: 'linear-gradient(90deg,#FF6B6B,#6AA8FF)' }}>
                <div style={{ position: 'absolute', inset: 30, backdropFilter: 'blur(8px)', background: 'rgba(255,255,255,.3)' }} />
            </div>
        ),
    },
    {
        id: 'img-svg-dataurl',
        render: () => (
            <img
                alt=""
                width="160"
                height="160"
                src={`data:image/svg+xml;base64,${btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#FF6B6B"/></svg>')}`}
            />
        ),
    },
    { id: 'letter-spacing-uppercase', render: () => <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: 8, textTransform: 'uppercase' }}>Lexica</div> },
    {
        id: 'text-decoration-line-through',
        render: () => <div style={{ fontSize: 56, fontWeight: 700, textDecorationLine: 'line-through', textDecorationColor: '#B42318', textDecorationThickness: 7 }}>I will discuss</div>,
    },
    {
        id: 'inline-block-highlight',
        render: () => (
            <div style={{ fontSize: 56, fontWeight: 700 }}>
                You <span style={{ display: 'inline-block', background: '#151515', color: '#C6F432', padding: '0 7px', borderRadius: 10 }}>studied</span> it
            </div>
        ),
    },
    { id: 'conic-gradient', render: () => null, style: { background: 'conic-gradient(#FF6B6B 0 25%, #C6F432 0 50%, #6AA8FF 0 75%, #FFE45C 0)', borderRadius: '50%' } },
    {
        id: 'alt-svg-pattern-dots',
        render: () => (
            <svg width="300" height="300">
                <defs>
                    <pattern id="d" width="40" height="40" patternUnits="userSpaceOnUse">
                        <circle cx="20" cy="20" r="4" fill="#151515" />
                    </pattern>
                </defs>
                <rect width="300" height="300" fill="url(#d)" />
            </svg>
        ),
    },
    {
        id: 'alt-svg-radialgradient',
        render: () => (
            <svg width="300" height="300">
                <defs>
                    <radialGradient id="g">
                        <stop offset="0" stopColor="#FFE45C" />
                        <stop offset="1" stopColor="#FF6B6B" />
                    </radialGradient>
                </defs>
                <rect width="300" height="300" fill="url(#g)" />
            </svg>
        ),
    },
    {
        id: 'alt-bg-svg-dataurl-repeat',
        render: () => null,
        style: {
            backgroundColor: '#FFF8EE',
            backgroundImage: `url("data:image/svg+xml;base64,${btoa('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><circle cx="20" cy="20" r="4" fill="#151515"/></svg>')}")`,
            backgroundSize: '40px 40px',
        },
    },
    {
        id: 'alt-svg-lines',
        render: () => (
            <svg width="300" height="300">
                {Array.from({ length: 8 }, (_, i) => (
                    <line key={i} x1="0" x2="300" y1={20 + i * 40} y2={20 + i * 40} stroke="#24407A" strokeWidth="2" />
                ))}
            </svg>
        ),
    },
    { id: 'alt-blob-circle-blur', render: () => <div style={{ width: 200, height: 200, borderRadius: '50%', background: '#B9D8FF', filter: 'blur(20px)' }} /> },
    { id: 'alt-rotate-only', render: () => <div style={{ width: 120, height: 120, background: '#B9D8FF', border: '6px solid #151515', transform: 'rotate(12deg)' }} /> },
    { id: 'alt-scaleX-flip', render: () => <div style={{ width: 140, height: 140, background: '#FFB86B', border: '6px solid #151515', transform: 'scaleX(0.4)' }} /> },
    {
        id: 'alt-circle-overflow-noborder',
        render: () => (
            <div style={{ width: 160, height: 160, borderRadius: 80, overflow: 'hidden' }}>
                <div style={{ width: 300, height: 80, background: '#C6F432' }} />
                <div style={{ width: 300, height: 120, background: '#FF9EC7' }} />
            </div>
        ),
    },
    {
        id: 'alt-gradient-text',
        render: () => <div style={{ fontSize: 80, fontWeight: 800, background: 'linear-gradient(90deg,#FF6B6B,#6AA8FF)', WebkitBackgroundClip: 'text', color: 'transparent' }}>Lexica</div>,
    },
    { id: 'alt-rotated-text', render: () => <div style={{ fontSize: 64, fontWeight: 800, transform: 'rotate(-6deg)' }}>Hay dùng</div> },
    { id: 'alt-linear-gradient-hard-stops', render: () => null, style: { background: 'linear-gradient(90deg, #C6F432 0 50%, #151515 50% 100%)' } },
];

export const COLS = 6;
export const CELL = 300;

export function Cell({ c }: { c: (typeof CELLS)[number] }) {
    return (
        <div
            style={{
                position: 'relative',
                width: CELL,
                height: CELL,
                border: '1px solid #aaa',
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                background: '#E8E8E8',
                fontFamily: "'Inter', system-ui, sans-serif",
                color: '#151515',
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', ...(c.style ?? {}) }}>{c.render()}</div>
            <div style={{ position: 'absolute', left: 4, bottom: 2, fontSize: 14, background: 'rgba(255,255,255,.85)', padding: '0 4px' }}>{c.id}</div>
        </div>
    );
}

export function Probe() {
    const rows = Math.ceil(CELLS.length / COLS);
    return (
        <div
            style={{
                width: COLS * CELL,
                height: rows * CELL,
                display: 'grid',
                gridTemplateColumns: `repeat(${COLS}, ${CELL}px)`,
                gridAutoRows: `${CELL}px`,
                background: '#E8E8E8',
                fontFamily: "'Inter', system-ui, sans-serif",
                color: '#151515',
            }}
        >
            {CELLS.map(c => (
                <Cell key={c.id} c={c} />
            ))}
        </div>
    );
}
