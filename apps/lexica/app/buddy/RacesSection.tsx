'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Flag, Loader2 } from 'lucide-react';
import { raceInbox, raceLine, sortRaces, type RaceListItem } from '../lib/race';

/** "Đua bản ghi": races waiting for me, races I sent, and how finished ones ended (issue #279). Hidden when there are none. */
export default function RacesSection({ reloadKey }: { reloadKey: number }) {
    const [list, setList] = useState<RaceListItem[] | null>(null);
    const [now] = useState(() => Date.now());
    useEffect(() => {
        let live = true;
        raceInbox().then(
            (r) => live && setList(r),
            () => live && setList([]),
        );
        return () => {
            live = false;
        };
    }, [reloadKey]);

    const rows = sortRaces(list ?? []);
    if (list !== null && rows.length === 0) return null;
    return (
        <section data-testid="races" className="lx-soft rounded-[18px] bg-surface p-4">
            <h2 className="flex items-center gap-2 font-semibold text-ink">
                <Flag className="h-4 w-4 text-accent" /> Đua bản ghi
            </h2>
            {list === null ? (
                <div className="flex justify-center py-4">
                    <Loader2 className="h-5 w-5 animate-spin text-accent" />
                </div>
            ) : (
                <ul className="mt-2 divide-y divide-line">
                    {rows.map((r) => {
                        const line = raceLine(r, now);
                        return (
                            <li key={r.id} className="py-2.5">
                                <Link href={`/buddy/race?id=${encodeURIComponent(r.id)}`} className="flex items-center justify-between gap-3">
                                    <span className="min-w-0">
                                        <span className="block truncate text-sm font-semibold text-ink">{r.with_name ?? 'Bạn học'}</span>
                                        <span className={`block text-xs ${line.tone === 'warn' ? 'text-warning' : line.tone === 'accent' ? 'text-accent' : 'text-muted'}`}>{line.text}</span>
                                    </span>
                                    <span className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold ${line.action === 'play' ? 'bg-accent text-on-accent' : 'border border-line text-ink-2'}`}>
                                        {line.action === 'play' ? 'Chơi' : line.action === 'result' ? 'Kết quả' : line.action === 'wait' ? 'Xem' : 'Mở'}
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}
