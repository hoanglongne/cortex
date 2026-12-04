'use client';

import Link from 'next/link';
import { useLexicaStore } from '../store/lexicaStore';
import { countLived, countSteps, LIVED_HINT, STEP_HINT, STEP_LABEL, STEPS, stepIndex, stepOf, type StepCounts, type WordJourney } from '../lib/journey/steps';

/**
 * The four numbers (docs/LEXICA_DIRECTION.md): how many words reached Hiểu,
 * Nhớ, Gặp, Dùng. The one progress measure the app shows. Links to the path.
 */
export default function StepNumbers({ counts, delta, href = '/path', compact = false }: { counts?: StepCounts; delta?: StepCounts; href?: string | null; compact?: boolean }) {
    const journeys = useLexicaStore((s) => s.journeys);
    const c = counts ?? countSteps(journeys);
    const lived = countLived(journeys);
    const body = (
        <div>
        <div data-testid="step-numbers" className="grid grid-cols-4 gap-2">
            {STEPS.map((step, i) => (
                <div key={step} className={`rounded-xl border px-2 ${compact ? 'py-2' : 'py-3'} text-center ${i === 3 ? 'lx-soft bg-surface-2' : 'border-line bg-surface'}`} title={STEP_HINT[step]}>
                    <p className={`font-mono font-bold text-ink ${compact ? 'text-lg' : 'text-2xl'}`}>{c[step]}</p>
                    <p className="text-[11px] text-muted">{STEP_LABEL[step]}</p>
                    {delta && delta[step] > 0 && <p className="font-mono text-[11px] text-accent">+{delta[step]}</p>}
                </div>
            ))}
        </div>
        {/* The fifth step takes days and lives outside the session: a line of its own once it starts. */}
        {lived > 0 && (
            <p data-testid="lived-count" className="mt-2 text-xs text-muted" title={LIVED_HINT}>
                <span className="font-mono font-bold text-accent">{lived}</span> từ đã dùng thật ngoài đời
            </p>
        )}
        </div>
    );
    if (!href) return body;
    return (
        <Link href={href} aria-label={`${c.hieu} Hiểu, ${c.nho} Nhớ, ${c.gap} Gặp, ${c.dung} Dùng. Xem lộ trình`} className="block hover:opacity-90">
            {body}
        </Link>
    );
}

/**
 * The four numbers on one line (Home's side column): the same counts, without four big tiles
 * competing with the day's one button. The tiles stay where the numbers are the point (Tôi, the recap).
 */
export function StepLine() {
    const journeys = useLexicaStore((s) => s.journeys);
    const c = countSteps(journeys);
    return (
        <div className="flex items-center gap-2 px-1">
            <Link
                href="/path"
                data-testid="step-numbers"
                aria-label={`${c.hieu} Hiểu, ${c.nho} Nhớ, ${c.gap} Gặp, ${c.dung} Dùng. Xem lộ trình`}
                className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-xs text-muted hover:border-line-strong"
            >
                {STEPS.map((step) => (
                    <span key={step} className="whitespace-nowrap" title={STEP_HINT[step]}>
                        <b className="font-mono text-sm text-ink">{c[step]}</b> {STEP_LABEL[step]}
                    </span>
                ))}
            </Link>
            <Link href="/guide" aria-label="Bốn bước là gì?" title="Bốn bước là gì?" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-subtle hover:bg-surface-2 hover:text-ink">
                ?
            </Link>
        </div>
    );
}

/** Four dots for one word: filled up to its step. */
export function StepDots({ journey }: { journey: WordJourney | undefined }) {
    const n = stepIndex(stepOf(journey));
    return (
        <span className="inline-flex items-center gap-0.5" aria-label={n ? `Bước ${STEP_LABEL[STEPS[n - 1]]}` : 'Chưa học'} title={n ? STEP_LABEL[STEPS[n - 1]] : 'Chưa học'}>
            {STEPS.map((s, i) => (
                <span key={s} className={`w-1.5 h-1.5 rounded-full ${i < n ? (i === 3 ? 'bg-accent' : 'bg-ink-2') : 'bg-surface-3'}`} />
            ))}
        </span>
    );
}
