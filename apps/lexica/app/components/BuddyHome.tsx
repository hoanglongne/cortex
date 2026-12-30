'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Check, ChevronRight, Plus, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getMyBuddies, type BuddyInfo } from '../lib/buddy';
import { TOPIC_BLOCK as C } from '../lib/brand';
import { BlockTile, TileText } from './ui/BlockTile';

const COLORS = [C.work, C.love, C.money, C.study, C.food];
/** The last list read, so going back Home shows the friends at once. */
let last: { user: string; list: BuddyInfo[] } | null = null;

const met = (b: BuddyInfo) => Boolean(b.today?.goal_met);
const studied = (b: BuddyInfo) => Boolean(b.today && (b.today.words_swiped > 0 || b.today.goal_met));

/** What the friends are doing today, in one line. */
export function buddyLine(list: BuddyInfo[]): string {
    const done = list.filter(met);
    if (done.length === list.length) return list.length === 1 ? `${done[0].nickname} học xong rồi, tới lượt bạn` : 'Mọi người học xong rồi, tới lượt bạn';
    if (done.length > 0) return `${done[0].nickname}${done.length > 1 ? ` và ${done.length - 1} bạn nữa` : ''} đã học xong hôm nay`;
    const on = list.filter(studied);
    if (on.length > 0) return `${on[0].nickname} đang học`;
    return list.length === 1 ? `${list[0].nickname} chưa học hôm nay, nhắc một câu nhé` : 'Chưa ai học hôm nay, bạn mở hàng nhé';
}

/** Bạn học on Home: who studied today, or an invitation while there is nobody. */
export default function BuddyHome() {
    const { user, loading } = useAuth();
    const id = user?.id ?? null;
    const [list, setList] = useState<BuddyInfo[] | null>(null);
    useEffect(() => {
        if (!id) return;
        let live = true;
        getMyBuddies(id).then(
            (l) => {
                last = { user: id, list: l };
                if (live) setList(l);
            },
            () => live && setList([]),
        );
        return () => {
            live = false;
        };
    }, [id]);
    const shown = list ?? (last && last.user === id ? last.list : null);
    // Nothing is claimed before it is known
    if (loading || (id && !shown)) return null;

    if (!shown || shown.length === 0) {
        return (
            <BlockTile href="/buddy" data-testid="buddy-home" color={C.people} className="min-h-[92px] w-full items-center justify-between gap-3 px-[18px] py-3.5">
                <TileText title="Rủ một người bạn" hint="Cùng giữ chuỗi, thách nhau 2 phút" />
                <span aria-hidden className="flex shrink-0">
                    <span className="h-12 w-12 rounded-full border-2 border-[var(--on-block)] bg-accent" />
                    <span className="-ml-3 grid h-12 w-12 place-items-center rounded-full border-2 border-dashed border-[var(--on-block)] bg-white"><Plus className="h-6 w-6" strokeWidth={3} /></span>
                </span>
            </BlockTile>
        );
    }
    const streak = Math.max(...shown.map((b) => b.duoStreak));
    return (
        <Link href="/buddy" data-testid="buddy-home" className="lx-hard lx-press block w-full rounded-[24px] bg-surface p-4">
            <span className="flex items-center justify-between gap-2">
                <span className="text-xl font-extrabold tracking-[-0.03em] text-ink">Bạn học</span>
                <span className="flex items-center gap-1 text-sm font-bold text-ink">
                    {streak > 0 && <><Zap className="h-4 w-4" /> Chuỗi đôi {streak} ngày</>}
                    <ChevronRight className="h-4 w-4" />
                </span>
            </span>
            <span className="mt-3 flex items-center gap-3">
                <span className="flex shrink-0">
                    {shown.map((b, i) => (
                        <span key={b.id} title={b.nickname} className={`relative grid h-11 w-11 place-items-center rounded-full border-2 border-[var(--outline)] text-lg font-extrabold uppercase text-[var(--on-block)] ${i ? '-ml-2' : ''}`} style={{ background: COLORS[i % COLORS.length] }}>
                            {[...b.nickname][0]}
                            {met(b) && <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full border-2 border-[var(--outline)] bg-accent"><Check className="h-3 w-3" strokeWidth={4} /></span>}
                        </span>
                    ))}
                </span>
                <span data-prose className="min-w-0 text-[15px] font-medium leading-snug text-ink-2">{buddyLine(shown)}</span>
            </span>
        </Link>
    );
}
