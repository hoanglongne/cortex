'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { useFeatureTier } from '../hooks/useFeatureTier';
import { TIER_NOTE } from '../lib/tiers';
import { GiftOpen, Unlocked } from './brand/Art';

/**
 * One quiet note on Home when a feature tier opens (lib/tiers.ts): "Đã mở Luyện".
 * No dialog. The first look only records the tier the learner already has, so
 * someone who has been here for weeks is not told about places they know.
 */
export default function TierNote() {
    const { tier } = useFeatureTier();
    const seen = useLexicaStore((s) => s.tierSeen);
    const setSeen = useLexicaStore((s) => s.setTierSeen);

    useEffect(() => {
        if (seen < 0) setSeen(tier);
    }, [seen, tier, setSeen]);

    if (seen < 0 || tier <= seen || tier === 0) return null;
    const note = TIER_NOTE[tier];
    return (
        <div data-testid="tier-note" className="lx-soft rounded-[18px] bg-surface p-4 flex items-center gap-3">
            {tier === 1 ? <GiftOpen className="h-16 w-24 shrink-0" /> : <Unlocked className="h-16 w-24 shrink-0" />}
            <Link href={note.href} onClick={() => setSeen(tier)} className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-ink">{note.title} →</p>
                <p className="text-sm text-muted">{note.body}</p>
            </Link>
            <button onClick={() => setSeen(tier)} aria-label="Đóng" className="w-8 h-8 shrink-0 rounded-lg text-subtle hover:text-ink flex items-center justify-center">
                <X className="w-4 h-4" />
            </button>
        </div>
    );
}
