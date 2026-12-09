import type { ReactNode } from 'react';
import type { Theme } from '../theme';

/**
 * Built-in artwork in the style of the videos: flat colour, a thick ink line, a hard shadow. Original drawings, no outside
 * license. A script asks for one by name (`KIỂU: tranh`, `CHỮ: cafe`); the names are listed in ARTWORK_NAMES, which the
 * script parsers (lexvid/script.py, dashboard script.ts) copy, and a test keeps the lists the same.
 * Each drawing is 400 x 400 and takes its colours from the theme, so it follows the look and the accent.
 */
type P = { C: Theme };
const W = 10; // line width in the 400 x 400 box

const line = (C: Theme) => ({ stroke: C.ink, strokeWidth: W, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const });
/** A hard shadow: the same shape moved down and right, in ink, drawn first */
const Shade = ({ children, C }: { children: ReactNode; C: Theme }) => (
    <g transform="translate(14 14)" fill={C.ink} stroke={C.ink} strokeWidth={W} strokeLinejoin="round">
        {children}
    </g>
);

const cafe = ({ C }: P) => (
    <g {...line(C)}>
        <Shade C={C}>
            <path d="M80 170h210v70a80 80 0 0 1-80 80h-50a80 80 0 0 1-80-80z" />
        </Shade>
        <ellipse cx="185" cy="335" rx="150" ry="26" fill={C.surface2} />
        <path d="M80 170h210v70a80 80 0 0 1-80 80h-50a80 80 0 0 1-80-80z" fill={C.surface} />
        <path d="M290 195h28a38 38 0 0 1 0 76h-36" fill="none" />
        <path d="M80 200h210" fill="none" />
        <path d="M80 200h210v30H80z" fill={C.lime} stroke="none" />
        <path d="M80 170h210M80 230h210" fill="none" />
        <path d="M140 130c-14-16 14-26 0-42M190 130c-14-16 14-26 0-42M240 130c-14-16 14-26 0-42" fill="none" />
    </g>
);

const laptop = ({ C }: P) => (
    <g {...line(C)}>
        <Shade C={C}>
            <rect x="70" y="90" width="260" height="170" rx="20" />
            <path d="M40 270h320l-20 40H60z" />
        </Shade>
        <rect x="70" y="90" width="260" height="170" rx="20" fill={C.surface} />
        <rect x="92" y="112" width="216" height="126" rx="8" fill={C.sky} />
        <path d="M118 150h110M118 180h150M118 210h80" fill="none" strokeWidth="8" />
        <path d="M40 270h320l-20 40H60z" fill={C.surface2} />
        <path d="M170 288h60" fill="none" />
    </g>
);

const phone = ({ C }: P) => (
    <g {...line(C)}>
        <Shade C={C}>
            <rect x="110" y="40" width="180" height="320" rx="34" />
        </Shade>
        <rect x="110" y="40" width="180" height="320" rx="34" fill={C.surface} />
        <path d="M175 62h50" fill="none" />
        <rect x="134" y="96" width="132" height="44" rx="22" fill={C.surface2} />
        <rect x="154" y="160" width="112" height="44" rx="22" fill={C.lime} />
        <rect x="134" y="224" width="100" height="44" rx="22" fill={C.surface2} />
        <circle cx="200" cy="322" r="14" fill="none" />
    </g>
);

const lich = ({ C }: P) => (
    <g {...line(C)}>
        <Shade C={C}>
            <rect x="60" y="80" width="280" height="260" rx="26" />
        </Shade>
        <rect x="60" y="80" width="280" height="260" rx="26" fill={C.surface} />
        <path d="M60 106a26 26 0 0 1 26-26h228a26 26 0 0 1 26 26v50H60z" fill={C.pink} />
        <path d="M60 156h280" fill="none" />
        <path d="M130 56v44M270 56v44" fill="none" />
        {[0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => <circle key={`${r}${c}`} cx={104 + c * 64} cy={192 + r * 36} r={r === 1 && c === 2 ? 0 : 7} fill={C.ink} stroke="none" />))}
        <circle cx={104 + 2 * 64} cy={192 + 36} r="19" fill={C.lime} />
    </g>
);

const dongHo = ({ C }: P) => (
    <g {...line(C)}>
        <Shade C={C}>
            <circle cx="200" cy="200" r="145" />
        </Shade>
        <circle cx="200" cy="200" r="145" fill={C.surface} />
        <circle cx="200" cy="200" r="110" fill={C.sky} />
        {[0, 90, 180, 270].map(a => (
            <path key={a} d="M200 108v22" fill="none" transform={`rotate(${a} 200 200)`} />
        ))}
        <path d="M200 200V130M200 200l52 30" fill="none" />
        <circle cx="200" cy="200" r="10" fill={C.ink} />
        <path d="M95 70l-30 24M305 70l30 24" fill="none" />
    </g>
);

