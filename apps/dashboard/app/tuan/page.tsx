'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useProduct } from '../lib/product-context';
import { deleteRow, insertRow, updateRow, upsertWeekly, useLive, useRows } from '../lib/data';
import { addDays, addWeeks, weekLabel } from '../lib/week';
import { pct, thisMonday } from '../lib/today';
import { WORKSTREAM } from '../lib/labels';
import type { Person, Task, Weekly, Workstream } from '../lib/types';
import { Badge, Button, Card, ErrorLine, Field, Loading, PageHeader, inputCls } from '../components/ui';

type Form = { interviews: string; active_3plus: string; d1_rate: string; d7_rate: string; teachers: string; hours: string; spent_vnd: string; notes: string };

const toForm = (w?: Weekly): Form => ({
    interviews: String(w?.interviews ?? 0),
    active_3plus: w?.active_3plus == null ? '' : String(w.active_3plus),
    d1_rate: w?.d1_rate == null ? '' : String(w.d1_rate),
    d7_rate: w?.d7_rate == null ? '' : String(w.d7_rate),
    teachers: String(w?.teachers ?? 0),
    hours: w?.hours == null ? '' : String(w.hours),
    spent_vnd: String(w?.spent_vnd ?? 0),
    notes: w?.notes ?? '',
});

const intOr = (s: string, fallback: number | null) => (s.trim() === '' ? fallback : Math.max(0, Math.round(Number(s))));

