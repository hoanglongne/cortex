'use client';

import { useLexicaStore } from '../store/lexicaStore';
import { talkRanOut } from '../lib/journey/talkLeft';
import { capture } from '../lib/productAnalytics';

/**
 * Home: a Giao tiếp learner has seen every phrase at their level (issue #218).
 * Offers Chứng chỉ instead of leaving them with an empty deck.
 */
export default function TalkRanOutCard() {
    const path = useLexicaStore((s) => s.path);
    const progress = useLexicaStore((s) => s.cardProgress);
    const known = useLexicaStore((s) => s.knownWords);
    const setPath = useLexicaStore((s) => s.setPath);
    if (!path || !talkRanOut(path, progress, known)) return null;
    return (
        <section data-testid="talk-ran-out" className="lx-soft w-full rounded-[18px] bg-surface p-4">
            <p className="text-sm font-medium text-ink">Bạn đã học hết cụm Giao tiếp</p>
            <p className="mt-1 text-xs text-muted">Các cụm đã học vẫn được ôn đúng hạn. Muốn học từ mới tiếp, chuyển sang nhánh Chứng chỉ (từ học thuật). Đổi lại được trong Cài đặt.</p>
            <button
                onClick={() => {
                    capture('talk_ran_out_switch', { level: path.level });
                    setPath({ ...path, branch: 'cert' });
                }}
                className="lx-hard lx-press mt-3 inline-flex h-9 items-center rounded-lg bg-accent px-4 text-sm font-extrabold text-on-accent"
            >
                Học từ Chứng chỉ
            </button>
        </section>
    );
}
