'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { BRANCH_LABEL } from '../lib/journey/path';
import { BRANCH_ROWS, BRANCH_SWITCH_NOTE } from '../lib/journey/branchInfo';

/** "So sánh hai hướng": a collapsed table, with the note that switching keeps progress. */
export default function BranchCompare({ defaultOpen = false }: { defaultOpen?: boolean }) {
    const [open, setOpen] = useState(defaultOpen);
    return (
        <div className="lx-soft rounded-2xl bg-surface">
            <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex h-11 w-full items-center justify-between px-4 text-sm font-bold text-ink">
                So sánh hai hướng
                <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
            {open && (
                <div data-testid="branch-compare" className="space-y-3 px-4 pb-4">
                    <table className="w-full text-[13px]">
                        <thead>
                            <tr className="text-left text-subtle">
                                <th className="py-1 font-normal" />
                                <th className="py-1 font-semibold text-ink">{BRANCH_LABEL.cert}</th>
                                <th className="py-1 font-semibold text-ink">{BRANCH_LABEL.talk}</th>
                            </tr>
                        </thead>
                        <tbody className="text-ink-2 align-top">
                            {BRANCH_ROWS.map((r) => (
                                <tr key={r.label} className="border-t border-line">
                                    <td className="py-1.5 pr-2 text-subtle">{r.label}</td>
                                    <td className="py-1.5 pr-2">{r.cert}</td>
                                    <td className="py-1.5">{r.talk}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <p className="text-xs text-muted">{BRANCH_SWITCH_NOTE}</p>
                </div>
            )}
        </div>
    );
}
