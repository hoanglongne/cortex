/**
 * Lexica's art set (issue #217, direction C "Huy hiệu và họa tiết"): flat
 * shapes, thick ink outline, a hard offset shadow, a slight sticker tilt and
 * a few sparkles. No characters. Drawn as inline SVG so it scales and needs
 * no network. The canvas these come from: "Lexica art directions" (C, C2, C3).
 */
import type { ReactNode } from 'react';

const INK = '#0B0B0D';
const C = { lime: '#C6F432', violet: '#A98BFF', yellow: '#F2C230', pink: '#FF7BA0', teal: '#3FD0C9', cream: '#F5F2E9', grey: '#6A6A74' } as const;

const BURST12 =
    'M60 12 L71.6 24.5 L88 19.5 L91.8 36.2 L108.5 40 L103.5 56.4 L116 68 L103.5 79.6 L108.5 96 L91.8 99.8 L88 116.5 L71.6 111.5 L60 124 L48.4 111.5 L32 116.5 L28.2 99.8 L11.5 96 L16.5 79.6 L4 68 L16.5 56.4 L11.5 40 L28.2 36.2 L32 19.5 L48.4 24.5 Z';
const BURST16 =
    'M60 10 L69.2 21.9 L82.2 14.4 L86.1 28.9 L101 27 L99.1 41.9 L113.6 45.8 L106.1 58.8 L118 68 L106.1 77.2 L113.6 90.2 L99.1 94.1 L101 109 L86.1 107.1 L82.2 121.6 L69.2 114.1 L60 126 L50.8 114.1 L37.8 121.6 L33.9 107.1 L19 109 L20.9 94.1 L6.4 90.2 L13.9 77.2 L2 68 L13.9 58.8 L6.4 45.8 L20.9 41.9 L19 27 L33.9 28.9 L37.8 14.4 L50.8 21.9 Z';
const HEX = 'M60 18 L105 44 L105 96 L60 122 L15 96 L15 44 Z';

/** A word card (68×96 box) at any place and size, with its hard shadow. */
function Card({ x, y, w, h, color, shadow = true, children }: { x: number; y: number; w: number; h: number; color: string; shadow?: boolean; children?: ReactNode }) {
    const body = (fill: string, dx = 0, dy = 0, outline = true) => (
        <svg x={x + dx} y={y + dy} width={w} height={h} viewBox="0 0 68 96" overflow="visible">
            <path d="M12 3 L48 3 L65 20 L65 84 Q65 93 56 93 L12 93 Q3 93 3 84 L3 12 Q3 3 12 3 Z" fill={fill} stroke={outline ? INK : 'none'} strokeWidth="5" strokeLinejoin="round" />
            {outline && (
                <>
                    <path d="M48 3 L65 20 L48 20 Z" fill="#FFFFFF" fillOpacity="0.5" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
                    <path d="M14 66 L50 66 M14 77 L38 77" stroke={INK} strokeOpacity="0.35" strokeWidth="5" strokeLinecap="round" />
                </>
            )}
            {children}
        </svg>
    );
    return (
        <>
            {shadow && body('#000', w * 0.06, h * 0.05, false)}
            {body(color)}
        </>
    );
}

function Flame({ x, y, w, h, color, shadow = false }: { x: number; y: number; w: number; h: number; color: string; shadow?: boolean }) {
    const d = 'M60 8 C66 30 92 44 92 78 C92 104 78 128 60 128 C42 128 28 104 28 78 C28 62 36 54 42 46 C44 58 50 62 54 62 C50 40 52 24 60 8 Z';
    return (
        <>
            {shadow && (
                <svg x={x + 4} y={y + 5} width={w} height={h} viewBox="0 0 120 140" overflow="visible">
                    <path d={d} fill="#000" />
                </svg>
            )}
            <svg x={x} y={y} width={w} height={h} viewBox="0 0 120 140" overflow="visible">
                <path d={d} fill={color} stroke={INK} strokeWidth="6" strokeLinejoin="round" />
                <path d="M60 56 C64 70 78 78 78 94 C78 108 70 116 60 116 C50 116 42 108 42 94 C42 86 46 82 50 78 C52 86 56 88 58 88 C56 76 56 66 60 56 Z" fill="#FFFFFF" fillOpacity="0.4" />
            </svg>
        </>
    );
}

