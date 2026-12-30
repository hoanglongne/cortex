/** The small drawings of the practices, shared by the Luyện tiles and each practice's own hero. */
const INK = '#16150F';

export function WaveArt() {
    return (
        <svg viewBox="0 0 127 48" className="h-11 w-[127px]" aria-hidden>
            {[10, 22, 40, 28, 48, 18, 34, 24, 42, 14, 26, 10].map((h, i) => <rect key={i} x={i * 11} y={(48 - h) / 2} width="6" height={h} rx="3" fill={INK} />)}
        </svg>
    );
}

export function LinesArt() {
    const rows: [number, number, number, string][] = [[0, 0, 60, INK], [66, 0, 50, '#FFFFFF'], [0, 18, 34, '#FFFFFF'], [40, 18, 76, INK], [0, 36, 88, INK]];
    return (
        <svg viewBox="0 0 116 45" className="h-11 w-[116px]" aria-hidden>
            {rows.map(([x, y, w, fill]) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height="9" rx="4" fill={fill} />)}
        </svg>
    );
}

export function PenArt() {
    return (
        <svg viewBox="0 0 130 44" className="h-11 w-[130px]" aria-hidden>
            <path d="M4 34c12-30 22-30 18-6-2 14 12 8 18-6 4-10 14-8 10 4s8 12 16-2 14-8 12 2 10 8 18-2" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
            <path d="M98 24l20-20 8 8-20 20-11 3z" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
    );
}

export function HeadphonesArt() {
    return (
        <svg viewBox="0 0 92 52" className="h-[52px] w-[92px]" aria-hidden>
            <path d="M14 38V32a32 28 0 0 1 64 0v6" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
            {[6, 66].map((x) => <rect key={x} x={x} y="26" width="20" height="24" rx="8" fill="#FFFFFF" stroke={INK} strokeWidth="4" />)}
            <path d="M38 34v8M46 28v20M54 34v8" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        </svg>
    );
}
