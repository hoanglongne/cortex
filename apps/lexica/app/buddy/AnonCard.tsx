'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, UserRound } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { capture } from '../lib/productAnalytics';
import { anonJoin, anonLeave, anonReport, anonStatus, eloToLevel, pairActivity, type AnonView } from '../lib/anon';
import { Emblem } from '../components/brand/Emblem';
import { Button } from '../components/ui';
import { BlockSection } from '../components/ui/BlockSection';
import { TOPIC_BLOCK } from '../lib/brand';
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
            <BlockSection data-testid="anon-card" color={TOPIC_BLOCK.study} title="Bạn học ẩn danh" icon={<UserRound />}>
                <div className="flex items-center gap-3">
                <p className="min-w-0 flex-1 text-[15px] leading-snug text-muted">
                    {intro}Ghép với một người lạ cùng trình độ. Hai bạn chỉ thấy biệt danh ngẫu nhiên, không có tin nhắn: chỉ đố từ và đua bản ghi. Dừng được bất cứ lúc nào.
                </p>
                <span className="shrink-0 rounded-[20px] border-2 border-[var(--outline)] p-1" style={{ background: TOPIC_BLOCK.study }}>
                    <Emblem pose="nghi" className="h-20 w-20" />
                </span>
                </div>
                <Button
                    tone="secondary"
                    onClick={() => void run(() => anonJoin(eloToLevel(elo)), () => capture('buddy_anon_opt_in', { level: eloToLevel(elo) }))}
                    disabled={busy}
                    className="mt-4 w-full"
                >
                    {busy && <Loader2 className="h-4 w-4 animate-spin" />} Ghép bạn cho mình
                </Button>
                {error && <p className="mt-2 text-sm font-medium text-danger">{error}</p>}
            </BlockSection>
        );
    }

    if (view.state === 'waiting') {
        return (
            <BlockSection data-testid="anon-card" color={TOPIC_BLOCK.study} title="Bạn học ẩn danh" icon={<UserRound />}>
                <p className="flex items-center gap-3 text-[15px] leading-snug text-muted">
                    <Loader2 className="h-5 w-5 shrink-0 animate-spin text-ink" /> Đang tìm người cùng trình độ. Có thể mất vài giờ: lúc có người, bạn sẽ thấy ở đây.
                </p>
                <Button tone="secondary" size="sm" onClick={() => void run(anonLeave, () => capture('buddy_anon_left', { reason: 'cancel_wait' }))} disabled={busy} className="mt-3">
                    Dừng tìm
                </Button>
                {error && <p className="mt-2 text-sm font-medium text-danger">{error}</p>}
            </BlockSection>
        );
    }

    const pair = view.pair;
    const activity = pairActivity(pair, now);
    const buddy: BuddyInfo = { id: pair.partner, nickname: pair.alias, pairId: pair.id, duoStreak: 0, targetWords: 0, today: null };
    const days = Math.max(0, Math.floor((now - Date.parse(pair.since)) / 86_400_000));
    return (
        <BlockSection data-testid="anon-card" color={TOPIC_BLOCK.study} title="Bạn học ẩn danh" icon={<UserRound />}>
            <p className="text-[17px] leading-snug text-ink">
                Bạn đang học cùng <b>{pair.alias}</b>. <span className="text-[15px] text-muted">Biệt danh của bạn với bạn ấy: {pair.my_alias}.</span>
            </p>
            <p data-testid="anon-activity" className={`mt-1.5 text-sm ${activity.warn ? 'font-bold text-danger' : 'text-muted'}`}>
                {activity.text}
            </p>
            <GivePanel buddy={buddy} onDone={() => undefined} modes={['quiz']} />
            <p className="mt-2.5 text-sm text-muted">Muốn đua, gửi bản ghi từ màn tóm tắt sau mỗi phiên ôn.</p>
            {confirm === null ? (
                <div className="mt-3 flex gap-2">
                    <Button tone="secondary" size="sm" onClick={() => setConfirm('leave')}>
                        Dừng ghép
                    </Button>
                    <Button tone="secondary" size="sm" onClick={() => setConfirm('report')}>
                        Báo cáo
                    </Button>
                </div>
            ) : (
                <div role="alert" className="mt-3 rounded-2xl border-2 border-[var(--outline)] bg-surface-2 p-3.5 text-[15px] leading-snug">
                    <p className="text-ink">{confirm === 'leave' ? `Dừng học cùng ${pair.alias}? Bạn ấy sẽ được ghép với người khác.` : `Báo cáo ${pair.alias}? Cặp này kết thúc và hai bạn không bao giờ được ghép lại.`}</p>
                    <div className="mt-3 flex gap-2">
                        <button
                            onClick={() =>
                                void run(
                                    confirm === 'leave' ? anonLeave : () => anonReport('reported from the card'),
                                    () => capture(confirm === 'leave' ? 'buddy_anon_left' : 'buddy_anon_reported', { reason: confirm, days }),
                                )
                            }
                            disabled={busy}
                            className="lx-press h-9 rounded-xl bg-ink px-3 text-sm font-extrabold text-bg disabled:opacity-50"
                        >
                            {confirm === 'leave' ? 'Dừng ghép' : 'Báo cáo'}
                        </button>
                        <Button tone="secondary" size="sm" onClick={() => setConfirm(null)}>
                            Thôi
                        </Button>
                    </div>
                </div>
            )}
            {error && <p className="mt-2 text-sm font-medium text-danger">{error}</p>}
        </BlockSection>
    );
}
