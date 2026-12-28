'use client';

import { BRANCH_LABEL, type Branch } from '../lib/journey/path';

const LOOK: Record<Branch, { color: string; line: string; samples: string[] }> = {
    talk: { color: 'var(--topic-people)', line: 'Cụm để nói chuyện, đi làm, du lịch', samples: ['running late', 'my treat'] },
    cert: { color: 'var(--topic-money)', line: 'Từ học thuật cho bài thi IELTS', samples: ['feasible', 'mitigate'] },
};

/** The two branches as two blocks, each with words from it, so the choice shows itself. */
export default function BranchTiles({ value, onChange }: { value: Branch | null; onChange: (b: Branch) => void }) {
    return (
        <div className="grid gap-3">
            {(['talk', 'cert'] as const).map((b) => {
                const { color, line, samples } = LOOK[b];
                const on = value === b;
                return (
                    <button key={b} type="button" data-testid={`branch-${b}`} aria-pressed={on} onClick={() => onChange(b)} className="lx-hard lx-press relative rounded-[24px] p-4 pr-14 text-left text-[var(--on-block)]" style={{ background: color }}>
                        <span className="block text-[28px] font-extrabold leading-none tracking-[-0.035em]">{BRANCH_LABEL[b]}</span>
                        <span className="mt-1.5 block text-[15px] font-medium leading-snug" data-prose>{line}</span>
                        <span className="mt-3 flex flex-wrap gap-1.5" aria-hidden>
                            {samples.map((s) => (
                                <span key={s} className="whitespace-nowrap rounded-lg border-2 border-[var(--outline)] bg-white px-2 py-0.5 text-sm font-bold">{s}</span>
                            ))}
                        </span>
                        <Dot on={on} />
                    </button>
                );
            })}
        </div>
    );
}

/** The round mark of the picked block. */
export function Dot({ on }: { on: boolean }) {
    return (
        <span aria-hidden className={`absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--outline)] ${on ? 'bg-[#16150F]' : 'bg-white'}`}>
            {on && <svg viewBox="0 0 16 16" className="h-4 w-4"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>}
        </span>
    );
}
