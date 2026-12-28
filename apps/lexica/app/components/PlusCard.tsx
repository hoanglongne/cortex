'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { capture } from '../lib/productAnalytics';
import { daysLeft, expiresSoon, formatDate, formatVnd, plusOffer, usePlusOpen, usePlusStatus, type PlusPlan } from '../lib/plus';

/**
 * Where Plus is offered without being asked for (docs/LEXICA_PLUS_PLAN.md §4): the day-14 checkpoint
 * and, once, when Plus is about to run out. Always two buttons of the same size ("Xem Plus", "Để sau"),
 * never in onboarding or in the middle of a session, and a "later" is remembered.
 */
const KEY = (id: string) => `lexica-plus-card-${id}`;
const dismissed = (id: string) => {
    try {
        return localStorage.getItem(KEY(id)) !== null;
    } catch {
        return false;
    }
};
const remember = (id: string) => {
    try {
        localStorage.setItem(KEY(id), String(Date.now()));
    } catch {
        // Private mode: it may show again next visit
    }
};

function Card({ id, at, title, body }: { id: string; at: 'day14' | 'expiry'; title: string; body: React.ReactNode }) {
    const [hidden, setHidden] = useState(true);
    useEffect(() => {
        // Read after mount: the saved "later" lives in this browser only.
        void Promise.resolve(dismissed(id)).then((gone) => {
            setHidden(gone);
            if (!gone) capture('plus_card_view', { at });
        });
    }, [id, at]);
    if (hidden) return null;
    const later = () => {
        remember(id);
        setHidden(true);
        capture('plus_card_dismiss', { at });
    };
    const btn = 'lx-press inline-flex h-10 flex-1 items-center justify-center rounded-xl px-4 font-semibold';
    return (
        <section data-testid={`plus-card-${at}`} className="lx-soft rounded-[18px] bg-surface p-4">
            <p className="flex items-center gap-2 font-semibold text-ink"><Sparkles className="h-4 w-4 text-accent" /> {title}</p>
            <p className="mt-1 text-sm text-muted">{body}</p>
            <div className="mt-3 flex gap-2">
                <Link href={`/plus?from=${at}`} className={`${btn} lx-hard bg-accent text-on-accent`}>Xem Plus</Link>
                <button type="button" onClick={later} className={`${btn} lx-soft bg-surface-2 text-ink`}>Để sau</button>
            </div>
        </section>
    );
}

/** Day-14 checkpoint: what the learner has done, with the real number, and what Plus adds. Not shown to Plus learners or before sale. */
export function Day14PlusCard({ remembered }: { remembered: number }) {
    const open = usePlusOpen();
    const status = usePlusStatus();
    const [month, setMonth] = useState<PlusPlan | null>(null);
    useEffect(() => {
        let live = true;
        void plusOffer().then((o) => live && setMonth(o?.plans.find((p) => p.id === 'm1') ?? null));
        return () => {
            live = false;
        };
    }, []);
    if (!open || status?.plus || remembered < 1) return null;
    return (
        <Card
            id="day14"
            at="day14"
            title={`${remembered} từ đã Nhớ sau 14 ngày`}
            body={`Học từ và ôn vẫn miễn phí. Plus thêm lượt AI chữa câu (30 lần mỗi ngày thay vì 5) và bài đọc viết riêng cho từ của bạn${month ? `, từ ${formatVnd(month.amount)}/tháng` : ''}.`}
        />
    );
}

/** After a session, when Plus ends within three days. Shown once per expiry date. */
export function ExpiryPlusCard() {
    const open = usePlusOpen();
    const status = usePlusStatus();
    if (!open || !status || !expiresSoon(status)) return null;
    const left = daysLeft(status.until);
    return (
        <Card
            id={`expiry-${status.until}`}
            at="expiry"
            title={`Plus của bạn còn ${left} ngày`}
            body={`Plus hết hạn ngày ${formatDate(status.until!)}. Mua thêm thì thời gian được cộng tiếp, không mất ngày nào. Hết hạn thì bạn về gói miễn phí, tiến độ học giữ nguyên.`}
        />
    );
}