function Spark({ x, y, s, color }: { x: number; y: number; s: number; color: string }) {
    return (
        <svg x={x} y={y} width={s} height={s} viewBox="-10 -10 20 20" overflow="visible">
            <path d="M0 -9 L2.1 -2.1 L9 0 L2.1 2.1 L0 9 L-2.1 2.1 L-9 0 L-2.1 -2.1 Z" fill={color} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
    );
}

/** The black pill with the number under a badge. */
function Pill({ text, y = 112, w = 44 }: { text: string; y?: number; w?: number }) {
    return (
        <>
            <rect x={60 - w / 2} y={y} width={w} height="24" rx="12" fill={INK} stroke={C.cream} strokeWidth="2" />
            <text x="60" y={y + 18} textAnchor="middle" fontWeight="700" fontSize="16" fill={C.cream}>
                {text}
            </text>
        </>
    );
}

function Shadowed({ d, fill, sw = 5 }: { d: string; fill: string; sw?: number }) {
    return (
        <>
            <path d={d} fill="#000" transform="translate(4 5)" />
            <path d={d} fill={fill} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        </>
    );
}

type ArtProps = { className?: string; label?: string };
const svgProps = (label: string | undefined, viewBox: string, className = '') =>
    label ? { viewBox, className: `font-display ${className}`, role: 'img' as const, 'aria-label': label } : { viewBox, className: `font-display ${className}`, 'aria-hidden': true as const };

/** A streak milestone badge; the bigger the streak, the heavier the badge (3, 7, 14, 30, 100). */
export function StreakBadge({ days, className = 'w-28 h-32', label }: { days: number } & ArtProps) {
    const p = svgProps(label ?? `Chuỗi ${days} ngày`, '0 0 120 140', className);
    if (days >= 100)
        return (
            <svg {...p}>
                <g transform="translate(0 6)">
                    <Shadowed d={BURST16} fill={C.violet} />
                    <circle cx="60" cy="68" r="34" fill="var(--color-bg)" stroke={INK} strokeWidth="4" />
                    <Flame x={38} y={38} w={44} h={52} color={C.lime} />
                </g>
                <path d="M38 22 L44 4 L54 16 L60 0 L66 16 L76 4 L82 22 Z" fill={C.yellow} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
                <Spark x={100} y={4} s={18} color={C.yellow} />
                <Spark x={2} y={100} s={16} color={C.teal} />
                <Pill text={String(days)} y={106} w={52} />
            </svg>
        );
    if (days >= 30)
        return (
            <svg {...p}>
                <Shadowed d="M60 8 L102 20 L102 62 C102 92 82 112 60 124 C38 112 18 92 18 62 L18 20 Z" fill={C.pink} />
                <Flame x={36} y={22} w={48} h={58} color={C.yellow} />
                <path d="M4 84 L116 84 L108 96 L116 108 L4 108 L12 96 Z" fill={INK} />
                <path d="M2 80 L118 80 L110 92 L118 104 L2 104 L10 92 Z" fill={C.lime} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
                <text x="60" y="98" textAnchor="middle" fontWeight="700" fontSize="14" fill={INK} letterSpacing="1">
                    {days} NGÀY
                </text>
            </svg>
        );
    if (days >= 14)
        return (
            <svg {...p}>
                <g transform="rotate(8 60 68)">
                    <Shadowed d={BURST12} fill={C.yellow} />
                </g>
                <Flame x={32} y={28} w={56} h={66} color={C.pink} />
                <Pill text={String(days)} y={106} />
            </svg>
        );
    if (days >= 7)
        return (
            <svg {...p}>
                <path d="M42 104 L34 136 L46 128 L52 138 L58 108 Z M78 104 L86 136 L74 128 L68 138 L62 108 Z" fill={C.pink} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
                <circle cx="64" cy="73" r="50" fill="#000" />
                <circle cx="60" cy="68" r="50" fill={C.teal} stroke={INK} strokeWidth="5" />
                <circle cx="60" cy="68" r="38" fill="var(--color-bg)" stroke={INK} strokeWidth="4" />
                <Flame x={34} y={32} w={52} h={62} color={C.lime} />
                <Pill text={String(days)} y={104} />
            </svg>
        );
    return (
        <svg {...p}>
            <g transform="rotate(-7 60 70)">
                <Flame x={0} y={0} w={120} h={140} color={C.lime} shadow />
            </g>
            <Spark x={90} y={10} s={20} color={C.yellow} />
            <Pill text={String(days)} />
        </svg>
    );
}

