'use client';

import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

export type Tone = 'neutral' | 'ok' | 'warn' | 'bad' | 'info';
export type Fill = 'white' | 'lime' | 'sky' | 'pink' | 'peach';

const FILL: Record<Fill, string> = {
    white: 'bg-surface',
    lime: 'bg-lime',
    sky: 'bg-sky',
    pink: 'bg-pink',
    peach: 'bg-peach',
};

/** The outlined, block-shadowed box every panel is built from. */
export const boxCls = 'border-2 border-ink rounded-2xl shadow-[var(--shadow-block)]';

export function PageHeader({ title, desc, action }: { title: string; desc?: ReactNode; action?: ReactNode }) {
    return (
        <div className="flex items-start gap-3 mb-6">
            <div className="flex-1 min-w-0">
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
                    {title} <span aria-hidden>✦</span>
                </h1>
                {desc && <p className="mt-1.5 text-[15px] text-muted">{desc}</p>}
            </div>
            {action}
        </div>
    );
}

export function Card({
    title,
    desc,
    action,
    children,
    className = '',
    fill = 'white',
}: {
    title?: ReactNode;
    desc?: ReactNode;
    action?: ReactNode;
    children: ReactNode;
    className?: string;
    fill?: Fill;
}) {
    return (
        <section className={`${boxCls} ${FILL[fill]} p-4 sm:p-5 ${className}`}>
            {(title || action) && (
                <div className="flex items-start gap-3 mb-4">
                    <div className="flex-1 min-w-0">
                        {title && <h2 className="text-lg font-extrabold text-ink">{title}</h2>}
                        {desc && <p className="text-sm text-muted mt-0.5">{desc}</p>}
                    </div>
                    {action && <div className="shrink-0">{action}</div>}
                </div>
            )}
            {children}
        </section>
    );
}

/** A number against its target, on a colour-filled tile. */
export function Kpi({ label, value, target, max, sub, fill = 'white' }: { label: string; value: ReactNode; target?: string; max?: { value: number; of: number }; sub?: ReactNode; fill?: Fill }) {
    return (
        <div className={`${boxCls} ${FILL[fill]} p-4`}>
            <div className="text-xs font-bold uppercase tracking-wider">{label}</div>
            <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-4xl sm:text-5xl font-extrabold tabular-nums leading-none">{value}</span>
                {target && <span className="text-base font-bold">/ {target}</span>}
            </div>
            {max && (
                <div className="mt-3">
                    <Progress value={max.value} max={max.of} />
                </div>
            )}
            {sub && <div className="mt-2 text-xs font-medium text-ink-2">{sub}</div>}
        </div>
    );
}

export function Progress({ value, max, target, tone }: { value: number; max: number; target?: number; tone?: Tone }) {
    const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
    const tpct = target ? Math.min(100, (target / max) * 100) : null;
    const fill = tone === 'bad' ? 'bg-rose' : 'bg-ink';
    return (
        <div className="relative h-3 rounded-full bg-surface border-2 border-ink overflow-hidden" role="progressbar" aria-valuenow={value} aria-valuemax={max}>
            <div className={`h-full ${fill}`} style={{ width: `${pct}%` }} />
            {tpct !== null && <div className="absolute top-0 h-full w-0.5 bg-ink" style={{ left: `${tpct}%` }} />}
        </div>
    );
}

const BADGE: Record<Tone, string> = {
    neutral: 'bg-surface',
    ok: 'bg-lime',
    warn: 'bg-peach',
    bad: 'bg-rose',
    info: 'bg-sky',
};

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: Tone }) {
    return <span className={`inline-flex items-center px-2.5 h-7 rounded-full border-2 border-ink text-xs font-bold whitespace-nowrap text-ink ${BADGE[tone]}`}>{children}</span>;
}

export function Dot({ tone }: { tone: Tone }) {
    const c = {
        neutral: 'bg-surface',
        ok: 'bg-lime',
        warn: 'bg-peach',
        bad: 'bg-rose',
        info: 'bg-sky',
    }[tone];
    return <span className={`inline-block w-4 h-4 rounded-[5px] border-2 border-ink shrink-0 ${c}`} aria-hidden />;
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
        primary: 'bg-lime text-ink',
        ghost: 'bg-surface text-ink',
        danger: 'bg-surface text-danger',
    }[variant];
    const h = size === 'sm' ? 'h-9 px-3 text-[13px]' : 'h-11 px-4 text-sm';
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            title={title}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-ink font-bold whitespace-nowrap shadow-[var(--shadow-block-sm)] transition-transform hover:-translate-y-px active:translate-x-px active:translate-y-px active:shadow-none disabled:opacity-50 ${h} ${cls}`}
        >
            {children}
        </button>
    );
}

export const inputCls = 'w-full h-11 px-3 rounded-xl bg-surface border-2 border-ink text-[15px] text-ink placeholder:text-subtle focus:outline-none focus:ring-4 focus:ring-lime';

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
    return (
        <label className="block">
            <span className="block text-[13px] font-bold text-ink mb-1">{label}</span>
            {children}
            {hint && <span className="block text-xs text-subtle mt-1">{hint}</span>}
        </label>
    );
}

export function ErrorLine({ text }: { text: string }) {
    if (!text) return null;
    return <p className="text-sm font-bold text-danger my-2">{text}</p>;
}

export function Loading() {
    return <p className="text-sm font-medium text-muted">Đang tải…</p>;
}

export function Empty({ children }: { children: ReactNode }) {
    return <p className="text-[15px] text-muted py-6 text-center">{children}</p>;
}

/** A filter chip with a count. */
export function Chip({ active, onClick, children, count }: { active: boolean; onClick: () => void; children: ReactNode; count?: number }) {
    return (
        <button
            onClick={onClick}
            className={`inline-flex items-center gap-1.5 px-3.5 h-10 rounded-full text-sm font-bold whitespace-nowrap border-2 border-ink transition-colors ${
                active ? 'bg-ink text-white' : 'bg-surface text-ink hover:bg-surface-2'
            }`}
        >
            {children}
            {count !== undefined && <span className={`tabular-nums text-xs px-1.5 rounded-full ${active ? 'bg-lime text-ink' : 'bg-surface-3'}`}>{count}</span>}
        </button>
    );
}

/**
 * A panel that slides in from the right, or with size="page" a large dialog over almost
 * the whole page. Full screen on phones. Esc closes it.
 */
export function Drawer({ title, onClose, children, size = 'side' }: { title: ReactNode; onClose: () => void; children: ReactNode; size?: 'side' | 'page' }) {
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
        <div className={`fixed inset-0 z-40 flex ${size === 'page' ? 'justify-center sm:p-4 lg:p-6' : 'justify-end'}`} role="dialog" aria-modal="true">
            <button className="absolute inset-0 bg-ink/40" onClick={onClose} aria-label="Đóng" />
            <div
                className={`relative w-full h-full bg-bg border-ink flex flex-col ${
                    size === 'page' ? 'max-w-[1400px] sm:border-2 sm:rounded-2xl overflow-hidden sm:shadow-[var(--shadow-block)]' : 'sm:max-w-xl sm:border-l-2'
                }`}
            >
                <div className="flex items-center gap-3 px-4 sm:px-6 h-16 border-b-2 border-ink bg-lime shrink-0">
                    <div className="flex-1 min-w-0 font-extrabold text-xl truncate">{title}</div>
                    <button onClick={onClose} className="w-10 h-10 rounded-xl border-2 border-ink bg-surface flex items-center justify-center" aria-label="Đóng">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">{children}</div>
            </div>
        </div>
    );
}
