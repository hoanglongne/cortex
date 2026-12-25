'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { BLEND_MIN_WORDS, blendTried } from '../lib/dial/seen';
import { capture } from '../lib/productAnalytics';

/**
 * Home: the way into Blend, the thing only Lexica does. Always there once the learner
 * has enough words for Blend to find some in a text (issue #221 showed it only until tried,
 * so people lost the way back).
 */
export default function BlendCard() {
    const words = useLexicaStore((s) => s.learnedWords.size);
    const [ready, setReady] = useState(false);
    const show = ready && words >= BLEND_MIN_WORDS;

    useEffect(() => {
        const t = setTimeout(() => setReady(true), 0);
        return () => clearTimeout(t);
    }, []);
    useEffect(() => {
        // Counts how many see it before their first try, not every visit to Home.
        if (show && !blendTried()) capture('blend_card_view', { from: 'home' });
    }, [show]);

    if (!show) return null;
    return (
        <Link
            href="/blend?from=home"
            data-testid="blend-card"
            onClick={() => capture('blend_card_click', { from: 'home' })}
            className="lx-hard lx-press block w-full rounded-[24px] bg-surface px-[18px] py-4 text-ink"
        >
            <span className="flex items-center justify-between gap-2 text-sm font-extrabold">
                Đọc tiếng Việt, gặp từ của bạn <ArrowRight className="h-5 w-5 shrink-0" />
            </span>
            <span data-prose className="mt-2 block text-[17px] font-medium leading-normal">
                Dán bài bất kỳ, Lexica <mark lang="en" className="rounded-[7px] bg-accent px-1.5 font-extrabold text-on-accent">blend</mark> những từ bạn đang học vào giữa câu.
            </span>
        </Link>
    );
}
