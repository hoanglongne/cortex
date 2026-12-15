'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Layers, X } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { blendTried, showBlendIntro } from '../lib/dial/seen';
import { localDate } from '../lib/engagement/ghost';
import { weekOf } from '../lib/journey/sightings';
import { capture } from '../lib/productAnalytics';

/**
 * Home: introduces Blend (issue #221). Shows the idea in one sentence, with a
 * Vietnamese line where one word is already English, and a button to try it.
 * Hidden once Blend was tried; × puts it away for the week.
 */
export default function BlendCard() {
    const words = useLexicaStore((s) => s.learnedWords.size);
    const dismissed = useLexicaStore((s) => s.tipsDismissed);
    const dismissTip = useLexicaStore((s) => s.dismissTip);
    const [tried, setTried] = useState<boolean | null>(null);
    const id = `blend-${weekOf(localDate())}`;
    const show = tried === false && showBlendIntro({ words, tried, dismissed: Boolean(dismissed[id]) });

    useEffect(() => {
        const t = setTimeout(() => setTried(blendTried()), 0);
        return () => clearTimeout(t);
    }, []);
    useEffect(() => {
        if (show) capture('blend_card_view', { from: 'home' });
    }, [show]);

    if (!show) return null;
    return (
        <section data-testid="blend-card" className="lx-soft w-full rounded-[18px] bg-surface p-4 flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-surface-2 text-accent flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4" />
            </span>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-ink">Đọc tiếng Việt, gặp từ của bạn</p>
                <p className="mt-1 text-xs text-muted">Dán một bài báo hoặc đoạn văn tiếng Việt. Blend đổi vài từ bạn đang học thành tiếng Anh ngay trong câu.</p>
                <p className="mt-2 rounded-lg bg-surface-2 px-3 py-2 text-[13px] leading-relaxed text-ink-2">
                    Ban giám đốc chọn phương án này vì nó <b lang="en" className="text-accent">feasible</b> và tiết kiệm chi phí.
                </p>
                <Link href="/blend?from=home" onClick={() => capture('blend_card_click', { from: 'home' })} className="lx-hard lx-press mt-3 inline-flex h-9 items-center rounded-lg bg-accent px-4 text-sm font-extrabold text-on-accent">
                    Thử Blend
                </Link>
            </div>
            <button onClick={() => dismissTip(id)} aria-label="Ẩn tuần này" className="p-1 text-subtle hover:text-ink">
                <X className="w-4 h-4" />
            </button>
        </section>
    );
}
