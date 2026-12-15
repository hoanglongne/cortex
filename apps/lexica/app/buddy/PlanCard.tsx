'use client';

import { useCallback, useEffect, useState } from 'react';
import { BellRing, Check } from 'lucide-react';
import { capture } from '../lib/productAnalytics';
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
        <section data-testid="plan-card" className="lx-soft rounded-[18px] bg-surface p-4">
            <h2 className="flex items-center gap-2 font-semibold text-ink">
                <BellRing className="h-4 w-4 text-accent" /> Kế hoạch học
            </h2>

            {view.nudge && (
                <p data-testid="plan-nudge" className="mt-2 rounded-lg bg-surface-2 p-2.5 text-sm text-ink">
                    {view.nudge.from_name ?? 'Bạn học'} nhắc bạn: hôm nay học một chút nhé.
                </p>
            )}

            {!editing && (
                <div className="mt-2 text-sm">
                    {plan ? (
                        <>
                            <p className="text-ink">{planSentence(plan)}</p>
                            <p className="mt-0.5 text-xs text-muted">{plan.watcher_name ? `${plan.watcher_name} theo dõi. Lỡ 2 ngày, bạn ấy được báo.` : 'Chưa có ai theo dõi.'}</p>
                            <div className="mt-2 flex flex-wrap gap-2 text-xs">
                                <button onClick={startEdit} className="h-8 rounded-lg border border-line px-3 text-ink-2">
                                    Sửa
                                </button>
                                {plan.watcher && (
                                    <button onClick={() => void run(() => planMute(!plan.muted))} disabled={busy} className="h-8 rounded-lg border border-line px-3 text-ink-2">
                                        {plan.muted ? 'Bật lại nhắc' : 'Tắt nhắc'}
                                    </button>
                                )}
                                <button onClick={() => void run(planClear)} disabled={busy} className="h-8 px-2 text-subtle hover:text-danger">
                                    Xoá kế hoạch
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <p className="text-ink-2">Đặt trước khi nào bạn học, người ta giữ được thói quen tốt hơn. Có thể nhờ một bạn theo dõi.</p>
                            <button onClick={startEdit} className="lx-hard lx-press mt-2 h-9 rounded-lg bg-accent px-4 text-sm font-extrabold text-on-accent">
                                Đặt kế hoạch
                            </button>
                        </>
                    )}
                </div>
            )}

            {editing && (
                <div className="mt-3 space-y-2 text-sm">
                    <label className="flex items-center gap-2">
                        <span className="w-24 shrink-0 whitespace-nowrap text-muted">Nếu</span>
                        <select value={cue} onChange={(e) => { const c = e.target.value as Cue; setCue(c); setTime(CUES.find((x) => x.id === c)?.time ?? time); }} className="lx-soft h-9 flex-1 rounded-lg bg-surface-2 px-2 text-ink">
                            {CUES.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.label}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="flex items-center gap-2">
                        <span className="w-24 shrink-0 whitespace-nowrap text-muted">Thì học lúc</span>
                        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="lx-soft h-9 flex-1 rounded-lg bg-surface-2 px-2 text-ink" />
                    </label>
                    <label className="flex items-center gap-2">
                        <span className="w-24 shrink-0 whitespace-nowrap text-muted">Theo dõi</span>
                        <select value={watcher} onChange={(e) => setWatcher(e.target.value)} className="lx-soft h-9 flex-1 rounded-lg bg-surface-2 px-2 text-ink">
                            <option value="">Không ai</option>
                            {buddies.map((b) => (
                                <option key={b.id} value={b.id}>
                                    {b.nickname}
                                </option>
                            ))}
                        </select>
                    </label>
                    <div className="flex gap-2">
                        <button onClick={() => void save()} disabled={busy || !validTime(time)} className="h-9 flex-1 rounded-lg bg-accent font-bold text-on-accent disabled:opacity-40">
                            Lưu
                        </button>
                        <button onClick={() => setEditing(false)} className="h-9 rounded-lg border border-line px-3 text-ink-2">
                            Thôi
                        </button>
                    </div>
                </div>
            )}
            {error && <p className="mt-2 text-xs text-danger">{error}</p>}

            {watched.length > 0 && (
                <ul className="mt-3 divide-y divide-line border-t border-line">
                    {watched.map((w) => (
                        <li key={w.user_id} data-testid="plan-watched" className="flex items-center gap-3 py-2.5 text-sm">
                            <p className="min-w-0 flex-1 text-ink">
                                <b>{w.name ?? 'Bạn học'}</b> đã lỡ {w.missed} ngày. <span className="text-xs text-muted">Kế hoạch: {cueLabel(w.cue).toLowerCase()}, {w.at_time}.</span>
                            </p>
                            {w.muted ? (
                                <span className="text-xs text-muted">Đã tắt nhắc</span>
                            ) : w.nudged_today || sent[w.user_id] ? (
                                <span className="flex items-center gap-1 text-xs text-muted">
                                    <Check className="h-3.5 w-3.5" /> Đã nhắc
                                </span>
                            ) : (
                                <button
                                    onClick={() =>
                                        void run(() => planNudge(w.user_id), () => {
                                            setSent((s) => ({ ...s, [w.user_id]: true }));
                                            capture('buddy_nudge_sent', { missed: w.missed });
                                        })
                                    }
                                    disabled={busy}
                                    className="h-8 rounded-lg border border-line px-3 text-xs text-ink-2"
                                >
                                    Nhắc nhẹ
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
