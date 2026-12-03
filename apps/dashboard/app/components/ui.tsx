'use client';

import type { ReactNode } from 'react';

export function Card({ title, action, children, className = '' }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
    return (
        <section className={`rounded-2xl border border-line bg-surface p-4 sm:p-5 ${className}`}>
            {(title || action) && (
                <div className="flex items-center gap-3 mb-3">
                    {title && <h2 className="font-semibold text-ink">{title}</h2>}
                    {action && <div className="ml-auto">{action}</div>}
                </div>
            )}
            {children}
        </section>
    );
}

export function Stat({ label, value, sub, tone }: { label: string; value: ReactNode; sub?: ReactNode; tone?: 'ok' | 'warn' | 'bad' }) {
    const color = tone === 'ok' ? 'text-accent' : tone === 'warn' ? 'text-warning' : tone === 'bad' ? 'text-danger' : 'text-ink';
    return (
        <div className="rounded-2xl border border-line bg-surface p-4">
            <div className="text-xs text-muted">{label}</div>
            <div className={`mt-1 font-mono text-2xl font-medium tabular-nums ${color}`}>{value}</div>
            {sub && <div className="mt-1 text-xs text-subtle">{sub}</div>}
        </div>
    );
}

export function Progress({ value, max, target }: { value: number; max: number; target?: number }) {
    const pct = Math.min(100, (value / max) * 100);
    const tpct = target ? Math.min(100, (target / max) * 100) : null;
    return (
        <div className="relative h-2.5 rounded-full bg-surface-3 overflow-hidden" role="progressbar" aria-valuenow={value} aria-valuemax={max}>
            <div className="h-full bg-accent rounded-full" style={{ width: `${pct}%` }} />
            {tpct !== null && <div className="absolute top-0 h-full w-0.5 bg-ink-2" style={{ left: `${tpct}%` }} />}
        </div>
    );
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'ok' | 'warn' | 'bad' }) {
    const cls = {
        neutral: 'bg-surface-3 text-ink-2',
        ok: 'bg-accent/15 text-accent',
        warn: 'bg-warning/15 text-warning',
        bad: 'bg-danger/15 text-danger',
    }[tone];
    return <span className={`inline-flex items-center px-2 h-6 rounded-full text-xs whitespace-nowrap ${cls}`}>{children}</span>;
}

export function Button({
    children,
    onClick,
    variant = 'ghost',
    type = 'button',
    disabled,
    title,
}: {
    children: ReactNode;
    onClick?: () => void;
    variant?: 'primary' | 'ghost' | 'danger';
    type?: 'button' | 'submit';
    disabled?: boolean;
    title?: string;
}) {
    const cls = {
        primary: 'bg-accent text-on-accent hover:bg-accent-strong',
        ghost: 'border border-line text-ink-2 hover:text-ink hover:bg-surface-2',
        danger: 'border border-line text-danger hover:bg-danger/10',
    }[variant];
    return (
        <button type={type} onClick={onClick} disabled={disabled} title={title} className={`inline-flex items-center justify-center gap-1.5 px-3 h-9 rounded-xl text-sm font-medium transition-colors disabled:opacity-50 ${cls}`}>
            {children}
        </button>
    );
}

export const inputCls = 'w-full h-9 px-3 rounded-xl bg-surface-2 border border-line text-sm text-ink placeholder:text-subtle focus:outline-none focus:border-accent';

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
    return (
        <label className="block">
            <span className="block text-xs text-muted mb-1">{label}</span>
            {children}
            {hint && <span className="block text-[11px] text-subtle mt-1">{hint}</span>}
        </label>
    );
}

export function ErrorLine({ text }: { text: string }) {
    if (!text) return null;
    return <p className="text-sm text-danger my-2">{text}</p>;
}

export function Loading() {
    return <p className="text-sm text-muted">Đang tải…</p>;
}

export function Empty({ children }: { children: ReactNode }) {
    return <p className="text-sm text-subtle py-4 text-center">{children}</p>;
}