const mayBay = ({ C }: P) => (
    <g {...line(C)}>
        <Shade C={C}>
            <path d="M40 200L360 60 270 340l-70-95z" />
        </Shade>
        <path d="M40 200L360 60 270 340l-70-95z" fill={C.surface} />
        <path d="M360 60L200 245l-12 80-34-100z" fill={C.sky} />
        <path d="M200 245L360 60" fill="none" />
        <path d="M40 330c40-10 50-40 40-70" fill="none" strokeDasharray="4 22" />
    </g>
);

const vali = ({ C }: P) => (
    <g {...line(C)}>
        <Shade C={C}>
            <rect x="70" y="120" width="260" height="210" rx="30" />
        </Shade>
        <path d="M150 120V86a16 16 0 0 1 16-16h68a16 16 0 0 1 16 16v34" fill="none" />
        <rect x="70" y="120" width="260" height="210" rx="30" fill={C.peach} />
        <path d="M140 120v210M260 120v210" fill="none" />
        <rect x="170" y="190" width="60" height="44" rx="10" fill={C.surface} />
        <circle cx="120" cy="352" r="12" fill={C.ink} />
        <circle cx="280" cy="352" r="12" fill={C.ink} />
    </g>
);

const tui = ({ C }: P) => (
    <g {...line(C)}>
        <Shade C={C}>
            <path d="M90 140h220l24 200H66z" />
        </Shade>
        <path d="M150 140v-24a50 50 0 0 1 100 0v24" fill="none" />
        <path d="M90 140h220l24 200H66z" fill={C.pink} />
        <circle cx="160" cy="190" r="9" fill={C.ink} />
        <circle cx="240" cy="190" r="9" fill={C.ink} />
        <path d="M150 262c20 24 80 24 100 0" fill="none" />
    </g>
);

const bongDen = ({ C }: P) => (
    <g {...line(C)}>
        <Shade C={C}>
            <path d="M200 50a110 110 0 0 0-62 200c14 10 18 24 18 40h88c0-16 4-30 18-40A110 110 0 0 0 200 50z" />
        </Shade>
        <path d="M200 50a110 110 0 0 0-62 200c14 10 18 24 18 40h88c0-16 4-30 18-40A110 110 0 0 0 200 50z" fill={C.lime} />
        <path d="M168 290h64M172 322h56" fill="none" />
        <path d="M200 340v10" fill="none" />
        <path d="M170 210l30-40 30 40" fill="none" />
        <path d="M40 130l-24-8M52 70l-18-16M360 130l24-8M348 70l18-16M200 14V0" fill="none" />
    </g>
);

const sach = ({ C }: P) => (
    <g {...line(C)}>
        <Shade C={C}>
            <path d="M200 100c-40-26-100-30-150-14v226c50-16 110-12 150 14 40-26 100-30 150-14V86c-50-16-110-12-150 14z" />
        </Shade>
        <path d="M200 100c-40-26-100-30-150-14v226c50-16 110-12 150 14z" fill={C.sky} />
        <path d="M200 100c40-26 100-30 150-14v226c-50-16-110-12-150 14z" fill={C.surface} />
        <path d="M200 100v226" fill="none" />
        <path d="M80 140c30-6 62-4 90 8M80 180c30-6 62-4 90 8M230 148c28-12 60-14 90-8M230 188c28-12 60-14 90-8" fill="none" strokeWidth="8" />
    </g>
);

const thu = ({ C }: P) => (
    <g {...line(C)}>
        <Shade C={C}>
            <rect x="50" y="100" width="300" height="210" rx="22" />
        </Shade>
        <rect x="50" y="100" width="300" height="210" rx="22" fill={C.surface} />
        <path d="M54 118l146 110 146-110" fill={C.lime} />
        <path d="M54 296l108-94M346 296L238 202" fill="none" />
    </g>
);

const xe = ({ C }: P) => (
    <g {...line(C)}>
        <Shade C={C}>
            <path d="M40 250l20-76a36 36 0 0 1 34-26h200a36 36 0 0 1 34 26l20 76v50H40z" />
        </Shade>
        <path d="M40 250l20-76a36 36 0 0 1 34-26h200a36 36 0 0 1 34 26l20 76v50H40z" fill={C.peach} />
        <path d="M82 232l14-60h90v60zM214 232v-60h90l14 60z" fill={C.sky} />
        <circle cx="106" cy="300" r="34" fill={C.ink} />
        <circle cx="294" cy="300" r="34" fill={C.ink} />
        <circle cx="106" cy="300" r="12" fill={C.surface} stroke="none" />
        <circle cx="294" cy="300" r="12" fill={C.surface} stroke="none" />
        <rect x="334" y="250" width="26" height="20" rx="6" fill={C.lime} />
    </g>
);

const nha = ({ C }: P) => (
    <g {...line(C)}>
        <Shade C={C}>
            <path d="M70 190v150h260V190L200 70z" />
        </Shade>
        <path d="M70 190v150h260V190z" fill={C.surface} />
        <path d="M40 200L200 60l160 140z" fill={C.pink} />
        <rect x="170" y="250" width="60" height="90" rx="10" fill={C.peach} />
        <rect x="96" y="226" width="48" height="48" rx="8" fill={C.sky} />
        <rect x="256" y="226" width="48" height="48" rx="8" fill={C.sky} />
        <path d="M290 100V56h34v74" fill="none" />
    </g>
);

