'use client';

import { getCard } from '../lib/content/repository';
import { TOPIC_BLOCK } from '../lib/brand';
import { REVIEW_DEBT } from '../lib/journey/today';
import { Emblem } from './brand/Emblem';
import { Button } from './ui';

/**
 * After the new words, when they opened the day: a short review is offered, never
 * forced. It shows the words that are slipping, since a name moves more than a count.
 */
export default function ReviewOffer({ ids, due, onStart, onLater }: { ids: string[]; due: number; onStart: () => void; onLater: () => void }) {
    const words = ids.map((id) => getCard(id)?.word.toLowerCase()).filter(Boolean);
    return (
        <section data-testid="review-offer" className="rounded-[28px] border-[2.5px] border-[var(--outline)] p-5 text-[var(--on-block)] shadow-[4px_4px_0_var(--outline)]" style={{ background: TOPIC_BLOCK.people }}>
            <div className="flex items-end justify-between gap-3">
                <h2 className="text-[34px] font-extrabold leading-[1.04] tracking-[-0.045em]">{ids.length === 1 ? 'Một từ' : `${ids.length} từ`} sắp quên</h2>
                <Emblem pose="nghi" className="h-24 w-24 shrink-0" />
            </div>
            <ul className="mt-3 flex flex-wrap gap-2">
                {words.map((w) => (
                    <li key={w} className="rounded-xl border-2 border-[var(--on-block)] bg-white px-3 py-1.5 font-extrabold">{w}</li>
                ))}
            </ul>
            <p className="mt-4 font-medium" data-prose>
                {due >= REVIEW_DEBT ? `Đang có ${due} từ chờ ôn. Mỗi ngày gỡ vài từ là vừa sức.` : 'Bạn từng nhớ các từ này rồi. Gặp lại một phút là giữ được.'}
            </p>
            <div className="mt-4 grid grid-cols-[1fr_auto] gap-2.5">
                <Button size="lg" data-testid="review-offer-start" onClick={onStart}>Ôn nhanh 1 phút</Button>
                <Button size="lg" tone="secondary" data-testid="review-offer-later" onClick={onLater}>Để mai</Button>
            </div>
        </section>
    );
}
