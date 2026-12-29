/**
 * Drawings for the inside of the games, in the same hand as Ích Xì and Stall:
 * thick ink lines, flat colours, the same in both themes. All decorative unless
 * they carry a label.
 */
import { motion } from 'framer-motion';

const INK = '#16150F';
const WHITE = '#FFFFFF';
const LIME = '#C6F432';
const GOLD = '#F2C230';
const PINK = '#FF7BA0';
const VIOLET = '#A98BFF';
const TEAL = '#3FD0C9';
const SKY = '#8CD4FF';
const RED = '#FF6B57';
const S = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

/** Chớp: a bomb whose fuse is the time left. The seconds are written on it. */
export function Fuse({ share, seconds }: { share: number; seconds: number }) {
    const x = 84 + Math.max(0, Math.min(1, share)) * 214;
    const hot = seconds <= 10;
    return (
        <motion.svg viewBox="0 0 320 96" className="block w-full" role="img" aria-label={`Còn ${seconds} giây`} animate={hot ? { rotate: [0, -1.5, 1.5, 0] } : undefined} transition={hot ? { repeat: Infinity, duration: 0.35 } : undefined}>
            <path d="M66 30Q74 18 88 18H298" fill="none" stroke={INK} strokeOpacity={0.18} strokeWidth="5" strokeLinecap="round" strokeDasharray="1 11" />
            <path d={`M66 30Q74 18 88 18H${x}`} fill="none" {...S} strokeWidth={7} />
            <g transform={`translate(${x} 18)`}>
                <path d="M0-16L5-5L16 0L5 5L0 16L-5 5L-16 0L-5-5z" fill={RED} {...S} strokeWidth={3} />
            </g>
            <rect x="50" y="22" width="24" height="16" rx="4" fill={WHITE} {...S} transform="rotate(32 62 30)" />
            <circle cx="42" cy="58" r="34" fill={hot ? RED : INK} {...S} />
            <path d="M20 48q4-12 14-16" fill="none" stroke={WHITE} strokeWidth="5" strokeLinecap="round" />
            <text x="42" y="68" textAnchor="middle" fontSize="24" fontWeight="800" fill={WHITE} style={{ fontVariantNumeric: 'tabular-nums' }}>{seconds}s</text>
        </motion.svg>
    );
}

/** Trùm cuối: it flinches when hurt, grins when it hits, and wears its bruises. */
export function Monster({ life, state, className }: { life: number; state: 'idle' | 'hurt' | 'angry'; className?: string }) {
    const skin = life > 66 ? VIOLET : life > 33 ? PINK : RED;
    return (
        <motion.svg
            viewBox="0 0 160 140"
            role="img"
            aria-label={`Trùm còn ${life}% máu`}
            className={`overflow-visible ${className ?? ''}`}
            animate={state === 'hurt' ? { x: [0, -12, 12, -6, 6, 0], rotate: [0, -6, 6, 0] } : state === 'angry' ? { scale: [1, 1.14, 1] } : { y: [0, -5, 0] }}
            transition={state === 'idle' ? { repeat: Infinity, duration: 2.4 } : { duration: 0.45 }}
        >
            <path d="M40 40L24 8Q50 12 60 28M120 40L136 8Q110 12 100 28" fill={GOLD} {...S} />
            <path d="M22 88Q4 84 6 62M138 88Q156 84 154 62" fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" />
            <path d="M22 88Q4 84 6 62M138 88Q156 84 154 62" fill="none" stroke={skin} strokeWidth="8" strokeLinecap="round" />
            <path d="M20 128Q14 22 80 22T140 128l-20-9-20 9-20-9-20 9-20-9z" fill={skin} {...S} />
            {state === 'hurt' ? (
                <path d="M48 52l16 14M64 52L48 66M96 52l16 14M112 52L96 66" fill="none" {...S} strokeWidth={6} />
            ) : (
                <>
                    <circle cx="57" cy="62" r="14" fill={WHITE} {...S} />
                    <circle cx="103" cy="62" r="14" fill={WHITE} {...S} />
                    <circle cx="60" cy="65" r="6" fill={INK} />
                    <circle cx="100" cy="65" r="6" fill={INK} />
                    <path d="M40 42l28 12M120 42L92 54" fill="none" {...S} strokeWidth={7} />
                </>
            )}
            {state === 'hurt' ? (
                <path d="M62 98q18-14 36 0" fill="none" {...S} strokeWidth={6} />
            ) : (
                <>
                    <path d={state === 'angry' ? 'M48 84H112Q108 114 80 114T48 84z' : 'M54 88H106Q102 106 80 106T54 88z'} fill={INK} {...S} />
                    <path d="M60 87l6 11 6-11zM88 87l6 11 6-11z" fill={WHITE} />
                </>
            )}
            {life <= 66 && <g transform="rotate(-18 118 100)"><rect x="104" y="95" width="28" height="11" rx="5" fill={WHITE} {...S} strokeWidth={3} /></g>}
            {life <= 33 && <g transform="rotate(24 42 36)"><rect x="28" y="33" width="28" height="11" rx="5" fill={WHITE} {...S} strokeWidth={3} /></g>}
        </motion.svg>
    );
}

