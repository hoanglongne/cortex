'use client';

import { useEffect, useState } from 'react';
import { Flag, Loader2 } from 'lucide-react';
import { BlockSection } from '../components/ui/BlockSection';
import { TOPIC_BLOCK } from '../lib/brand';
import PlayRow from './PlayRow';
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
        <BlockSection data-testid="races" color={TOPIC_BLOCK.work} title="Đua bản ghi" icon={<Flag />} bodyClassName="px-4 pb-2 pt-1">
            {list === null ? (
                <div className="flex justify-center py-4">
                    <Loader2 className="h-5 w-5 animate-spin text-ink" />
                </div>
            ) : (
                <ul className="divide-y-[1.5px] divide-line">
                    {rows.map((r) => (
                        <PlayRow key={r.id} href={`/buddy/race?id=${encodeURIComponent(r.id)}`} name={r.with_name ?? 'Bạn học'} line={raceLine(r, now)} />
                    ))}
                </ul>
            )}
        </BlockSection>
    );
}
