'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, UserRound } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { capture } from '../lib/productAnalytics';
import { anonJoin, anonLeave, anonReport, anonStatus, eloToLevel, pairActivity, type AnonView } from '../lib/anon';
import type { BuddyInfo } from '../lib/buddy';
import { GivePanel } from './Social';

const POLL_MS = 30_000;

/**
 * "Bạn học ẩn danh" (issue #280): for someone with no buddy. Opt in, get
 * paired with a stranger of a similar level, see only an alias, quiz and race
 * with fixed buttons. Leave any time; report ends it and blocks both ways.
 */
export default function AnonCard({ hasBuddies, onChange }: { hasBuddies: boolean; onChange: (paired: boolean) => void }) {
    const elo = useLexicaStore((s) => s.userStats.currentElo);
    const [view, setView] = useState<AnonView | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [confirm, setConfirm] = useState<'leave' | 'report' | null>(null);
    const [now] = useState(() => Date.now());
    const last = useRef<AnonView['state'] | null>(null);

    const apply = useCallback(
        (v: AnonView) => {
            if (last.current === 'waiting' && v.state === 'paired') capture('buddy_anon_matched', { level: v.level });
            last.current = v.state;
            setView(v);
            onChange(v.state === 'paired');
        },
        [onChange],
    );

    // The state on opening, and every 30 s while waiting (the server pairs whoever asks)
    useEffect(() => {
        let live = true;
        const ask = () => anonStatus().then((v) => live && apply(v), () => live && setView((cur) => cur ?? { state: 'off' }));
        const t0 = setTimeout(ask, 0);
        const t = setInterval(() => {
            if (last.current === 'waiting' && document.visibilityState === 'visible') void ask();
        }, POLL_MS);
        return () => {
            live = false;
            clearTimeout(t0);
            clearInterval(t);
        };
    }, [apply]);

    const run = async (f: () => Promise<AnonView>, after?: () => void) => {
        setBusy(true);
        setError('');
        try {
            apply(await f());
            after?.();
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setBusy(false);
            setConfirm(null);
        }
    };

    if (!view) return null;

    const intro = hasBuddies ? 'Muốn thêm một người học cùng? ' : 'Chưa có bạn học? ';

    if (view.state === 'off') {
        return (
            <section data-testid="anon-card" className="lx-soft rounded-[18px] bg-surface p-4">
                <h2 className="flex items-center gap-2 font-semibold text-ink">
                    <UserRound className="h-4 w-4 text-accent" /> Bạn học ẩn danh
                </h2>
                <p className="mt-1 text-sm text-muted">
                    {intro}Ghép với một người lạ cùng trình độ. Hai bạn chỉ thấy biệt danh ngẫu nhiên, không có tin nhắn: chỉ đố từ và đua bản ghi. Dừng được bất cứ lúc nào.
                </p>
                <button
                    onClick={() => void run(() => anonJoin(eloToLevel(elo)), () => capture('buddy_anon_opt_in', { level: eloToLevel(elo) }))}
                    disabled={busy}
                    className="lx-hard lx-press mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent font-extrabold text-on-accent disabled:opacity-50"
                >
                    {busy && <Loader2 className="h-4 w-4 animate-spin" />} Ghép bạn cho mình
                </button>
                {error && <p className="mt-2 text-xs text-danger">{error}</p>}
            </section>
        );
    }

    if (view.state === 'waiting') {
        return (
            <section data-testid="anon-card" className="lx-soft rounded-[18px] bg-surface p-4">
                <h2 className="flex items-center gap-2 font-semibold text-ink">
                    <UserRound className="h-4 w-4 text-accent" /> Bạn học ẩn danh
                </h2>
                <p className="mt-1 flex items-center gap-2 text-sm text-muted">
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin text-accent" /> Đang tìm người cùng trình độ. Có thể mất vài giờ: lúc có người, bạn sẽ thấy ở đây.
                </p>
                <button onClick={() => void run(anonLeave, () => capture('buddy_anon_left', { reason: 'cancel_wait' }))} disabled={busy} className="mt-3 h-9 rounded-lg border border-line px-3 text-sm text-ink-2 disabled:opacity-50">
                    Dừng tìm
                </button>
                {error && <p className="mt-2 text-xs text-danger">{error}</p>}
            </section>
        );
    }

    const pair = view.pair;
    const activity = pairActivity(pair, now);
    const buddy: BuddyInfo = { id: pair.partner, nickname: pair.alias, pairId: pair.id, duoStreak: 0, targetWords: 0, today: null };
    const days = Math.max(0, Math.floor((now - Date.parse(pair.since)) / 86_400_000));
    return (
        <section data-testid="anon-card" className="lx-soft rounded-[18px] bg-surface p-4">
            <h2 className="flex items-center gap-2 font-semibold text-ink">
                <UserRound className="h-4 w-4 text-accent" /> Bạn học ẩn danh
            </h2>
            <p className="mt-1 text-sm text-ink">
                Bạn đang học cùng <b>{pair.alias}</b>. <span className="text-muted">Biệt danh của bạn với bạn ấy: {pair.my_alias}.</span>
            </p>
            <p data-testid="anon-activity" className={`mt-1 text-xs ${activity.warn ? 'text-warning' : 'text-muted'}`}>
                {activity.text}
            </p>
            <GivePanel buddy={buddy} onDone={() => undefined} modes={['quiz']} />
            <p className="mt-2 text-xs text-muted">Muốn đua, gửi bản ghi từ màn tóm tắt sau mỗi phiên ôn.</p>
            {confirm === null ? (
                <div className="mt-3 flex gap-2 text-xs">
                    <button onClick={() => setConfirm('leave')} className="h-8 rounded-lg border border-line px-3 text-ink-2">
                        Dừng ghép
                    </button>
                    <button onClick={() => setConfirm('report')} className="h-8 rounded-lg border border-line px-3 text-ink-2">
                        Báo cáo
                    </button>
                </div>
            ) : (
                <div role="alert" className="mt-3 rounded-lg bg-surface-2 p-3 text-sm">
                    <p className="text-ink">{confirm === 'leave' ? `Dừng học cùng ${pair.alias}? Bạn ấy sẽ được ghép với người khác.` : `Báo cáo ${pair.alias}? Cặp này kết thúc và hai bạn không bao giờ được ghép lại.`}</p>
                    <div className="mt-2 flex gap-2">
                        <button
                            onClick={() =>
                                void run(
                                    confirm === 'leave' ? anonLeave : () => anonReport('reported from the card'),
                                    () => capture(confirm === 'leave' ? 'buddy_anon_left' : 'buddy_anon_reported', { reason: confirm, days }),
                                )
                            }
                            disabled={busy}
                            className="h-8 rounded-lg bg-ink px-3 font-bold text-bg disabled:opacity-50"
                        >
                            {confirm === 'leave' ? 'Dừng ghép' : 'Báo cáo'}
                        </button>
                        <button onClick={() => setConfirm(null)} className="h-8 rounded-lg border border-line px-3 text-ink-2">
                            Thôi
                        </button>
                    </div>
                </div>
            )}
            {error && <p className="mt-2 text-xs text-danger">{error}</p>}
        </section>
    );
}