/** A word-count milestone badge: one card, two, three, a plate, a burst (10, 50, 100, 500, 1000). */
export function WordBadge({ words, className = 'w-28 h-32', label }: { words: number } & ArtProps) {
    const p = svgProps(label ?? `${words} từ`, '0 0 120 140', className);
    const pill = <Pill text={String(words)} y={words >= 500 ? 108 : 112} w={words >= 1000 ? 60 : words >= 100 ? 52 : 44} />;
    if (words >= 1000)
        return (
            <svg {...p}>
                <g transform="rotate(-6 60 68)">
                    <Shadowed d={BURST16} fill={C.violet} />
                </g>
                <g transform="rotate(16 60 96)">
                    <Card x={42} y={32} w={40} h={56} color={C.teal} shadow={false} />
                </g>
                <g transform="rotate(-16 60 96)">
                    <Card x={38} y={32} w={40} h={56} color={C.pink} shadow={false} />
                </g>
                <Card x={40} y={28} w={40} h={56} color={C.yellow} shadow={false} />
                <Spark x={98} y={0} s={20} color={C.lime} />
                {pill}
            </svg>
        );
    if (words >= 500)
        return (
            <svg {...p}>
                <Shadowed d={HEX} fill={C.pink} />
                <path d="M60 30 L94 50 L94 90 L60 110 L26 90 L26 50 Z" fill="none" stroke={INK} strokeWidth="3" strokeDasharray="4 5" />
                <g transform="rotate(10 60 70)">
                    <Card x={44} y={36} w={36} h={50} color={C.cream} shadow={false} />
                </g>
                <g transform="rotate(-8 60 70)">
                    <Card x={40} y={38} w={36} h={50} color={C.violet} shadow={false} />
                </g>
                <Spark x={94} y={8} s={18} color={C.lime} />
                {pill}
            </svg>
        );
    if (words >= 100)
        return (
            <svg {...p}>
                <g transform="rotate(20 60 104)">
                    <Card x={28} y={10} w={60} h={84} color={C.pink} />
                </g>
                <g transform="rotate(-20 60 104)">
                    <Card x={28} y={10} w={60} h={84} color={C.teal} />
                </g>
                <Card x={28} y={6} w={60} h={84} color={C.yellow} />
                <Spark x={44} y={22} s={28} color={C.cream} />
                {pill}
            </svg>
        );
    if (words >= 50)
        return (
            <svg {...p}>
                <g transform="rotate(12 60 100)">
                    <Card x={26} y={10} w={64} h={90} color={C.teal} />
                </g>
                <g transform="rotate(-10 60 100)">
                    <Card x={26} y={10} w={64} h={90} color={C.lime} />
                </g>
                {pill}
            </svg>
        );
    return (
        <svg {...p}>
            <g transform="rotate(-8 60 64)">
                <Card x={26} y={12} w={68} h={96} color={C.lime} />
                <text x="56" y="62" textAnchor="middle" fontWeight="700" fontSize="30" fill={INK}>
                    Aa
                </text>
            </g>
            {pill}
        </svg>
    );
}

/** A badge not earned yet: a dashed outline with a lock and how far it is. */
export function LockedBadge({ hint, className = 'w-28 h-32', label }: { hint?: string } & ArtProps) {
    return (
        <svg {...svgProps(label, '0 0 120 140', className)}>
            <circle cx="60" cy="64" r="46" fill="none" stroke="var(--color-line-strong, #4A4A52)" strokeWidth="4" strokeDasharray="7 7" />
            <rect x="46" y="60" width="28" height="22" rx="5" fill="var(--color-line-strong, #4A4A52)" />
            <path d="M51 60 L51 53 C51 42 69 42 69 53 L69 60" fill="none" stroke="var(--color-line-strong, #4A4A52)" strokeWidth="5" />
            {hint && (
                <text x="60" y="132" textAnchor="middle" fontWeight="600" fontSize="15" fill="var(--color-muted, #A9A9B3)">
                    {hint}
                </text>
            )}
        </svg>
    );
}