export default function WeekPage() {
    const { product } = useProduct();
    const [monday, setMonday] = useState(thisMonday);
    const tasks = useRows<Task>('dash_tasks', product.id, { column: 'sort' });
    const weekly = useRows<Weekly>('dash_weekly', product.id, { column: 'week_start', ascending: false });
    const people = useRows<Person>('dash_people', product.id, { column: 'created_at' });
    const live = useLive(product.id);

    const [title, setTitle] = useState('');
    const [ws, setWs] = useState<Workstream>('phong_van');
    const [form, setForm] = useState<Form>(toForm());
    const [saved, setSaved] = useState('');
    const [error, setError] = useState('');

    const current = weekly.rows?.find(w => w.week_start === monday);
    useEffect(() => {
        setForm(toForm(current));
        setSaved('');
    }, [current, monday]);

    if (!tasks.rows || !weekly.rows || !people.rows) return tasks.error || weekly.error ? <ErrorLine text={tasks.error || weekly.error} /> : <Loading />;

    const weekTasks = tasks.rows.filter(t => t.week_start === monday);
    const unfinished = weekTasks.filter(t => !t.done);

    const run = async (fn: () => Promise<void>) => {
        setError('');
        try {
            await fn();
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
    };

    const addTask = () =>
        run(async () => {
            if (!title.trim()) return;
            await insertRow('dash_tasks', { product: product.id, week_start: monday, title: title.trim(), workstream: ws, sort: weekTasks.length + 1 });
            setTitle('');
            tasks.reload();
        });

    const toggle = (t: Task) =>
        run(async () => {
            await updateRow('dash_tasks', t.id, { done: !t.done, done_at: t.done ? null : new Date().toISOString() });
            tasks.reload();
        });

    const remove = (t: Task) =>
        run(async () => {
            if (!confirm(`Xoá "${t.title}"?`)) return;
            await deleteRow('dash_tasks', t.id);
            tasks.reload();
        });

    const carryOver = () =>
        run(async () => {
            const next = addWeeks(monday, 1);
            for (const [i, t] of unfinished.entries()) {
                await insertRow('dash_tasks', { product: product.id, week_start: next, title: t.title, workstream: t.workstream, sort: 100 + i });
            }
            setMonday(next);
            tasks.reload();
        });

    // Counts from the People tab for this week's row: interviews and teacher talks held up to Sunday.
    const sunday = addDays(monday, 6);
    const prefill = () => {
        const ppl = people.rows ?? [];
        const upTo = (p: Person) => !!p.interview1_at && p.interview1_at <= sunday;
        setForm(f => ({
            ...f,
            interviews: String(ppl.filter(p => p.segment === 'b2c' && upTo(p)).length),
            teachers: String(ppl.filter(p => p.segment === 'gv' && upTo(p)).length),
            ...(live?.connected
                ? { active_3plus: String(live.active3plus), d1_rate: String(pct(live.d1.back, live.d1.cohort) ?? ''), d7_rate: String(pct(live.d7.back, live.d7.cohort) ?? '') }
                : {}),
        }));
    };

    const save = () =>
        run(async () => {
            await upsertWeekly({
                product: product.id,
                week_start: monday,
                interviews: intOr(form.interviews, 0),
                active_3plus: intOr(form.active_3plus, null),
                d1_rate: form.d1_rate.trim() === '' ? null : Math.min(100, Math.max(0, Number(form.d1_rate))),
                d7_rate: form.d7_rate.trim() === '' ? null : Math.min(100, Math.max(0, Number(form.d7_rate))),
                teachers: intOr(form.teachers, 0),
                hours: form.hours.trim() === '' ? null : Math.max(0, Number(form.hours)),
                spent_vnd: intOr(form.spent_vnd, 0),
                notes: form.notes.trim() || null,
            });
            setSaved('Đã lưu.');
            weekly.reload();
        });

    const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }));
    const [hLo, hHi] = product.hoursPerWeek;

    return (
        <div className="space-y-6">
            <PageHeader
                title="Tuần"
                desc="Việc của từng tuần và 4 con số. Mỗi thứ Hai: tích việc đã xong, điền số, dời việc còn lại sang tuần sau."
            />
            <div className="flex items-center gap-2 rounded-2xl border-2 border-ink shadow-[var(--shadow-block)] bg-surface p-2">
                <Button onClick={() => setMonday(m => addWeeks(m, -1))} title="Tuần trước">
                    <ChevronLeft className="w-4 h-4" />
                </Button>
                <div className="flex-1 text-center">
                    <div className="font-semibold">Tuần {weekLabel(monday)}</div>
                    {monday === thisMonday() ? (
                        <div className="text-xs font-bold underline decoration-2 decoration-lime underline-offset-4">Tuần này</div>
                    ) : (
                        <button onClick={() => setMonday(thisMonday())} className="text-xs font-bold underline decoration-2 decoration-lime underline-offset-4">
                            Về tuần này
                        </button>
                    )}
                </div>
                <Button onClick={() => setMonday(m => addWeeks(m, 1))} title="Tuần sau">
                    <ChevronRight className="w-4 h-4" />
                </Button>
            </div>
            <ErrorLine text={error} />

            <Card
                title={`Việc cần làm (${weekTasks.length - unfinished.length}/${weekTasks.length} xong)`}
                action={
                    unfinished.length > 0 && (
                        <Button size="sm" onClick={() => void carryOver()}>
                            Dời {unfinished.length} việc sang tuần sau
                        </Button>
                    )
                }
            >
                <ul className="divide-y divide-line-soft">
                    {weekTasks.map(t => (
                        <li key={t.id} className="flex items-center gap-3 py-3">
                            <input type="checkbox" checked={t.done} onChange={() => void toggle(t)} className="w-[18px] h-[18px] shrink-0" aria-label="Xong" />
                            <span className={`text-[15px] flex-1 ${t.done ? 'line-through text-subtle' : ''}`}>{t.title}</span>
                            <Badge>{WORKSTREAM[t.workstream]}</Badge>
                            <button onClick={() => void remove(t)} className="text-subtle hover:text-danger" aria-label="Xoá">
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </li>
                    ))}
                    {weekTasks.length === 0 && <li className="py-2 text-sm text-subtle">Chưa có việc nào.</li>}
                </ul>
                <form
                    className="mt-3 flex flex-col sm:flex-row gap-2"
                    onSubmit={e => {
                        e.preventDefault();
                        void addTask();
                    }}
                >
                    <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Thêm việc…" className={inputCls} maxLength={300} />
                    <select value={ws} onChange={e => setWs(e.target.value as Workstream)} className={`${inputCls} sm:w-40`}>
                        {Object.entries(WORKSTREAM).map(([k, v]) => (
                            <option key={k} value={k}>
                                {v}
                            </option>
                        ))}
                    </select>
                    <Button type="submit" variant="primary">
                        <Plus className="w-4 h-4" /> Thêm
                    </Button>
                </form>
            </Card>

            <Card
                title="Số của tuần"
                desc="Bấm “Điền từ dữ liệu” để lấy số từ tab Người (và PostHog nếu đã nối), rồi Lưu."
                action={
                    <Button size="sm" onClick={prefill}>
                        Điền từ dữ liệu
                    </Button>
                }
            >
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <Field label="Đã phỏng vấn (cộng dồn)">
                        <input inputMode="numeric" value={form.interviews} onChange={set('interviews')} className={inputCls} />
                    </Field>
                    <Field label="Dùng ≥3 phiên">
                        <input inputMode="numeric" value={form.active_3plus} onChange={set('active_3plus')} className={inputCls} placeholder="PostHog" />
                    </Field>
                    <Field label="Quay lại ngày 1 (%)">
                        <input inputMode="decimal" value={form.d1_rate} onChange={set('d1_rate')} className={inputCls} placeholder="PostHog" />
                    </Field>
                    <Field label="Quay lại ngày 7 (%)">
                        <input inputMode="decimal" value={form.d7_rate} onChange={set('d7_rate')} className={inputCls} placeholder="PostHog" />
                    </Field>
                    <Field label="Giáo viên (cộng dồn)">
                        <input inputMode="numeric" value={form.teachers} onChange={set('teachers')} className={inputCls} />
                    </Field>
                    <Field label="Giờ marketing" hint={`dự kiến ${hLo}–${hHi} giờ`}>
                        <input inputMode="decimal" value={form.hours} onChange={set('hours')} className={inputCls} />
                    </Field>
                    <Field label="Đã chi (đ), ngoài quà phỏng vấn">
                        <input inputMode="numeric" value={form.spent_vnd} onChange={set('spent_vnd')} className={inputCls} />
                    </Field>
                </div>
                <div className="mt-3">
                    <Field label="Ghi chú tuần (học được gì?)">
                        <textarea value={form.notes} onChange={set('notes')} rows={3} className={`${inputCls} h-auto py-2`} />
                    </Field>
                </div>
                <div className="mt-3 flex items-center gap-3">
                    <Button variant="primary" onClick={() => void save()}>
                        Lưu
                    </Button>
                    <span className="text-sm font-bold">{saved}</span>
                </div>
            </Card>

            <Card title="Các tuần trước" desc="Bấm một dòng để mở tuần đó.">
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                    <table className="w-full text-sm min-w-[560px]">
                        <thead className="text-[13px] text-muted text-left">
                            <tr>
                                <th className="py-2 px-4 sm:px-2 font-normal">Tuần</th>
                                <th className="py-2 px-2 font-normal text-right">Phỏng vấn</th>
                                <th className="py-2 px-2 font-normal text-right">≥3 phiên</th>
                                <th className="py-2 px-2 font-normal text-right">Ngày 1</th>
                                <th className="py-2 px-2 font-normal text-right">Ngày 7</th>
                                <th className="py-2 px-2 font-normal text-right">Giáo viên</th>
                                <th className="py-2 px-2 font-normal text-right">Giờ</th>
                            </tr>
                        </thead>
                        <tbody className="tabular-nums">
                            {weekly.rows.map(w => (
                                <tr key={w.week_start} className={`border-t border-line-soft cursor-pointer hover:bg-surface-2 ${w.week_start === monday ? 'bg-lime/50 font-bold' : ''}`} onClick={() => setMonday(w.week_start)}>
                                    <td className="py-2 px-4 sm:px-2 font-sans">{weekLabel(w.week_start)}</td>
                                    <td className="py-2 px-2 text-right">{w.interviews}</td>
                                    <td className="py-2 px-2 text-right">{w.active_3plus ?? '–'}</td>
                                    <td className="py-2 px-2 text-right">{w.d1_rate == null ? '–' : `${w.d1_rate}%`}</td>
                                    <td className="py-2 px-2 text-right">{w.d7_rate == null ? '–' : `${w.d7_rate}%`}</td>
                                    <td className="py-2 px-2 text-right">{w.teachers}</td>
                                    <td className="py-2 px-2 text-right">{w.hours ?? '–'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}
