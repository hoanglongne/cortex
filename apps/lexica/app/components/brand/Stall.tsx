const INK = '#16150F';
const WHITE = '#FFFFFF';
const RED = '#FF6B57';
const GOLD = '#F2C230';
const TEAL = '#3FD0C9';
const WOOD = '#C98B4B';
const S = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

function Awning({ x, y, w, n }: { x: number; y: number; w: number; n: number }) {
    const step = w / n;
    return (
        <g {...S}>
            {Array.from({ length: n }, (_, i) => (
                <path key={i} d={`M${x + i * step} ${y}h${step}v16a${step / 2} 8 0 0 1 -${step} 0z`} fill={i % 2 ? WHITE : RED} />
            ))}
        </g>
    );
}

const Lantern = ({ x, y }: { x: number; y: number }) => (
    <g {...S}>
        <path d={`M${x} ${y}v6M${x} ${y + 22}v5`} fill="none" />
        <ellipse cx={x} cy={y + 14} rx="8" ry="9" fill={GOLD} />
    </g>
);

/** Word cards lying on the counter. */
const Cards = ({ x, y, n }: { x: number; y: number; n: number }) => (
    <g {...S}>
        {Array.from({ length: n }, (_, i) => (
            <rect key={i} x={x + i * 22} y={y} width="15" height="19" rx="3" fill={[TEAL, GOLD, '#FF7BA0', '#A98BFF', '#7BD389'][i % 5]} transform={`rotate(${[-6, 4, -3, 5, -4][i % 5]} ${x + i * 22 + 7} ${y + 10})`} />
        ))}
    </g>
);

const Counter = ({ x, y, w, h = 32 }: { x: number; y: number; w: number; h?: number }) => (
    <g {...S}>
        <rect x={x} y={y} width={w} height={h} rx="4" fill={WOOD} />
        <path d={`M${x} ${y + 10}h${w}`} fill="none" />
    </g>
);

/** The learner's stall in Chợ Đêm, one drawing per size (STALLS in lib/games/market.ts). Decorative. */
export default function Stall({ size, className }: { size: number; className?: string }) {
    return (
        <svg viewBox="0 0 200 140" className={className} aria-hidden data-testid={`stall-${size}`}>
            <path d="M6 132h188" fill="none" {...S} />
            {size <= 0 && (
                <g {...S}>
                    {/* A shoulder pole and two baskets */}
                    <path d="M28 50q72-22 144 0" fill="none" strokeWidth={5} />
                    <path d="M44 47l-20 45M44 47l20 45M156 47l-20 45M156 47l20 45" fill="none" />
                    <Cards x={27} y={78} n={2} />
                    <Cards x={139} y={78} n={2} />
                    <path d="M18 94h52l-8 34H26zM130 94h52l-8 34h-36z" fill={WOOD} />
                </g>
            )}
            {size === 1 && (
                <g {...S}>
                    {/* A push cart under an umbrella */}
                    <path d="M100 76V26" fill="none" />
                    <path d="M46 40q54-44 108 0z" fill={RED} />
                    <path d="M82 40q18-40 36 0z" fill={WHITE} />
                    <Cards x={56} y={62} n={4} />
                    <path d="M154 86l26-10" fill="none" strokeWidth={5} />
                    <Counter x={44} y={80} w={112} h={30} />
                    <circle cx="68" cy="118" r="13" fill={WHITE} />
                    <circle cx="132" cy="118" r="13" fill={WHITE} />
                    <path d="M68 118h.1M132 118h.1" strokeWidth={6} />
                </g>
            )}
            {(size === 2 || size === 3) && (
                <g {...S}>
                    <path d="M36 50v82M164 50v82" fill="none" strokeWidth={5} />
                    <Cards x={48} y={74} n={5} />
                    <Counter x={28} y={92} w={144} h={40} />
                    <Awning x={22} y={30} w={156} n={6} />
                    {size === 3 && (
                        <>
                            <Lantern x={44} y={48} />
                            <Lantern x={156} y={48} />
                            <rect x="62" y="8" width="76" height="22" rx="5" fill={GOLD} />
                            <path d="M76 19h48" fill="none" strokeWidth={4} />
                        </>
                    )}
                </g>
            )}
            {size >= 4 && (
                <g {...S}>
                    {/* A shop; the last one has a second floor and flags */}
                    {size >= 5 && (
                        <>
                            <rect x="38" y="10" width="124" height="44" rx="4" fill={TEAL} />
                            <rect x="54" y="20" width="22" height="22" rx="3" fill={GOLD} />
                            <rect x="89" y="20" width="22" height="22" rx="3" fill={GOLD} />
                            <rect x="124" y="20" width="22" height="22" rx="3" fill={GOLD} />
                            <path d="M38 10l-8-6M162 10l8-6" fill="none" />
                        </>
                    )}
                    <rect x="26" y="52" width="148" height="80" rx="4" fill={size >= 5 ? '#FF7BA0' : TEAL} />
                    {size === 4 && (
                        <>
                            <rect x="56" y="22" width="88" height="24" rx="5" fill={GOLD} />
                            <path d="M72 34h56" fill="none" strokeWidth={4} />
                        </>
                    )}
                    <rect x="126" y="86" width="32" height="46" rx="3" fill={WOOD} />
                    <path d="M133 110h.1" strokeWidth={5} />
                    <rect x="38" y="80" width="76" height="34" rx="3" fill={WHITE} />
                    <Cards x={46} y={88} n={3} />
                    <Awning x={20} y={52} w={160} n={8} />
                    <Lantern x={120} y={70} />
                    {size >= 5 && <Lantern x={166} y={70} />}
                </g>
            )}
        </svg>
    );
}