/** Empty list: three cards fanned out, the front one asks "?". */
export function FanCards({ className = 'h-28 w-44', label }: ArtProps) {
    return (
        <svg {...svgProps(label, '0 0 220 140', className)}>
            <Spark x={18} y={18} s={20} color={C.yellow} />
            <Spark x={186} y={40} s={16} color={C.pink} />
            <g transform="rotate(-16 110 130)">
                <Card x={76} y={12} w={64} h={90} color={C.teal} />
            </g>
            <g transform="rotate(16 110 130)">
                <Card x={76} y={12} w={64} h={90} color={C.pink} />
            </g>
            <Card x={78} y={8} w={64} h={90} color={C.lime} />
            <text x="108" y="62" textAnchor="middle" fontWeight="700" fontSize="40" fill={INK}>
                ?
            </text>
        </svg>
    );
}

/** No study buddy yet: one card and a dashed place with a plus. */
export function BuddyEmpty({ className = 'h-28 w-44', label }: ArtProps) {
    return (
        <svg {...svgProps(label, '0 0 200 130', className)}>
            <g transform="rotate(-8 70 70)">
                <Card x={40} y={16} w={60} h={86} color={C.lime} />
            </g>
            <g transform="rotate(8 130 70)">
                <rect x="102" y="16" width="60" height="86" rx="10" fill="none" stroke={C.grey} strokeWidth="4" strokeDasharray="8 7" />
                <path d="M132 46 L132 72 M119 59 L145 59" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
            </g>
            <Spark x={176} y={10} s={16} color={C.pink} />
        </svg>
    );
}

/** Everything reviewed: a stamp with a check over a stack of cards. */
export function ReviewDone({ className = 'h-28 w-44', label }: ArtProps) {
    return (
        <svg {...svgProps(label, '0 0 200 130', className)}>
            <g transform="rotate(-12 100 120)">
                <Card x={70} y={20} w={56} h={80} color={C.teal} shadow={false} />
            </g>
            <g transform="rotate(10 100 120)">
                <Card x={74} y={20} w={56} h={80} color={C.pink} shadow={false} />
            </g>
            <circle cx="104" cy="69" r="38" fill="#000" />
            <circle cx="100" cy="64" r="38" fill={C.lime} stroke={INK} strokeWidth="5" />
            <circle cx="100" cy="64" r="29" fill="none" stroke={INK} strokeWidth="3" strokeDasharray="5 5" />
            <path d="M84 64 L96 76 L118 52" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            <Spark x={30} y={18} s={18} color={C.yellow} />
            <Spark x={156} y={92} s={14} color={C.violet} />
        </svg>
    );
}

/** Nothing found: a magnifier over a dashed card. */
export function NotFound({ className = 'h-28 w-44', label }: ArtProps) {
    return (
        <svg {...svgProps(label, '0 0 200 130', className)}>
            <g transform="rotate(-6 80 66)">
                <rect x="46" y="16" width="64" height="90" rx="10" fill="none" stroke={C.grey} strokeWidth="4" strokeDasharray="8 7" />
            </g>
            <path d="M126 86 L156 116" stroke={INK} strokeWidth="16" strokeLinecap="round" />
            <path d="M126 86 L156 116" stroke={C.pink} strokeWidth="8" strokeLinecap="round" />
            <circle cx="110" cy="66" r="32" fill="#000" />
            <circle cx="106" cy="61" r="32" fill={C.teal} stroke={INK} strokeWidth="5" />
            <circle cx="106" cy="61" r="22" fill={C.cream} stroke={INK} strokeWidth="4" />
            <text x="106" y="70" textAnchor="middle" fontWeight="700" fontSize="24" fill={INK}>
                ?
            </text>
        </svg>
    );
}

/** A feature opens (tier 1): a gift box pops its lid and a card flies out. */
export function GiftOpen({ className = 'h-20 w-28', label }: ArtProps) {
    return (
        <svg {...svgProps(label, '0 0 220 150', className)}>
            <path d="M110 20 L110 6 M80 26 L70 14 M140 26 L150 14 M60 46 L46 40 M160 46 L174 40" stroke={C.yellow} strokeWidth="5" strokeLinecap="round" />
            <g transform="rotate(10 110 60)">
                <Card x={88} y={16} w={44} h={62} color={C.lime} shadow={false} />
            </g>
            <rect x="64" y="83" width="100" height="60" rx="6" fill="#000" />
            <rect x="60" y="78" width="100" height="60" rx="6" fill={C.pink} stroke={INK} strokeWidth="5" />
            <rect x="102" y="78" width="16" height="60" fill={C.yellow} stroke={INK} strokeWidth="4" />
            <g transform="rotate(-20 56 70)">
                <rect x="52" y="56" width="112" height="22" rx="5" fill={C.pink} stroke={INK} strokeWidth="5" />
                <rect x="100" y="56" width="16" height="22" fill={C.yellow} stroke={INK} strokeWidth="4" />
            </g>
            <Spark x={168} y={66} s={22} color={C.teal} />
        </svg>
    );
}

