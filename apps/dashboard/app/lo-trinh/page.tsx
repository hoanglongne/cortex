'use client';

import { Check, Circle, Hand } from 'lucide-react';
import { useProduct } from '../lib/product-context';
import { updateRow, useLive, useRows } from '../lib/data';
import { CURRENT_PHASE, PHASES, conditionMet, type Phase, type PlanNumbers } from '../lib/plan';
import { planNumbers } from '../lib/plan-data';
import { thisMonday, todayISO } from '../lib/today';
import { addWeeks, daysBetween, mondayOf, parseISODate, weekLabel } from '../lib/week';
import { WORKSTREAM } from '../lib/labels';
import type { Person, Task, Weekly } from '../lib/types';
import { Badge, Card, ErrorLine, Loading, PageHeader, Progress, boxCls } from '../components/ui';

export default function RoadmapPage() {
    const { product } = useProduct();
    const live = useLive(product.id);
    const tasks = useRows<Task>('dash_tasks', product.id, { column: 'sort' });
    const weekly = useRows<Weekly>('dash_weekly', product.id, { column: 'week_start', ascending: false });
    const people = useRows<Person>('dash_people', product.id, { column: 'created_at' });

    const error = tasks.error || weekly.error || people.error;
    if (!tasks.rows || !weekly.rows || !people.rows) return error ? <ErrorLine text={error} /> : <Loading />;

    const numbers = planNumbers(live, weekly.rows, people.rows);
    const today = todayISO();
    const phase = CURRENT_PHASE;
    const total = daysBetween(phase.start!, phase.end!);
    const gone = Math.min(total, Math.max(0, daysBetween(phase.start!, today)));
    const metCount = phase.exit.filter(c => conditionMet(c.check, numbers)?.met).length;

    const toggle = async (t: Task) => {
        tasks.setRows(rows => rows?.map(r => (r.id === t.id ? { ...r, done: !t.done } : r)) ?? null);
        try {
            await updateRow('dash_tasks', t.id, { done: !t.done, done_at: t.done ? null : new Date().toISOString() });
        } catch {
            tasks.reload();
        }
    };

    // Phase-1 weeks: from its first Monday to the Monday of its last day
    const weeks: string[] = [];
    for (let w = phase.start!; w <= mondayOf(parseISODate(phase.end!)); w = addWeeks(w, 1)) weeks.push(w);
    const monday = thisMonday();

    return (
        <div className="space-y-6">
            <PageHeader
                title="Lộ trình"
                desc="Các giai đoạn từ giờ tới khi quyết gọi vốn hay tự nuôi. Chỉ sang giai đoạn sau khi đủ điều kiện, không theo lịch."
            />

            {/* Where we are */}
            <Card fill="lime">
                <div className="flex flex-wrap items-center gap-2">
                    <Badge>Đang ở đây</Badge>
                    <span className="text-sm font-bold">{phase.when}</span>
                </div>
                <h2 className="mt-2 text-2xl font-extrabold">
                    Giai đoạn {phase.id}: {phase.name}
                </h2>
                <p className="mt-1 text-[15px]">{phase.goal}</p>
                <div className="mt-4 grid sm:grid-cols-2 gap-4">
                    <div>
                        <div className="text-xs font-bold uppercase tracking-wider">Thời gian</div>
                        <div className="mt-1 text-sm font-bold">
                            Ngày {gone}/{total} · còn {Math.max(0, total - gone)} ngày
                        </div>
                        <div className="mt-2">
                            <Progress value={gone} max={total} />
                        </div>
                    </div>
                    <div>
                        <div className="text-xs font-bold uppercase tracking-wider">Điều kiện sang giai đoạn 2</div>
                        <div className="mt-1 text-sm font-bold">
                            Đạt {metCount}/{phase.exit.length}
                        </div>
                        <div className="mt-2">
                            <Progress value={metCount} max={phase.exit.length} />
                        </div>
                    </div>
                </div>
                <Conditions phase={phase} numbers={numbers} />
                {live && !live.connected && (
                    <p className="mt-3 text-xs font-medium">PostHog chưa kết nối: số người dùng và số quay lại lấy từ tab Tuần, phỏng vấn vòng 2 đếm ở tab Người.</p>
                )}
            </Card>

            {/* Phase-1 calendar */}
            <Card
                title="Lịch giai đoạn 1, theo tuần"
                desc="Việc dự kiến cho từng tuần (từ marketing-ideas). Tích ở đây hay ở tab Tuần đều được; muốn đổi việc thì sửa ở tab Tuần."
            >
                <div className="grid md:grid-cols-2 gap-4">
                    {weeks.map((w, i) => {
                        const list = tasks.rows!.filter(t => t.week_start === w);
                        const done = list.filter(t => t.done).length;
                        const isNow = w === monday;
                        const past = w < monday;
                        return (
                            <div key={w} className={`${boxCls} p-4 ${isNow ? 'bg-sky' : 'bg-surface'}`}>
                                <div className="flex items-center gap-2">
                                    <h3 className="font-extrabold">
                                        Tuần {i + 1} · {weekLabel(w)}
                                    </h3>
                                    {isNow && <Badge>Tuần này</Badge>}
                                    <span className="ml-auto text-sm font-bold tabular-nums">
                                        {list.length ? `${done}/${list.length}` : ''}
                                    </span>
                                </div>
                                {list.length === 0 ? (
                                    <p className="mt-2 text-sm text-muted">Chưa có việc.</p>
                                ) : (
                                    <ul className="mt-2 divide-y divide-line-soft">
                                        {list.map(t => (
                                            <li key={t.id}>
                                                <label className="flex items-start gap-3 py-2 cursor-pointer">
                                                    <input type="checkbox" checked={t.done} onChange={() => void toggle(t)} className="mt-0.5 w-[18px] h-[18px] shrink-0" />
                                                    <span className={`text-[15px] leading-snug flex-1 ${t.done ? 'line-through text-muted' : ''}`}>
                                                        {t.title}
                                                        <span className="block text-xs text-muted mt-0.5 no-underline">{WORKSTREAM[t.workstream]}</span>
                                                    </span>
                                                </label>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                {past && list.some(t => !t.done) && <p className="mt-2 text-xs font-bold">Còn việc chưa xong: dời sang tuần sau ở tab Tuần.</p>}
                            </div>
                        );
                    })}
                </div>
            </Card>

            {/* All phases */}
            <div>
                <h2 className="text-xl font-extrabold mb-3">Toàn bộ các giai đoạn</h2>
                <ol className="space-y-4">
                    {PHASES.map(p => (
                        <li key={p.id}>
                            <PhaseCard phase={p} numbers={numbers} />
                        </li>
                    ))}
                </ol>
                <p className="mt-3 text-xs text-muted">
                    Mốc tháng của giai đoạn 2–4 là ước lượng từ BUSINESS_MODEL.md §6 (lộ trình tính theo &quot;tháng 1, 2, 3…&quot;, mình quy ra lịch). Điều kiện lấy từ pricing §7.
                </p>
            </div>
        </div>
    );
}

const STATUS: Record<Phase['status'], { text: string; tone: 'ok' | 'info' | 'neutral' }> = {
    xong: { text: 'Đã xong', tone: 'ok' },
    dang: { text: 'Đang làm', tone: 'info' },
    sau: { text: 'Sau', tone: 'neutral' },
};

function PhaseCard({ phase, numbers }: { phase: Phase; numbers: PlanNumbers }) {
    const s = STATUS[phase.status];
    return (
        <section className={`${boxCls} p-4 sm:p-5 ${phase.status === 'dang' ? 'bg-surface' : phase.status === 'xong' ? 'bg-surface-2' : 'bg-surface'}`}>
            <div className="flex flex-wrap items-center gap-2">
                <span className="w-9 h-9 rounded-xl border-2 border-ink bg-lime flex items-center justify-center font-extrabold">{phase.id}</span>
                <h3 className="text-lg font-extrabold">{phase.name}</h3>
                <Badge tone={s.tone}>{s.text}</Badge>
                <span className="text-sm text-muted w-full sm:w-auto sm:ml-auto">{phase.when}</span>
            </div>
            <p className="mt-2 text-[15px]">{phase.goal}</p>
            <div className="mt-3 grid md:grid-cols-2 gap-4">
                <div>
                    <div className="text-xs font-bold uppercase tracking-wider mb-1">{phase.status === 'xong' ? 'Đã làm' : 'Việc chính'}</div>
                    <ul className="text-sm space-y-1 list-disc pl-5">
                        {phase.work.map(w => (
                            <li key={w}>{w}</li>
                        ))}
                    </ul>
                </div>
                {phase.exit.length > 0 && (
                    <div>
                        <div className="text-xs font-bold uppercase tracking-wider mb-1">Xong khi</div>
                        <Conditions phase={phase} numbers={numbers} compact />
                    </div>
                )}
            </div>
        </section>
    );
}

function Conditions({ phase, numbers, compact }: { phase: Phase; numbers: PlanNumbers; compact?: boolean }) {
    return (
        <ul className={compact ? 'space-y-1.5' : 'mt-4 space-y-2'}>
            {phase.exit.map(c => {
                const r = conditionMet(c.check, numbers);
                const Icon = r === null ? Hand : r.met ? Check : Circle;
                return (
                    <li key={c.text} className="flex items-start gap-2 text-sm">
                        <span className={`mt-0.5 w-5 h-5 rounded-md border-2 border-ink flex items-center justify-center shrink-0 ${r?.met ? 'bg-ink text-lime' : 'bg-surface'}`}>
                            <Icon className="w-3 h-3" strokeWidth={3} />
                        </span>
                        <span className="flex-1">
                            <span className={r?.met ? 'font-bold' : ''}>{c.text}</span>
                            <span className="text-xs text-muted">
                                {' '}
                                · {r === null ? 'tự kiểm' : `hiện ${r.now}`} · {c.source}
                            </span>
                        </span>
                    </li>
                );
            })}
        </ul>
    );
}
