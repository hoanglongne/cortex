'use client';

import { motion } from 'framer-motion';
import { Check, Heart, X } from 'lucide-react';
import { ANSWER, answerAnim } from '../lib/motion';
import { ANSWER_LETTER, ANSWER_TILE } from './theme';

/*
 * What every game is built from. A game is played on a coloured block (Stage in
 * scenes/parts.tsx) that looks the same in both themes, so everything on it uses
 * white, ink and the brand colours, never the theme's surface and text colours.
 */
export const PLATE = 'rounded-[20px] border-2 border-[var(--on-block)] bg-white';
export const FIELD = 'min-w-0 rounded-2xl border-2 border-[var(--on-block)] bg-white text-[var(--on-block)] placeholder:text-[#706B64] focus:outline-none focus-visible:shadow-[0_0_0_3px_var(--color-accent)] disabled:opacity-70';
export const SMALL = 'lx-press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl border-2 border-[var(--on-block)] bg-white px-3.5 text-sm font-bold text-[var(--on-block)] disabled:opacity-45';
export const PILL = 'inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[var(--on-block)] px-3 py-1 text-[13px] font-bold text-white';

export function Hearts({ n, max, label }: { n: number; max: number; label?: string }) {
    return (
        <span className="flex items-center gap-1" role="img" aria-label={label ?? `Còn ${n} tim`}>
            {Array.from({ length: Math.max(max, n) }, (_, k) => (
                <Heart key={k} className="h-6 w-6" stroke="var(--on-block)" strokeWidth={2.5} fill={k < n ? '#FF4F5E' : 'rgb(255 255 255 / 0.45)'} />
            ))}
        </span>
    );
}

export type AnswerState = 'right' | 'wrong' | 'rest' | null;

interface AnswersProps {
    options: readonly string[];
    answer: number;
    picked: number | null;
    onPick: (n: number) => void;
    /** Taken away by a 50/50. */
    hidden?: readonly number[];
    /** Ruled out by the clues, still there to pick. */
    struck?: ReadonlySet<number>;
    /** Drawn in place of the letter. */
    lead?: (n: number, state: AnswerState) => React.ReactNode;
    /** Each answer is `testId-n`. */
    testId?: string;
}

/** The answers of a question, the same in every game that asks one. */
export function Answers({ options, answer, picked, onPick, hidden = [], struck, lead, testId }: AnswersProps) {
    return (
        <div className="grid gap-2.5">
            {options.map((o, n) => {
                if (hidden.includes(n)) return <div key={n} aria-hidden className="h-14 rounded-2xl border-2 border-dashed border-[var(--on-block)] opacity-30" />;
                const state: AnswerState = picked === null ? null : n === answer ? 'right' : n === picked ? 'wrong' : 'rest';
                const out = picked === null && struck?.has(n);
                return (
                    <motion.button
                        key={n}
                        data-testid={testId && `${testId}-${n}`}
                        onClick={() => onPick(n)}
                        disabled={picked !== null}
                        data-state={state ?? undefined}
                        animate={answerAnim(state === 'right' || state === 'wrong' ? state : null)}
                        transition={ANSWER.transition}
                        className={`lx-hard flex min-h-14 items-center gap-3 rounded-2xl px-3 py-1.5 text-left font-bold text-[var(--on-block)] ${state === 'right' ? 'bg-accent' : state === 'wrong' ? 'bg-[#FFD3CC]' : 'bg-white'} ${state === 'rest' ? 'opacity-50' : ''} ${out ? 'border-dashed opacity-60' : ''}`}
                    >
                        {lead?.(n, state) ?? (
                            <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[var(--on-block)] text-[15px] font-extrabold" style={{ background: state === 'right' || state === 'wrong' ? '#FFFFFF' : ANSWER_TILE[n % 4] }}>
                                {state === 'right' ? <Check className="h-5 w-5" strokeWidth={3.5} /> : state === 'wrong' ? <X className="h-5 w-5" strokeWidth={3.5} /> : ANSWER_LETTER[n % 4]}
                            </span>
                        )}
                        <span className={`min-w-0 flex-1 break-words ${out ? 'line-through' : ''}`}>{o}</span>
                        {out && <span aria-hidden className="shrink-0 -rotate-6 rounded-md border-2 border-[#B3261A] px-1.5 text-[13px] font-extrabold text-[#B3261A]">Loại</span>}
                    </motion.button>
                );
            })}
        </div>
    );
}

/** A sentence with its blank drawn as a gap, filled in once the answer is known. */
export function Sentence({ text, fill }: { text: string; fill?: string | null }) {
    const parts = text.split(/_{2,}/);
    return (
        <p lang="en" data-prose className="whitespace-pre-line text-[19px] font-semibold leading-relaxed">
            {parts.map((p, k) => (
                <span key={k}>
                    {k > 0 && (fill ? <mark className="rounded-md bg-accent px-1.5 font-extrabold text-[var(--on-block)]">{fill.toLowerCase()}</mark> : <span className="mx-0.5 inline-block h-7 w-20 rounded-lg border-2 border-dashed border-[var(--on-block)] bg-[#F4EEE0] align-middle"><span className="sr-only">chỗ trống</span></span>)}
                    {p}
                </span>
            ))}
        </p>
    );
}

/** A plain sentence to say better: the first line of the prompt with [the part] to change, then the question. */
export function UpgradePrompt({ text }: { text: string }) {
    const [line, ask] = text.split('\n');
    const [before, slot, after] = line.split(/\[(.*?)\]/);
    return (
        <>
            <p lang="en" data-prose className="text-[19px] font-semibold leading-relaxed">
                {before}
                {slot && <mark className="rounded-md bg-[#FF7BA0] px-1.5 text-[var(--on-block)]">{slot}</mark>}
                {after}
            </p>
            {ask && <p data-prose className="mt-1 text-[15px] font-medium">{ask}</p>}
        </>
    );
}