/** A feature opens (tier 2): an open padlock with sparkles. */
export function Unlocked({ className = 'h-20 w-28', label }: ArtProps) {
    return (
        <svg {...svgProps(label, '0 0 220 150', className)}>
            <path d="M130 70 L130 44 C130 18 92 16 90 38" fill="none" stroke={INK} strokeWidth="18" strokeLinecap="round" />
            <path d="M130 70 L130 44 C130 18 92 16 90 38" fill="none" stroke={C.teal} strokeWidth="8" strokeLinecap="round" />
            <rect x="76" y="71" width="80" height="66" rx="14" fill="#000" />
            <rect x="72" y="66" width="80" height="66" rx="14" fill={C.violet} stroke={INK} strokeWidth="5" />
            <circle cx="112" cy="92" r="9" fill={INK} />
            <rect x="108" y="96" width="8" height="18" rx="3" fill={INK} />
            <Spark x={40} y={30} s={24} color={C.yellow} />
            <Spark x={160} y={22} s={18} color={C.lime} />
        </svg>
    );
}

export type NavTab = 'home' | 'practice' | 'words' | 'me';
const TAB_COLOR: Record<NavTab, string> = { home: C.lime, practice: C.yellow, words: C.violet, me: C.pink };
export const navTabColor = (t: NavTab) => TAB_COLOR[t];

/** The bottom bar's icons: an outline when idle, filled in the tab's own colour with a hard shadow when open. */
export function NavIcon({ tab, active, className = 'w-7 h-7' }: { tab: NavTab; active: boolean; className?: string }) {
    const line = active ? INK : 'currentColor';
    const fill = active ? TAB_COLOR[tab] : 'none';
    const sw = 3.5;
    return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden>
            {tab === 'home' && (
                <>
                    <path d="M24 4 L24 9 M24 39 L24 44 M4 24 L9 24 M39 24 L44 24 M10 10 L13.5 13.5 M34.5 34.5 L38 38 M38 10 L34.5 13.5 M13.5 34.5 L10 38" stroke={active ? INK : 'currentColor'} strokeWidth={active ? 4 : sw} strokeLinecap="round" />
                    {active && <circle cx="25.5" cy="25.5" r="11" fill="#000" />}
                    <circle cx="24" cy="24" r="11" fill={fill} stroke={line} strokeWidth={sw} />
                </>
            )}
            {tab === 'practice' && (
                <>
                    {active && <path d="M28.5 5.5 L11.5 28.5 L24.5 28.5 L21.5 45.5 L39.5 20.5 L26.5 20.5 Z" fill="#000" />}
                    <path d="M27 4 L10 27 L23 27 L20 44 L38 19 L25 19 Z" fill={fill} stroke={line} strokeWidth={sw} strokeLinejoin="round" />
                </>
            )}
            {tab === 'words' && (
                <>
                    <rect x="17" y="6" width="22" height="30" rx="4" fill={active ? C.teal : 'none'} stroke={line} strokeWidth={sw} transform="rotate(10 28 21)" />
                    {active && <rect x="10.5" y="12.5" width="22" height="30" rx="4" fill="#000" />}
                    <rect x="9" y="11" width="22" height="30" rx="4" fill={active ? fill : 'var(--color-bg)'} stroke={line} strokeWidth={sw} />
                </>
            )}
            {tab === 'me' && (
                <>
                    {active && <circle cx="25.5" cy="25.5" r="18" fill="#000" />}
                    <circle cx="24" cy="24" r="18" fill={fill} stroke={line} strokeWidth={sw} />
                    <circle cx="18" cy="21" r="2.5" fill={line} />
                    <circle cx="30" cy="21" r="2.5" fill={line} />
                    <path d="M17 29 Q24 35 31 29" fill="none" stroke={line} strokeWidth={sw} strokeLinecap="round" />
                </>
            )}
        </svg>
    );
}
