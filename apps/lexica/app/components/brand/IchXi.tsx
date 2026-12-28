/**
 * Ích Xì, Lexica's one character: the x of the wordmark (one ink stroke, one
 * lime stroke) that grew a face. docs/LEXICA_DESIGN_B.md §Ích Xì.
 *
 * Its ink limbs need a coloured block (or cream) behind them, never the dark page.
 */
export type IchXiPose = 'chao' | 'nghi' | 'dung' | 'sai' | 'nghe' | 'ngu';

const INK = '#16150F';
const LIME = '#C6F432';
const PINK = '#FF7BA0';

/** Limbs from the middle: ink arm, lime arm, lime leg, ink leg. */
const POSES: Record<IchXiPose, { limbs: [string, string, string, string]; eyes: 'open' | 'up' | 'sad' | 'happy' | 'shut'; mouth: string | 'open' }> = {
    chao: { limbs: ['Q68 92 40 78', 'Q150 84 160 34', 'Q80 142 62 178', 'Q120 142 138 178'], eyes: 'open', mouth: 'M86 116 Q100 132 114 116' },
    nghi: { limbs: ['Q58 104 46 140', 'Q176 92 134 46', 'Q84 142 72 178', 'Q116 142 130 178'], eyes: 'up', mouth: 'M90 122 L108 118' },
    dung: { limbs: ['Q56 82 38 34', 'Q144 82 162 34', 'Q70 136 38 166', 'Q130 136 162 166'], eyes: 'happy', mouth: 'open' },
    sai: { limbs: ['Q48 108 44 156', 'Q152 108 156 156', 'Q88 142 80 178', 'Q112 142 120 178'], eyes: 'sad', mouth: 'M86 126 Q93 116 100 122 T114 120' },
    nghe: { limbs: ['Q50 128 50 92', 'Q150 128 150 92', 'Q80 142 66 178', 'Q120 142 134 178'], eyes: 'happy', mouth: 'M88 117 Q100 128 112 117' },
    ngu: { limbs: ['Q56 118 40 150', 'Q144 118 160 150', 'Q80 142 60 172', 'Q120 142 140 172'], eyes: 'shut', mouth: 'M94 121 Q100 126 106 121' },
};

const PUPIL = { open: [2, 1], up: [4, -5], sad: [0, 4] } as const;
const CONFETTI: [number, number, string, number][] = [
    [14, 70, PINK, 20],
    [184, 76, '#5B8DEF', -15],
    [70, 14, '#F2C230', 35],
    [126, 12, PINK, -30],
    [100, 178, '#A98BFF', 10],
];

function Stroke({ d, color = INK, width }: { d: string; color?: string; width: number }) {
    return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />;
}

export function IchXi({ pose, className = 'h-32 w-32', label }: { pose: IchXiPose; className?: string; label?: string }) {
    const { limbs, eyes, mouth } = POSES[pose];
    const [inkArm, limeArm, limeLeg, inkLeg] = limbs.map((l) => `M100 104 ${l}`);
    // Only the greeting moves: the lime arm waves a few times, then rests.
    const wave = pose === 'chao' ? 'ichxi-wave' : undefined;
    return (
        <svg viewBox="0 0 200 200" className={`overflow-visible ${className}`} data-pose={pose} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
            <Stroke d={inkArm} width={34} />
            <Stroke d={inkLeg} width={34} />
            <g className={wave}><Stroke d={limeArm} width={34} /></g>
            <Stroke d={limeLeg} width={34} />
            <circle cx="100" cy="102" r="47" fill={INK} />
            <g className={wave}><Stroke d={limeArm} color={LIME} width={23} /></g>
            <Stroke d={limeLeg} color={LIME} width={23} />
            <circle cx="100" cy="102" r="41" fill={LIME} />

            {(eyes === 'open' || eyes === 'up' || eyes === 'sad') &&
                [84, 116].map((x) => (
                    <g key={x}>
                        <circle cx={x} cy="94" r="12" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
                        <circle cx={x + PUPIL[eyes][0]} cy={94 + PUPIL[eyes][1]} r="5.5" fill={INK} />
                    </g>
                ))}
            {eyes === 'happy' && <Stroke d="M74 97 Q83 84 92 97 M108 97 Q117 84 126 97" width={6} />}
            {eyes === 'shut' && <Stroke d="M74 94 Q83 103 92 94 M108 94 Q117 103 126 94" width={6} />}
            {mouth === 'open' ? (
                <>
                    <path d="M84 110 H116 Q115 133 100 133 Q85 133 84 110z" fill={INK} />
                    <path d="M91 126 Q100 119 109 126 Q105 131 100 131 Q95 131 91 126z" fill={PINK} />
                </>
            ) : (
                <Stroke d={mouth} width={5.5} />
            )}

            {pose === 'sai' && (
                <>
                    <Stroke d="M70 80 L86 74 M130 80 L114 74" width={5} />
                    <path d="M146 60c8 11 10 15 10 20a10 10 0 0 1-20 0c0-5 2-9 10-20z" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
                </>
            )}
            {pose === 'nghe' && (
                <>
                    <Stroke d="M55 98 C55 38 145 38 145 98" width={9} />
                    {[42, 138].map((x) => (
                        <rect key={x} x={x} y="82" width="20" height="36" rx="9" fill="#A98BFF" stroke={INK} strokeWidth="5" />
                    ))}
                </>
            )}
            {pose === 'ngu' && <Stroke d="M140 52h16l-16 18h16 M166 22h20l-20 22h20" width={6} />}
            {pose === 'dung' &&
                CONFETTI.map(([x, y, color, r]) => (
                    <rect key={`${x}-${y}`} x={x - 6} y={y - 6} width="12" height="12" rx="2" fill={color} stroke={INK} strokeWidth="3" transform={`rotate(${r} ${x} ${y})`} />
                ))}
        </svg>
    );
}
