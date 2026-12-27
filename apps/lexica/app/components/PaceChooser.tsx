'use client';

import { clampPace, PACE_MAX, PACE_PRESETS, projection, sessionMinutes } from '../lib/journey/pace';

const W = 320;
const H = 112;
const PAD = { l: 6, r: 10, t: 22, b: 24 };
/** The vertical axis never moves, so 5 words a day looks low and 40 looks high. */
const AXIS_MAX = PACE_MAX * 30;
const INK = '#16150F';
const MILESTONES = [7, 14, 30];

const x = (day: number) => PAD.l + ((day - 1) / 29) * (W - PAD.l - PAD.r);
const y = (words: number) => H - PAD.b - (words / AXIS_MAX) * (H - PAD.t - PAD.b);
const line = (pace: number, max: number) => projection(pace).map((v, i) => `${i ? 'L' : 'M'}${x(i + 1)},${y(Math.min(max, v))}`).join(' ');

/**
 * Pick any number of new words per day and see the next 30 days: the line is
 * the words learned so far, the dashed one is where the current pace would be.
 * `available`: new words the branch still has; the promise never goes past it.
 */
export default function PaceChooser({ value, onChange, compareTo, available = Infinity }: { value: number; onChange: (n: number) => void; compareTo?: number; available?: number }) {
    const total = Math.min(value * 30, available);
    const lastDay = Math.max(1, Math.ceil(available / value));

    return (
        <div className="space-y-3" data-testid="pace-chooser">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                    <Step label="Bớt một từ" onClick={() => onChange(clampPace(value - 1))}>−</Step>
                    <span data-testid="pace-value" className="min-w-[2.2ch] text-center text-[44px] font-extrabold leading-none tracking-[-0.05em] text-ink tabular-nums">
                        {value}
                    </span>
                    <Step label="Thêm một từ" onClick={() => onChange(clampPace(value + 1))}>+</Step>
                </div>
                <p className="text-right text-sm font-bold leading-snug text-ink">
                    <span className="block whitespace-nowrap">từ mới mỗi ngày</span>
                    <span className="block whitespace-nowrap font-medium text-muted">khoảng {sessionMinutes(value)} phút</span>
                </p>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
                {PACE_PRESETS.map((n) => (
                    <button key={n} type="button" onClick={() => onChange(n)} aria-pressed={value === n} className={`lx-press h-11 rounded-xl border-2 border-[var(--outline)] font-extrabold ${value === n ? 'bg-ink text-bg' : 'bg-surface text-ink'}`}>
                        {n}
                    </button>
                ))}
            </div>
            <div className="lx-hard rounded-[22px] p-4 text-[var(--on-block)]" style={{ background: 'var(--topic-life)' }}>
                <p data-testid="path-promise" className="flex items-baseline gap-2">
                    <span className="text-sm font-bold">Sau 30 ngày</span>
                    <span className="ml-auto whitespace-nowrap text-[30px] font-extrabold leading-none tracking-[-0.04em]">{total} từ</span>
                </p>
                <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 w-full overflow-visible" role="img" aria-label={`Sau 30 ngày khoảng ${total} từ`}>
                    <line x1={PAD.l} x2={W - PAD.r} y1={y(0)} y2={y(0)} stroke={INK} strokeWidth="2" strokeLinecap="round" />
                    {/* The other common choices, faint, to see where this one stands */}
                    {PACE_PRESETS.filter((n) => n !== value).map((n) => (
                        <path key={n} d={line(n, available)} fill="none" stroke={INK} strokeWidth="1.5" opacity="0.18" />
                    ))}
                    {compareTo !== undefined && compareTo !== value && <path d={line(compareTo, available)} fill="none" stroke={INK} strokeWidth="2" strokeDasharray="4 4" />}
                    <path d={line(value, available)} fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
                    {MILESTONES.map((d) => (
                        <g key={d}>
                            <circle cx={x(d)} cy={y(Math.min(available, value * d))} r="6" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
                            {d !== 30 && (
                                <text x={x(d)} y={y(Math.min(available, value * d)) - 12} textAnchor="middle" fontSize="13" fontWeight="800" fill={INK}>
                                    {Math.min(available, value * d)}
                                </text>
                            )}
                            <text x={d === 30 ? W - 2 : x(d)} y={H - 3} textAnchor={d === 30 ? 'end' : 'middle'} fontSize="12" fontWeight="600" fill={INK}>
                                ngày {d}
                            </text>
                        </g>
                    ))}
                </svg>
                {total > 0 && lastDay < 28 && <p data-testid="pace-short" className="mt-2 text-sm font-medium">Nhánh này còn {available} từ mới, đủ khoảng {lastDay} ngày ở nhịp này. Sau đó bạn ôn tiếp hoặc đổi nhánh.</p>}
                {value >= 25 && <p className="mt-2 text-sm font-medium">Nhịp cao: nếu hay không học hết, app sẽ gợi ý hạ xuống.</p>}
                {value <= 7 && <p className="mt-2 text-sm font-medium">Nhịp nhẹ: dễ giữ đều, nhưng cần hơn một tháng để đủ vốn từ.</p>}
            </div>
        </div>
    );
}

function Step({ label, onClick, children }: { label: string; onClick: () => void; children: string }) {
    return (
        <button type="button" aria-label={label} onClick={onClick} className="lx-hard lx-press h-11 w-11 rounded-xl bg-surface text-xl font-extrabold text-ink">
            {children}
        </button>
    );
}
