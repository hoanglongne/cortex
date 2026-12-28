'use client';

import { useCallback, useEffect, useState } from 'react';
import { BellRing, Check } from 'lucide-react';
import { capture } from '../lib/productAnalytics';
import { Button } from '../components/ui';
import { BlockSection, fieldClass } from '../components/ui/BlockSection';
import { TOPIC_BLOCK } from '../lib/brand';
import type { BuddyInfo } from '../lib/buddy';
import { CUES, cueLabel, planClear, planGet, planMute, planNudge, planSentence, planSet, planWatch, validTime, type Cue, type PlanView, type Watched } from '../lib/plan';

/**
 * "Kế hoạch nếu… thì…" (issue #283): say when I will study, and optionally who
 * watches. A watcher is told when I skip two days and can send one nudge a day,
 * which I can mute. Shown only to people with a real buddy.
 */
export default function PlanCard({ buddies, reloadKey }: { buddies: BuddyInfo[]; reloadKey: number }) {
    const [view, setView] = useState<PlanView | null>(null);
    const [watched, setWatched] = useState<Watched[]>([]);
    const [editing, setEditing] = useState(false);
    const [cue, setCue] = useState<Cue>('dinner');
    const [time, setTime] = useState('20:00');
    const [watcher, setWatcher] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [sent, setSent] = useState<Record<string, boolean>>({});

    const load = useCallback(async () => {
        const [v, w] = await Promise.allSettled([planGet(), planWatch()]);
        if (v.status === 'fulfilled') {
            setView(v.value);
            if (v.value.returned > 0) capture('buddy_nudge_returned', { n: v.value.returned });
            if (v.value.nudge) capture('buddy_nudge_seen');
        } else setView({ plan: null, nudge: null, returned: 0 });
        if (w.status === 'fulfilled') setWatched(w.value);
    }, []);
    useEffect(() => {
        const t = setTimeout(() => void load(), 0);
        return () => clearTimeout(t);
    }, [load, reloadKey]);

    if (view === null) return null;
    const plan = view.plan;

    const run = async (fn: () => Promise<unknown>, done?: () => void) => {
        setBusy(true);
        setError('');
        try {
            await fn();
            done?.();
            await load();
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setBusy(false);
        }
    };
    const startEdit = () => {
        setCue(plan?.cue ?? 'dinner');
        setTime(plan?.at_time ?? '20:00');
        setWatcher(plan?.watcher ?? '');
        setEditing(true);
    };
    const save = () =>
        run(
            () => planSet(cue, time, watcher || null),
            () => {
                capture('buddy_plan_set', { cue, watcher: Boolean(watcher) });
                setEditing(false);
            },
        );

    return (
        <BlockSection data-testid="plan-card" color={TOPIC_BLOCK.money} title="Kế hoạch học" icon={<BellRing />}>

            {view.nudge && (
                <p data-testid="plan-nudge" className="mb-3 rounded-2xl border-2 border-[var(--outline)] bg-[var(--topic-love)] p-3 font-bold leading-snug text-[var(--on-block)]">
                    {view.nudge.from_name ?? 'Bạn học'} nhắc bạn: hôm nay học một chút nhé.
                </p>
            )}

            {!editing && (
                <div>
                    {plan ? (
                        <>
                            <p className="text-[17px] font-bold leading-snug text-ink">{planSentence(plan)}</p>
                            <p className="mt-1 text-sm text-muted">{plan.watcher_name ? `${plan.watcher_name} theo dõi. Lỡ 2 ngày, bạn ấy được báo.` : 'Chưa có ai theo dõi.'}</p>
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                                <Button tone="secondary" size="sm" onClick={startEdit}>
                                    Sửa
                                </Button>
                                {plan.watcher && (
                                    <Button tone="secondary" size="sm" onClick={() => void run(() => planMute(!plan.muted))} disabled={busy}>
                                        {plan.muted ? 'Bật lại nhắc' : 'Tắt nhắc'}
                                    </Button>
                                )}
                                <button onClick={() => void run(planClear)} disabled={busy} className="h-9 px-2 text-sm font-bold text-danger">
                                    Xoá kế hoạch
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <p className="text-[15px] leading-snug text-ink-2">Đặt trước khi nào bạn học, người ta giữ được thói quen tốt hơn. Có thể nhờ một bạn theo dõi.</p>
                            <Button tone="secondary" onClick={startEdit} className="mt-3">
                                Đặt kế hoạch
                            </Button>
                        </>
                    )}
                </div>
            )}

            {editing && (
                <div className="space-y-2.5 text-[15px]">
                    <label className="flex items-center gap-2">
                        <span className="w-20 shrink-0 whitespace-nowrap font-bold text-ink">Nếu</span>
                        <select value={cue} onChange={(e) => { const c = e.target.value as Cue; setCue(c); setTime(CUES.find((x) => x.id === c)?.time ?? time); }} className={`${fieldClass} h-11 min-w-0 flex-1`}>
                            {CUES.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.label}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="flex items-center gap-2">
                        <span className="w-20 shrink-0 whitespace-nowrap font-bold text-ink">Thì học lúc</span>
                        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={`${fieldClass} h-11 min-w-0 flex-1`} />
                    </label>
                    <label className="flex items-center gap-2">
                        <span className="w-20 shrink-0 whitespace-nowrap font-bold text-ink">Theo dõi</span>
                        <select value={watcher} onChange={(e) => setWatcher(e.target.value)} className={`${fieldClass} h-11 min-w-0 flex-1`}>
                            <option value="">Không ai</option>
                            {buddies.map((b) => (
                                <option key={b.id} value={b.id}>
                                    {b.nickname}
                                </option>
                            ))}
                        </select>
                    </label>
                    <div className="flex gap-2">
                        <Button onClick={() => void save()} disabled={busy || !validTime(time)} className="flex-1">
                            Lưu
                        </Button>
                        <Button tone="secondary" onClick={() => setEditing(false)}>
                            Thôi
                        </Button>
                    </div>
                </div>
            )}
            {error && <p className="mt-2 text-sm font-medium text-danger">{error}</p>}

            {watched.length > 0 && (
                <ul className="mt-4 divide-y-[1.5px] divide-line border-t-[1.5px] border-line">
                    {watched.map((w) => (
                        <li key={w.user_id} data-testid="plan-watched" className="flex items-center gap-3 py-3 text-[15px] leading-snug">
                            <p className="min-w-0 flex-1 text-ink">
                                <b>{w.name ?? 'Bạn học'}</b> đã lỡ {w.missed} ngày. <span className="text-sm text-muted">Kế hoạch: {cueLabel(w.cue).toLowerCase()}, {w.at_time}.</span>
                            </p>
                            {w.muted ? (
                                <span className="shrink-0 text-sm text-muted">Đã tắt nhắc</span>
                            ) : w.nudged_today || sent[w.user_id] ? (
                                <span className="flex shrink-0 items-center gap-1 text-sm text-muted">
                                    <Check className="h-3.5 w-3.5" /> Đã nhắc
                                </span>
                            ) : (
                                <Button
                                    tone="secondary"
                                    size="sm"
                                    onClick={() =>
                                        void run(() => planNudge(w.user_id), () => {
                                            setSent((s) => ({ ...s, [w.user_id]: true }));
                                            capture('buddy_nudge_sent', { missed: w.missed });
                                        })
                                    }
                                    disabled={busy}
                                    className="shrink-0"
                                >
                                    Nhắc nhẹ
                                </Button>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </BlockSection>
    );
}