const mua = ({ C }: P) => (
    <g {...line(C)}>
        <Shade C={C}>
            <path d="M110 220a60 60 0 0 1 8-120 80 80 0 0 1 150 20 52 52 0 0 1-4 100z" />
        </Shade>
        <path d="M110 220a60 60 0 0 1 8-120 80 80 0 0 1 150 20 52 52 0 0 1-4 100z" fill={C.sky} />
        <path d="M120 260l-14 40M190 260l-14 40M260 260l-14 40M155 310l-12 36M225 310l-12 36" fill="none" />
    </g>
);

const hoiThoai = ({ C }: P) => (
    <g {...line(C)}>
        <Shade C={C}>
            <path d="M50 70h200a24 24 0 0 1 24 24v90a24 24 0 0 1-24 24H130l-46 40v-40H50a24 24 0 0 1-24-24V94a24 24 0 0 1 24-24z" />
        </Shade>
        <path d="M50 70h200a24 24 0 0 1 24 24v90a24 24 0 0 1-24 24H130l-46 40v-40H50a24 24 0 0 1-24-24V94a24 24 0 0 1 24-24z" fill={C.surface} />
        <path d="M70 110h160M70 148h100" fill="none" strokeWidth="8" />
        <path d="M200 250h120a24 24 0 0 1 24 24v60a24 24 0 0 1-24 24h-10v36l-44-36h-66a24 24 0 0 1-24-24v-60a24 24 0 0 1 24-24z" fill={C.lime} transform="translate(30 -40)" />
    </g>
);

const micro = ({ C }: P) => (
    <g {...line(C)}>
        <Shade C={C}>
            <rect x="140" y="40" width="120" height="200" rx="60" />
        </Shade>
        <rect x="140" y="40" width="120" height="200" rx="60" fill={C.peach} />
        <path d="M140 110h120M140 150h120" fill="none" strokeWidth="8" />
        <path d="M100 190a100 100 0 0 0 200 0" fill="none" />
        <path d="M200 290v50M140 346h120" fill="none" />
    </g>
);

const kinhLup = ({ C }: P) => (
    <g {...line(C)}>
        <Shade C={C}>
            <circle cx="170" cy="170" r="110" />
        </Shade>
        <circle cx="170" cy="170" r="110" fill={C.sky} />
        <path d="M120 130a64 64 0 0 1 54-30" fill="none" strokeWidth="8" stroke={C.surface} />
        <path d="M252 252l102 102" strokeWidth="30" fill="none" />
        <path d="M252 252l102 102" strokeWidth="10" fill="none" stroke={C.lime} />
    </g>
);

const tick = ({ C }: P) => (
    <g {...line(C)}>
        <Shade C={C}>
            <circle cx="200" cy="200" r="150" />
        </Shade>
        <circle cx="200" cy="200" r="150" fill={C.lime} />
        <path d="M120 205l55 55 105-120" fill="none" strokeWidth="26" />
    </g>
);

/** id → drawing and the label shown in lists. Keep the ids in step with ARTWORK_NAMES in lexvid/script.py and apps/dashboard/app/lib/script.ts. */
export const ARTWORK: Record<string, { label: string; draw: (p: P) => ReactNode }> = {
    cafe: { label: 'Cốc cà phê', draw: cafe },
    laptop: { label: 'Máy tính', draw: laptop },
    phone: { label: 'Điện thoại', draw: phone },
    lich: { label: 'Lịch', draw: lich },
    'dong-ho': { label: 'Đồng hồ', draw: dongHo },
    'may-bay': { label: 'Máy bay giấy', draw: mayBay },
    vali: { label: 'Vali', draw: vali },
    tui: { label: 'Túi mua sắm', draw: tui },
    'bong-den': { label: 'Bóng đèn', draw: bongDen },
    sach: { label: 'Sách', draw: sach },
    thu: { label: 'Thư', draw: thu },
    xe: { label: 'Xe hơi', draw: xe },
    nha: { label: 'Nhà', draw: nha },
    mua: { label: 'Mưa', draw: mua },
    'hoi-thoai': { label: 'Hội thoại', draw: hoiThoai },
    micro: { label: 'Micro', draw: micro },
    'kinh-lup': { label: 'Kính lúp', draw: kinhLup },
    tick: { label: 'Dấu tick', draw: tick },
};

export const ARTWORK_NAMES = Object.keys(ARTWORK);

/** One drawing at a given size (px), ready to place anywhere */
export function Art({ name, size, C }: { name: string; size: number; C: Theme }) {
    const a = ARTWORK[name];
    if (!a) return null;
    return (
        <svg width={size} height={size} viewBox="0 0 400 400" style={{ overflow: 'visible' }}>
            {a.draw({ C })}
        </svg>
    );
}
