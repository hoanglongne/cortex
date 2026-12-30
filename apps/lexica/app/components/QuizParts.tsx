import Link from 'next/link';
import { Check, X } from 'lucide-react';
import { ARENA_SHAPES } from '@cortex/classroom';
import { Emblem, type EmblemKind } from './brand/Emblem';
import { buttonClass } from './ui';

/**
 * Shared pieces of the quizzes played with other people: duels, races, class tests
 * and the arena. The four shapes and colours are the ones on the teacher's screen.
 */
export const ARENA_TILE = ['bg-arena-1', 'bg-arena-2', 'bg-arena-3', 'bg-arena-4'];

/** Where the learner is: one bar per question. */
export function QuizBars({ total, at, done, onPick, label }: { total: number; at: number; done: (i: number) => boolean; onPick?: (i: number) => void; label: string }) {
    return (
        <div className="flex gap-1" aria-label={label}>
            {Array.from({ length: total }, (_, k) => {
                const cls = `block h-3 w-full rounded-full border-[1.5px] border-[var(--outline)] ${k === at ? 'bg-ink' : done(k) ? 'bg-accent' : 'bg-surface'}`;
                return onPick ? (
                    <button key={k} type="button" onClick={() => onPick(k)} aria-label={`Câu ${k + 1}`} className="flex-1 py-2">
                        <span className={cls} />
                    </button>
                ) : (
                    <span key={k} className="flex-1"><span className={cls} /></span>
                );
            })}
        </div>
    );
}

/** The question in a coloured block, with its number and the seconds left. */
export function QuizPrompt({ color, meta, left, lang = 'en', small = false, children }: { color: string; meta: string; left?: number; lang?: string; small?: boolean; children: React.ReactNode }) {
    return (
        <div className="lx-hard flex min-h-40 flex-col rounded-[28px] p-5 text-[var(--on-block)]" style={{ background: color }}>
            <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-bold">{meta}</p>
                {left !== undefined && (
                    <span className={`-mr-1 -mt-1 flex h-11 min-w-11 items-center justify-center rounded-full border-2 border-[var(--on-block)] px-2 text-lg font-extrabold tabular-nums ${left <= 5 ? 'bg-[var(--on-block)] text-white' : 'bg-white'}`} aria-label={`Còn ${left} giây`}>
                        {left}
                    </span>
                )}
            </div>
            <p lang={lang} data-prose className={`mt-auto whitespace-pre-line break-words pt-4 font-extrabold tracking-[-0.03em] ${small ? 'text-xl leading-snug' : 'text-[34px] leading-[1.05]'}`}>
                {children}
            </p>
        </div>
    );
}

/** One answer: its shape on its colour, then the text. */
export function QuizChoice({ k, picked, lang, children, ...rest }: { k: number; picked: boolean; lang?: string; children: React.ReactNode; disabled?: boolean; onClick?: () => void; 'aria-pressed'?: boolean }) {
    return (
        <button {...rest} type="button" className={`lx-press flex min-h-16 w-full items-stretch overflow-hidden rounded-[20px] text-left text-lg font-bold ${picked ? 'lx-hard bg-ink text-bg' : 'lx-soft bg-surface text-ink disabled:opacity-60'}`}>
            <span aria-hidden className={`flex w-14 shrink-0 items-center justify-center border-r-2 border-[var(--outline)] text-2xl text-on-arena ${ARENA_TILE[k % 4]}`}>
                {ARENA_SHAPES[k % 4]}
            </span>
            <span lang={lang} className="flex min-w-0 items-center px-4 py-3 leading-snug">{children}</span>
        </button>
    );
}

/** The end of a quiz: a coloured block with a drawing, the outcome and the score. */
export function QuizResult({ color, pose, title, score, children }: { color: string; pose: EmblemKind; title: string; score?: React.ReactNode; children?: React.ReactNode }) {
    return (
        <div className="lx-hard w-full rounded-[28px] p-5 text-[var(--on-block)]" style={{ background: color }}>
            <div className="flex items-end justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-[30px] font-extrabold leading-[1.05] tracking-[-0.04em]" data-prose>{title}</p>
                    {score && <p className="mt-3 text-[44px] font-extrabold leading-none tracking-[-0.05em] tabular-nums">{score}</p>}
                </div>
                <Emblem pose={pose} className="-mb-1 h-28 w-28 shrink-0" />
            </div>
            {children && <div className="mt-3 text-[15px] font-medium leading-snug">{children}</div>}
        </div>
    );
}

/** Every question again with its right answer; `note` says more about it (what was picked, how the buddy did). */
export function QuizReview({ rows }: { rows: { key: React.Key; right: boolean; prompt: string; answer: string; note?: React.ReactNode }[] }) {
    return (
        <ol className="lx-soft w-full divide-y-[1.5px] divide-line overflow-hidden rounded-[20px] bg-surface text-left">
            {rows.map((r) => (
                <li key={r.key} className="flex items-start gap-3 p-3.5">
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-[1.5px] border-[var(--outline)] ${r.right ? 'bg-accent text-on-accent' : 'bg-[var(--topic-love)] text-[var(--on-block)]'}`}>
                        {r.right ? <Check className="h-4 w-4 stroke-[3]" aria-label="Đúng" /> : <X className="h-4 w-4 stroke-[3]" aria-label="Sai" />}
                    </span>
                    <div className="min-w-0 flex-1 text-[15px] leading-snug">
                        <p className="font-extrabold text-ink">{r.prompt}</p>
                        <p className="mt-0.5 text-ink-2">Đáp án: <b className="text-ink">{r.answer}</b></p>
                        {r.note && <p className="mt-0.5 text-sm text-muted">{r.note}</p>}
                    </div>
                </li>
            ))}
        </ol>
    );
}

/** The one main button under a finished quiz. */
export function QuizExit({ href, onClick, children }: { href: string; onClick?: () => void; children: React.ReactNode }) {
    return <Link href={href} onClick={onClick} className={buttonClass('primary', 'lg', 'w-full')}>{children}</Link>;
}

/** A quiz that is still opening, or could not be opened. */
export function QuizWait({ error, text = 'Đang mở…' }: { error?: string; text?: string }) {
    return (
        <div className="lx-hard mt-4 flex items-center gap-3 rounded-[28px] p-5 text-[var(--on-block)]" style={{ background: error ? 'var(--topic-love)' : 'var(--topic-life)' }}>
            <Emblem pose={error ? 'sai' : 'nghi'} className="h-20 w-20 shrink-0" />
            <p className="min-w-0 text-lg font-extrabold leading-snug" data-prose>{error || text}</p>
        </div>
    );
}