const FACES = ['#7BD389', GOLD, SKY, VIOLET] as const;
/** Từ nói dối: one face per phrase. The liar's nose grows once it is found out. */
export function Suspect({ i, state, className }: { i: number; state: 'idle' | 'liar' | 'honest'; className?: string }) {
    return (
        <svg viewBox="0 0 64 56" aria-hidden className={className} data-state={state}>
            <circle cx="28" cy="32" r="21" fill={FACES[i % FACES.length]} {...S} />
            {i % 4 === 0 && <path d="M8 20h40M14 20q2-16 14-16t14 16z" fill={INK} {...S} />}
            {i % 4 === 1 && <path d="M12 18q4-14 16-14t16 14q-16-8-32 0z" fill={INK} {...S} />}
            {i % 4 === 2 && <path d="M28 11q-2-8 6-9M22 12q-6-5-2-10" fill="none" {...S} />}
            {i % 4 === 3 && <circle cx="28" cy="7" r="6" fill={PINK} {...S} />}
            <circle cx="20" cy="30" r="3" fill={INK} />
            <circle cx="35" cy="30" r="3" fill={INK} />
            <motion.path d="M28 36H60" initial={false} animate={{ pathLength: state === 'liar' ? 1 : 0, opacity: state === 'liar' ? 1 : 0 }} fill="none" stroke={RED} strokeWidth="7" strokeLinecap="round" />
            <path d={state === 'liar' ? 'M21 45q7-6 13 0' : state === 'honest' ? 'M20 41q8 8 15 0' : 'M22 43h12'} fill="none" {...S} />
        </svg>
    );
}

/** Nghe chép: the tape the sentence is on. The reels turn when it is played. */
export function Cassette({ plays, className }: { plays: number; className?: string }) {
    return (
        <svg viewBox="0 0 260 128" aria-hidden className={className}>
            <rect x="6" y="6" width="248" height="116" rx="16" fill={GOLD} {...S} />
            <rect x="24" y="20" width="212" height="70" rx="10" fill={WHITE} {...S} />
            <path d="M40 34h180" fill="none" stroke={PINK} strokeWidth="6" strokeLinecap="round" />
            <rect x="62" y="44" width="136" height="38" rx="19" fill={INK} />
            {[82, 178].map((x) => (
                <motion.g key={`${x}-${plays}`} style={{ transformOrigin: `${x}px 63px` }} animate={plays > 0 ? { rotate: 1080 } : undefined} transition={{ duration: 5, ease: 'linear' }}>
                    <circle cx={x} cy="63" r="13" fill={WHITE} {...S} />
                    <path d={`M${x} 52v7M${x - 9} 69l6-4M${x + 9} 69l-6-4`} fill="none" {...S} />
                </motion.g>
            ))}
            <path d="M70 122l10-20h100l10 20" fill={PINK} {...S} />
        </svg>
    );
}

