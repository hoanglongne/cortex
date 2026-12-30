/**
 * Lexica's small drawings of ordinary things, one per moment: word cards, a question,
 * a tick, try again, headphones, a cup of coffee, sliders, two chat bubbles, a flag. No character and no faces: the
 * product owner found those childish (docs/LEXICA_DESIGN_B.md §Hình đồ vật).
 *
 * Ink outlines, so they sit on a coloured block (or cream), never on the dark page.
 */
export type EmblemKind = 'chao' | 'nghi' | 'dung' | 'sai' | 'nghe' | 'ngu' | 'chinh' | 'ban' | 'co';

const INK = '#16150F';
const LIME = '#C6F432';
const WHITE = '#FFFFFF';
const EDGE = { stroke: INK, strokeWidth: 8, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

function Line({ d, color = INK, width = 12 }: { d: string; color?: string; width?: number }) {
    return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />;
}

/** A hand of word cards. */
function Cards() {
    return (
        <>
            <rect x="52" y="34" width="96" height="128" rx="16" fill={INK} {...EDGE} transform="rotate(-15 100 170)" />
            <rect x="52" y="34" width="96" height="128" rx="16" fill={LIME} {...EDGE} transform="rotate(15 100 170)" />
            <rect x="52" y="36" width="96" height="132" rx="16" fill={WHITE} {...EDGE} />
            <Line d="M66 124L82 80L98 124M72 110H92" width={11} />
            <circle cx="119" cy="112" r="12" fill="none" stroke={INK} strokeWidth="11" />
            <Line d="M131 100V124" width={11} />
        </>
    );
}

function Question() {
    return (
        <>
            <path d="M44 34H156A18 18 0 0 1 174 52V122A18 18 0 0 1 156 140H104L70 172V140H44A18 18 0 0 1 26 122V52A18 18 0 0 1 44 34Z" fill={WHITE} {...EDGE} />
            <Line d="M82 74Q82 56 101 56Q120 56 120 73Q120 84 109 89Q101 93 101 101" width={13} />
            <circle cx="101" cy="121" r="8" fill={INK} />
        </>
    );
}

function Tick() {
    return (
        <>
            <rect x="34" y="34" width="132" height="132" rx="34" fill={LIME} {...EDGE} />
            <Line d="M68 102L91 125L134 78" width={18} />
        </>
    );
}

function Again() {
    return (
        <>
            <rect x="34" y="34" width="132" height="132" rx="34" fill={WHITE} {...EDGE} />
            <Line d="M72 80A38 38 0 1 1 63 108" width={14} />
            <Line d="M70 56V82H96" width={14} />
        </>
    );
}

function Headphones() {
    return (
        <>
            <Line d="M44 118V100A56 56 0 0 1 156 100V118" width={16} />
            {[26, 136].map((x) => (
                <rect key={x} x={x} y="104" width="38" height="62" rx="16" fill={WHITE} {...EDGE} />
            ))}
            <Line d="M84 122V146M100 108V160M116 122V146" width={9} />
        </>
    );
}

function Coffee() {
    return (
        <>
            <Line d="M76 26Q66 38 76 50M108 26Q98 38 108 50" width={9} />
            <path d="M140 88H152A24 24 0 0 1 152 136H138" fill="none" {...EDGE} strokeWidth={12} />
            <path d="M40 72H144V126A36 36 0 0 1 108 162H76A36 36 0 0 1 40 126Z" fill={WHITE} {...EDGE} />
            <path d="M44 96H140V114H44Z" fill={LIME} {...EDGE} strokeWidth={6} />
            <Line d="M34 178H156" width={10} />
        </>
    );
}

function Sliders() {
    return (
        <>
            {([[56, 128], [100, 68], [144, 112]] as const).map(([y, x]) => (
                <g key={y}>
                    <Line d={`M30 ${y}H170`} width={12} />
                    <circle cx={x} cy={y} r="17" fill={y === 100 ? LIME : WHITE} {...EDGE} />
                </g>
            ))}
        </>
    );
}

function Bubbles() {
    return (
        <>
            <path d="M80 26H158A16 16 0 0 1 174 42V88A16 16 0 0 1 158 104H152V126L126 104H80A16 16 0 0 1 64 88V42A16 16 0 0 1 80 26Z" fill={LIME} {...EDGE} />
            <path d="M42 80H120A16 16 0 0 1 136 96V136A16 16 0 0 1 120 152H72L46 176V152H42A16 16 0 0 1 26 136V96A16 16 0 0 1 42 80Z" fill={WHITE} {...EDGE} />
            <Line d="M54 106H108M54 126H88" width={9} />
        </>
    );
}

function Flag() {
    return (
        <>
            <path d="M58 34H160L138 68L160 102H58Z" fill={LIME} {...EDGE} />
            <Line d="M58 28V172M36 172H84" width={12} />
        </>
    );
}

const DRAWING: Record<EmblemKind, () => React.JSX.Element> = { chao: Cards, nghi: Question, dung: Tick, sai: Again, nghe: Headphones, ngu: Coffee, chinh: Sliders, ban: Bubbles, co: Flag };

export function Emblem({ pose, className = 'h-32 w-32', label }: { pose: EmblemKind; className?: string; label?: string }) {
    const Drawing = DRAWING[pose];
    return (
        <svg viewBox="0 0 200 200" className={`overflow-visible ${className}`} data-pose={pose} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
            <Drawing />
        </svg>
    );
}
