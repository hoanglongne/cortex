'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { LayoutGrid } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { buildSets, setProgress } from '../lib/engagement/collection';
import { getAlbumCards, getCurrentDrop, useContentVersion } from '../lib/content/repository';

/** Desktop Home: the next Album set, one quiet row. Bụi, Hộp and the rival live on the Album page. */
export default function Motivation() {
    const version = useContentVersion();
    const cardProgress = useLexicaStore((s) => s.cardProgress);
    const nextSet = useMemo(() => {
        void version;
        const drop = getCurrentDrop();
        let best: { label: string; owned: number; total: number } | null = null;
        for (const set of buildSets(getAlbumCards(useLexicaStore.getState().cardProgress), drop ? { [drop.id]: drop.title } : {})) {
            const p = setProgress(set, cardProgress);
            if (p.complete) continue;
            if (!best || p.total - p.owned < best.total - best.owned) best = { label: set.label, owned: p.owned, total: p.total };
        }
        return best;
    }, [version, cardProgress]);

    return (
        <aside data-testid="motivation-column" aria-label="Sưu tầm" className="lx-soft hidden lg:flex items-center justify-between gap-3 rounded-[18px] bg-surface-2 px-4 py-3 text-sm text-muted w-full">
            <Link href="/learned?view=album" className="flex min-w-0 items-center gap-2 hover:text-ink">
                <LayoutGrid className="w-4 h-4 shrink-0" />
                <span className="truncate">{nextSet ? `Album ${nextSet.owned}/${nextSet.total}` : 'Album'}</span>
            </Link>
        </aside>
    );
}