/** Nghe và bắt từ, Nghe và điền: a small radio. */
export function Radio({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 150 112" aria-hidden className={className}>
            <path d="M104 30L132 5" fill="none" {...S} strokeWidth={5} />
            <circle cx="133" cy="5" r="4" fill={PINK} {...S} strokeWidth={3} />
            <path d="M36 30q0-16 16-16h30q16 0 16 16" fill="none" {...S} strokeWidth={5} />
            <rect x="6" y="28" width="138" height="78" rx="16" fill={GOLD} {...S} />
            <circle cx="44" cy="67" r="25" fill={WHITE} {...S} />
            <circle cx="44" cy="67" r="11" fill={INK} />
            <rect x="82" y="42" width="48" height="20" rx="6" fill={LIME} {...S} />
            <path d="M104 43v18" fill="none" stroke={RED} strokeWidth="4" />
            <circle cx="92" cy="83" r="8" fill={PINK} {...S} />
            <circle cx="119" cy="83" r="8" fill={TEAL} {...S} />
        </svg>
    );
}

/** Nối chuỗi: the machine you play against. */
export function Robot({ thinking, className }: { thinking?: boolean; className?: string }) {
    return (
        <svg viewBox="0 0 100 100" aria-hidden className={className}>
            <path d="M50 22V10" fill="none" {...S} />
            <circle cx="50" cy="8" r="6" fill={thinking ? GOLD : PINK} {...S} />
            <path d="M6 48v18M94 48v18" fill="none" {...S} strokeWidth={8} />
            <rect x="14" y="22" width="72" height="60" rx="16" fill={VIOLET} {...S} />
            <rect x="24" y="34" width="52" height="26" rx="10" fill={INK} />
            {thinking ? <path d="M36 47h.1M50 47h.1M64 47h.1" stroke={LIME} strokeWidth="8" strokeLinecap="round" /> : <path d="M34 50q5-9 10 0M56 50q5-9 10 0" fill="none" stroke={LIME} strokeWidth="5" strokeLinecap="round" />}
            <path d="M40 71h20" fill="none" {...S} />
            <path d="M34 82v12M66 82v12" fill="none" {...S} strokeWidth={8} />
        </svg>
    );
}

/** Mưa từ: the roofs the words must not reach. Stretches to the width it is given. */
export function Roofs({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 400 64" preserveAspectRatio="xMidYMax slice" aria-hidden className={className}>
            <g {...S}>
                <rect x="-4" y="34" width="92" height="34" fill={GOLD} /><path d="M-8 34L42 8l50 26z" fill={RED} />
                <rect x="92" y="26" width="76" height="42" fill={PINK} /><path d="M86 26h88" fill="none" strokeWidth={8} />
                <rect x="172" y="38" width="86" height="30" fill={TEAL} /><path d="M166 38l49-24 49 24z" fill={VIOLET} />
                <rect x="262" y="22" width="60" height="46" fill={WHITE} /><path d="M256 22h72" fill="none" strokeWidth={8} />
                <rect x="326" y="36" width="82" height="32" fill={LIME} /><path d="M320 36l46-26 46 26z" fill={GOLD} />
                <path d="M34 46h14v18H34zM112 38h12v12h-12zM138 38h12v12h-12zM207 48h16v16h-16zM276 34h12v12h-12zM298 34h12v12h-12zM360 46h14v18h-14z" fill={INK} strokeWidth={0} />
            </g>
        </svg>
    );
}

export function CloudShape({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 110 58" aria-hidden className={`overflow-visible ${className ?? ''}`}>
            <path d="M26 52a18 18 0 0 1 1-36A27 27 0 0 1 78 18a17 17 0 1 1 5 34z" fill={WHITE} {...S} />
        </svg>
    );
}

/** The awning over the night market stall, as wide as the block it hangs from. */
export function Awning({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 360 40" preserveAspectRatio="none" aria-hidden className={className}>
            {Array.from({ length: 9 }, (_, i) => (
                <path key={i} d={`M${i * 40} -4h40v24a20 16 0 0 1 -40 0z`} fill={i % 2 ? WHITE : RED} stroke={INK} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
            ))}
        </svg>
    );
}
