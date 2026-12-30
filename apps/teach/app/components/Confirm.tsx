'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Button } from './ui';

/**
 * One confirmation dialog for the whole app, in place of window.confirm (which
 * phones style as the browser's, and which blocks the page). Call
 * `await confirmAction({ ... })` from any handler; <ConfirmHost /> in the root
 * layout shows it. Esc and the backdrop cancel; the safe choice has the focus.
 */
export type ConfirmOptions = {
    title: string;
    /** What happens, in a sentence or two. */
    body?: string;
    /** The button that goes ahead: a verb ("Xoá", "Đổi mã"). */
    action: string;
    /** Something that cannot be undone: the action button shows in red. */
    danger?: boolean;
};

type Pending = ConfirmOptions & { resolve: (ok: boolean) => void };

let pending: Pending | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function confirmAction(opts: ConfirmOptions): Promise<boolean> {
    // A second request while one is open answers the first with "no"
    pending?.resolve(false);
    return new Promise((resolve) => {
        pending = { ...opts, resolve };
        emit();
    });
}

function answer(ok: boolean) {
    const p = pending;
    pending = null;
    emit();
    p?.resolve(ok);
}

const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
};

export default function ConfirmHost() {
    const p = useSyncExternalStore(subscribe, () => pending, () => null);
    const cancelRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!p) return;
        cancelRef.current?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') answer(false);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [p]);

    if (!p) return null;
    return (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-4 sm:items-center" onClick={() => answer(false)} role="presentation">
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="confirm-title"
                aria-describedby={p.body ? 'confirm-body' : undefined}
                data-testid="confirm"
                className="w-full max-w-md rounded-[var(--radius-card)] bg-surface p-6 shadow-[var(--shadow-card)]"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 id="confirm-title" className="font-display text-[21px] font-semibold leading-snug text-ink">
                    {p.title}
                </h2>
                {p.body && (
                    <p id="confirm-body" className="mt-2 text-[15px] text-ink-2">
                        {p.body}
                    </p>
                )}
                <div className="mt-6 flex flex-wrap justify-end gap-2">
                    <Button ref={cancelRef} kind="secondary" size="sm" onClick={() => answer(false)}>
                        Huỷ
                    </Button>
                    <Button
                        kind={p.danger ? 'secondary' : 'primary'}
                        size="sm"
                        className={p.danger ? '!border-danger !text-danger hover:!bg-danger/10' : ''}
                        onClick={() => answer(true)}
                    >
                        {p.action}
                    </Button>
                </div>
            </div>
        </div>
    );
}
