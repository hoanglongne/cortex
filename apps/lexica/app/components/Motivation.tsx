'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Ghost, LayoutGrid, Sparkles, Users } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { useEconomy } from '../lib/engagement/economy';
import { getRival } from '../lib/engagement/ghost';
import { buildSets, setProgress } from '../lib/engagement/collection';
import { getAlbumCards, getCurrentDrop, useContentVersion } from '../lib/content/repository';

/**
 * The game layer on Home (docs/LEXICA_DIRECTION.md, "Bố cục"): streak,
 * wallet, the next Album set and yesterday's run, kept but behind learning.
 * A compact strip at the end of the phone screen, a narrow column on desktop.
 */
export default function Motivation({ variant }: { variant: 'strip' | 'column' }) {
    const version = useContentVersion();
    const cardProgress = useLexicaStore((s) => s.cardProgress);
    const wallet = useEconomy((s) => s.state?.wallet ?? null);
    const [rival] = useState(() => (typeof window === 'undefined' ? null : getRival()));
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

    if (variant === 'strip') {
        return (
            <section data-testid="motivation-strip" aria-label="Động lực" className="lx-soft w-full rounded-[18px] bg-surface-2 px-4 py-3 flex items-center gap-4 overflow-x-auto text-xs text-muted">
                {wallet && (
                    <span className="flex items-center gap-1 shrink-0">
                        <Sparkles className="w-3.5 h-3.5" /> {wallet.dust} Bụi
                    </span>
                )}
                {nextSet && (
                    <Link href="/learned?view=album" className="flex items-center gap-1 shrink-0 hover:text-ink">
                        <LayoutGrid className="w-3.5 h-3.5" /> Album {nextSet.owned}/{nextSet.total}
                    </Link>
                )}
                {rival && (
                    <span className="flex items-center gap-1 shrink-0">
                        <Ghost className="w-3.5 h-3.5" /> {rival.short}: {rival.run.score}đ
                    </span>
                )}
                <Link href="/buddy" className="flex items-center gap-1 shrink-0 hover:text-ink">
                    <Users className="w-3.5 h-3.5" /> Bạn học
                </Link>
            </section>
        );
    }

    // One quiet row: where the collection and the study friends are. Bụi, Hộp and the rival live on the Album page.
    return (
        <aside data-testid="motivation-column" aria-label="Sưu tầm và bạn học" className="lx-soft hidden lg:flex items-center justify-between gap-3 rounded-[18px] bg-surface-2 px-4 py-3 text-sm text-muted w-full">
            <Link href="/learned?view=album" className="flex min-w-0 items-center gap-2 hover:text-ink">
                <LayoutGrid className="w-4 h-4 shrink-0" />
                <span className="truncate">{nextSet ? `Album ${nextSet.owned}/${nextSet.total}` : 'Album'}</span>
            </Link>
            <Link href="/buddy" className="flex shrink-0 items-center gap-2 hover:text-ink">
                <Users className="w-4 h-4" /> Bạn học
            </Link>
        </aside>
    );
}
