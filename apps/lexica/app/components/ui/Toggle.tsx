/** An on/off switch. Never shrinks next to a long label, so the knob stays inside. */
export function Toggle({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
    return (
        <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onChange} className={`relative h-7 w-12 shrink-0 rounded-full border-2 border-[var(--outline)] transition-colors ${on ? 'bg-accent' : 'bg-surface-3'}`}>
            <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full border-2 border-[var(--outline)] bg-white transition-transform ${on ? 'translate-x-5' : ''}`} />
        </button>
    );
}
