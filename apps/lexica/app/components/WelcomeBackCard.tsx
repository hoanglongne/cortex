'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { localDate } from '../lib/engagement/ghost';
import { countSteps } from '../lib/journey/steps';
import { haveLine, welcomeBack } from '../lib/journey/welcomeBack';
import { capture } from '../lib/productAnalytics';

/**
 * Home, after a few days away: a warm hello and what the learner already has.
 * It does not nag and does not talk about the streak; "×" puts it away until
 * the next time they are away. The session itself is the Today card below.
 */
export default function WelcomeBackCard() {
    const lastActivityDate = useLexicaStore((s) => s.lastActivityDate);
    const daysDone = useLexicaStore((s) => s.daysDone.length);
    const dismissed = useLexicaStore((s) => s.tipsDismissed);
    const journeys = useLexicaStore((s) => s.journeys);
    const dismissTip = useLexicaStore((s) => s.dismissTip);
    const [today] = useState(() => localDate());
    const card = welcomeBack({ lastActivityDate, today, daysDone, dismissed });
    const id = card?.id;
    const gap = card?.gap;

    useEffect(() => {
        if (id && gap !== undefined) capture('welcome_back', { gap_days: gap });
    }, [id, gap]);

    if (!card) return null;
    const have = haveLine(countSteps(journeys));

    return (
        <section data-testid="welcome-back" className="lx-soft w-full rounded-[18px] bg-surface p-4 flex items-start gap-3">
            <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-ink">Chào mừng bạn quay lại</p>
                <p className="mt-0.5 text-sm text-ink-2">
                    {have ?? 'Mỗi phiên là một bước nhỏ.'} Học vài phút hôm nay là đủ để nhớ lại, không cần bù những ngày đã qua.
                </p>
            </div>
            <button
                onClick={() => {
                    capture('welcome_back_dismiss', { gap_days: card.gap });
                    dismissTip(card.id);
                }}
                aria-label="Ẩn lời chào"
                className="p-1 text-subtle hover:text-ink"
            >
                <X className="w-4 h-4" />
            </button>
        </section>
    );
}
