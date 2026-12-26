import { STEP_COLOR } from '../lib/brand';
import { STEP_HINT, STEP_LABEL, STEPS, type StepCounts } from '../lib/journey/steps';

/** The four numbers with what each one means, for the screens where the numbers are the point. */
export default function StepList({ counts }: { counts: StepCounts }) {
    return (
        <ul data-testid="step-numbers" className="lx-hard divide-y-2 divide-[var(--outline)] overflow-hidden rounded-[24px] bg-surface">
            {STEPS.map((s) => (
                <li key={s} className="flex items-stretch">
                    <span className="flex w-20 shrink-0 items-center justify-center border-r-2 border-[var(--outline)] py-3 text-[26px] font-extrabold tracking-[-0.04em] text-[var(--on-block)] tabular-nums" style={{ background: STEP_COLOR[s] }}>
                        {counts[s]}
                    </span>
                    <span className="flex min-w-0 flex-col justify-center px-3.5 py-2">
                        <b className="font-extrabold leading-tight text-ink">{STEP_LABEL[s]}</b>
                        <span className="text-sm leading-snug text-muted" data-prose>{STEP_HINT[s]}</span>
                    </span>
                </li>
            ))}
        </ul>
    );
}
