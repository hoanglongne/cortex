'use client';

import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { ownWords, type Read } from '../lib/dial/reads';

const FIRST = 4;

/** Ready texts, one tap each: how long it takes and how many of the learner's own words are in it. */
export default function ReadList({ reads, onPick, disabled }: { reads: Read[]; onPick: (r: Read) => void; disabled?: boolean }) {
    const learned = useLexicaStore((s) => s.learnedWords);
    const unit = useLexicaStore((s) => (s.path?.branch === 'talk' ? 'cụm' : 'từ'));
    const [all, setAll] = useState(false);
    if (reads.length === 0) return null;
    return (
        <section aria-labelledby="blend-reads" className="pt-2">
            <h2 id="blend-reads" className="mb-3 text-2xl font-extrabold tracking-[-0.03em]">Đọc ngay</h2>
            <ul className="lx-soft divide-y divide-line overflow-hidden rounded-[20px] bg-surface">
                {(all ? reads : reads.slice(0, FIRST)).map((r) => {
                    const own = ownWords(r, learned);
                    return (
                        <li key={r.id}>
                            <button onClick={() => onPick(r)} disabled={disabled} data-testid="blend-read" className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left disabled:opacity-60">
                                <span className="min-w-0 flex-1">
                                    <span className="block text-lg font-bold leading-tight">{r.title}</span>
                                    <span className="mt-0.5 block text-sm text-muted">{r.minutes} phút · {own > 0 ? `${own} ${unit} của bạn` : `${r.cards.length} ${unit} mới`}</span>
                                </span>
                                <ArrowRight className="h-5 w-5 shrink-0" />
                            </button>
                        </li>
                    );
                })}
            </ul>
            {!all && reads.length > FIRST && (
                <button onClick={() => setAll(true)} className="mt-1 min-h-11 text-sm font-bold underline underline-offset-4">Xem cả {reads.length} bài</button>
            )}
        </section>
    );
}
