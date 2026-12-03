'use client';

import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

export type Tone = 'neutral' | 'ok' | 'warn' | 'bad' | 'info';

export function PageHeader({ title, desc, action }: { title: string; desc?: ReactNode; action?: ReactNode }) {
    return (
        <div className="flex items-start gap-3 mb-5">
            <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold tracking-tight text-ink">{title}</h1>
                {desc && <p className="mt-1 text-sm text-muted">{desc}</p>}
            </div>
            {action}
        </div>
    );
}

export function Card({ title, desc, action, children, className = '' }: { title?: ReactNode; desc?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
    return (
        <section className={`rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${className}`}>
            {(title || action) && (
                <div className="flex items-start gap-3 mb-4">
                    <div className="flex-1 min-w-0">
                        {title && <h2 className="text-base font-semibold text-ink">{title}</h2>}
                        {desc && <p className="text-sm text-muted mt-0.5">{desc}</p>}
                    </div>
                    {action && <div className="shrink-0">{action}</div>}
                </div>
            )}
            {children}
        </section>
    );
}

const TONE_TEXT: Record<Tone, string> = {
    neutral: 'text-ink',
    ok: 'text-ok',
    warn: 'text-warning',
    bad: 'text-danger',
    info: 'text-accent',
};

/** A number against its target, with a bar and a one-line verdict. */
export function Kpi({ label, value, target, max, sub, tone = 'neutral' }: { label: string; value: ReactNode; target?: string; max?: { value: number; of: number }; sub?: ReactNode; tone?: Tone }) {
    return (
        <div className="rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="text-sm font-medium text-muted">{label}</div>
            <div className="mt-1 flex items-baseline gap-1.5">
                <span className={`text-3xl font-bold tabular-nums ${TONE_TEXT[tone]}`}>{value}</span>
                {target && <span className="text-sm text-muted">/ {target}</span>}
            </div>
            {max && (
                <div className="mt-2">
                    <Progress value={max.value} max={max.of} tone={tone} />
                </div>
            )}
            {sub && <div className="mt-2 text-xs text-muted">{sub}</div>}
        </div>
    );
}

export function Progress({ value, max, target, tone = 'info' }: { value: number; max: number; target?: number; tone?: Tone }) {
    const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
    const tpct = target ? Math.min(100, (target / max) * 100) : null;
    const fill = { neutral: 'bg-accent', info: 'bg-accent', ok: 'bg-ok', warn: 'bg-warning', bad: 'bg-danger' }[tone];
    return (
        <div className="relative h-2 rounded-full bg-surface-3 overflow-hidden" role="progressbar" aria-valuenow={value} aria-valuemax={max}>
            <div className={`h-full rounded-full ${fill}`} style={{ width: `${pct}%` }} />
            {tpct !== null && <div className="absolute top-0 h-full w-0.5 bg-ink-2" style={{ left: `${tpct}%` }} />}
        </div>
    );
}

const BADGE: Record<Tone, string> = {
    neutral: 'bg-surface-3 text-ink-2',
    ok: 'bg-ok/10 text-ok',
    warn: 'bg-warning/10 text-warning',
    bad: 'bg-danger/10 text-danger',
    info: 'bg-accent/10 text-accent',
};

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: Tone }) {
    return <span className={`inline-flex items-center px-2 h-6 rounded-md text-xs font-semibold whitespace-nowrap ${BADGE[tone]}`}>{children}</span>;
}

export function Dot({ tone }: { tone: Tone }) {
    const c = { neutral: 'bg-line-strong', ok: 'bg-ok', warn: 'bg-warning', bad: 'bg-danger', info: 'bg-accent' }[tone];
    return <span className={`inline-block w-2.5 h-2.5 rounded-full shrink-0 ${c}`} aria-hidden />;
}

export function Button({
    children,
    onClick,
    variant = 'ghost',
    type = 'button',
    disabled,
    title,
    size = 'md',
}: {
    children: ReactNode;
    onClick?: () => void;
    variant?: 'primary' | 'ghost' | 'danger';
    type?: 'button' | 'submit';
    disabled?: boolean;
    title?: string;
    size?: 'sm' | 'md';
}) {
    const cls = {
        primary: 'bg-accent text-on-accent hover:bg-accent-strong',
        ghost: 'border border-line-strong bg-surface text-ink-2 hover:bg-surface-2 hover:text-ink',
        danger: 'border border-line-strong bg-surface text-danger hover:bg-danger/5',
    }[variant];
    const h = size === 'sm' ? 'h-8 px-2.5 text-[13px]' : 'h-10 px-3.5 text-sm';
    return (
        <button type={type} onClick={onClick} disabled={disabled} title={title} className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors disabled:opacity-50 ${h} ${cls}`}>
            {children}
        </button>
    );
}

export const inputCls =
    'w-full h-10 px-3 rounded-lg bg-surface border border-line-strong text-[15px] text-ink placeholder:text-subtle focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20';

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
    return (
        <label className="block">
            <span className="block text-[13px] font-medium text-ink-2 mb-1">{label}</span>
            {children}
            {hint && <span className="block text-xs text-subtle mt-1">{hint}</span>}
        </label>
    );
}

export function ErrorLine({ text }: { text: string }) {
    if (!text) return null;
    return <p className="text-sm font-medium text-danger my-2">{text}</p>;
}

export function Loading() {
    return <p className="text-sm text-muted">Đang tải…</p>;
}

export function Empty({ children }: { children: ReactNode }) {
    return <p className="text-sm text-muted py-6 text-center">{children}</p>;
}

/** A filter chip with a count. */
export function Chip({ active, onClick, children, count }: { active: boolean; onClick: () => void; children: ReactNode; count?: number }) {
    return (
        <button
            onClick={onClick}
            className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-lg text-sm font-medium whitespace-nowrap border transition-colors ${
                active ? 'bg-ink text-white border-ink' : 'bg-surface border-line-strong text-ink-2 hover:bg-surface-2'
            }`}
        >
            {children}
            {count !== undefined && <span className={`tabular-nums text-xs ${active ? 'text-white/70' : 'text-subtle'}`}>{count}</span>}
        </button>
    );
}

/** A panel that slides in from the right (full screen on phones). Esc closes it. */
export function Drawer({ title, onClose, children }: { title: ReactNode; onClose: () => void; children: ReactNode }) {
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            window.removeEventListener('keydown', onKey);
            document.body.style.overflow = prev;
        };
    }, [onClose]);
    return (
        <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true">
            <button className="absolute inset-0 bg-ink/30" onClick={onClose} aria-label="Đóng" />
            <div className="relative w-full sm:max-w-xl h-full bg-surface shadow-2xl flex flex-col">
                <div className="flex items-center gap-3 px-4 sm:px-6 h-14 border-b border-line shrink-0">
                    <div className="flex-1 min-w-0 font-semibold text-lg truncate">{title}</div>
                    <button onClick={onClose} className="w-9 h-9 rounded-lg flex items-center justify-center text-muted hover:bg-surface-2" aria-label="Đóng">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">{children}</div>
            </div>
        </div>
    );
}
