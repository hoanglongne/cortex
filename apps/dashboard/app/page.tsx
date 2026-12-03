'use client';

import Link from 'next/link';
import { useProduct } from './lib/product-context';
import { useLive, useRows, updateRow } from './lib/data';
import { contentRule, interviewRule, nextMessage, teacherRule, type RuleResult } from './lib/rules';
import { thisMonday, todayISO, pct, vnd } from './lib/today';
import { weekLabel } from './lib/week';
import { WORKSTREAM } from './lib/labels';
import type { Decision, Person, Post, Task, Weekly } from './lib/types';
import { Badge, Card, ErrorLine, Loading, Progress, Stat } from './components/ui';

const RULE_TONE = { chua_du: 'neutral', on: 'ok', dung: 'bad' } as const;
const RULE_TEXT = { chua_du: 'Chưa đủ dữ liệu', on: 'Tiếp tục', dung: 'Chạm ngưỡng dừng' } as const;

export default function Overview() {
    const { product } = useProduct();
    const monday = thisMonday();
    const today = todayISO();
    const live = useLive(product.id);
    const tasks = useRows<Task>('dash_tasks', product.id, { column: 'sort' });
    const people = useRows<Person>('dash_people', product.id, { column: 'created_at' });
    const posts = useRows<Post>('dash_posts', product.id, { column: 'posted_at' });
    const decisions = useRows<Decision>('dash_decisions', product.id, { column: 'sort' });
    const weekly = useRows<Weekly>('dash_weekly', product.id, { column: 'week_start', ascending: false });

    const error = tasks.error || people.error || posts.error || decisions.error || weekly.error;
    if (!tasks.rows || !people.rows || !posts.rows || !decisions.rows || !weekly.rows) {
        return error ? <ErrorLine text={error} /> : <Loading />;
    }

    const ppl = people.rows;
    const interviews = ppl.filter(p => p.segment === 'b2c' && p.interview1_at).length;
    const teachers = ppl.filter(p => p.segment === 'gv' && p.interview1_at).length;
    const lastManual = weekly.rows.find(w => w.active_3plus !== null);
    const lastD1 = weekly.rows.find(w => w.d1_rate !== null);
    const active = live?.connected ? live.active3plus : (lastManual?.active_3plus ?? 0);
    const d1 = live?.connected ? pct(live.d1.back, live.d1.cohort) : (lastD1?.d1_rate ?? null);
    const [lo, hi] = product.activeTarget;

    const weekTasks = tasks.rows.filter(t => t.week_start === monday);
    const doneCount = weekTasks.filter(t => t.done).length;
    const toMessage = ppl.map(p => ({ p, m: nextMessage(p, today) })).filter(x => x.m);
    const open = decisions.rows.filter(d => d.status === 'mo');

    const month = today.slice(0, 7);
    const spent =
        weekly.rows.filter(w => w.week_start.startsWith(month)).reduce((n, w) => n + w.spent_vnd, 0) +
        ppl.filter(p => p.interview1_at?.startsWith(month)).reduce((n, p) => n + p.gift_vnd, 0);

    const toggle = async (t: Task) => {
        tasks.setRows(rows => rows?.map(r => (r.id === t.id ? { ...r, done: !t.done } : r)) ?? null);
        try {
            await updateRow('dash_tasks', t.id, { done: !t.done, done_at: t.done ? null : new Date().toISOString() });
        } catch {
            tasks.reload();
        }
    };

    return (
        <div className="space-y-5">
            <Card>
                <div className="text-xs text-muted">Mục tiêu 6 tuần · {product.name}</div>
                <p className="mt-1 text-lg font-semibold">{product.goal}</p>
                <div className="mt-4 flex items-baseline gap-2">
                    <span className="font-mono text-3xl text-accent tabular-nums">{active}</span>
                    <span className="text-sm text-muted">
                        / {lo}–{hi} người dùng ≥3 phiên
                    </span>
                </div>
                <div className="mt-2">
                    <Progress value={active} max={hi} target={lo} />
                </div>
                <p className="mt-2 text-xs text-subtle">
                    {live === null
                        ? 'Đang hỏi PostHog…'
                        : live.connected
                          ? `Số trực tiếp từ PostHog (cập nhật ${new Date(live.fetchedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}).`
                          : `PostHog chưa kết nối: ${live.reason} Đang dùng số bạn nhập ở tab Tuần.`}
                </p>
            </Card>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <Stat label="Đã phỏng vấn" value={interviews} sub={`đích ${product.interviewTarget.join('–')}`} />
                <Stat label="Dùng ≥3 phiên" value={active} sub={`đích ${lo}–${hi}`} tone={active >= lo ? 'ok' : undefined} />
                <Stat
                    label="Quay lại ngày 1"
                    value={d1 === null ? '–' : `${d1}%`}
                    sub={live?.connected ? `${live.d1.back}/${live.d1.cohort} người` : 'chỉ ghi nhận, chưa có đích'}
                />
                <Stat label="Giáo viên đã nói chuyện" value={teachers} sub={`đích ${product.teacherTarget}`} />
            </div>

            <div className="grid lg:grid-cols-2 gap-5">
                <Card
                    title={`Tuần này (${weekLabel(monday)})`}
                    action={
                        <Link href="/tuan" className="text-sm text-muted hover:text-ink">
                            {doneCount}/{weekTasks.length} xong →
                        </Link>
                    }
                >
                    {weekTasks.length === 0 ? (
                        <p className="text-sm text-subtle">
                            Chưa có việc cho tuần này.{' '}
                            <Link href="/tuan" className="text-accent">
                                Thêm việc
                            </Link>
                        </p>
                    ) : (
                        <ul className="space-y-1">
                            {weekTasks.map(t => (
                                <li key={t.id}>
                                    <label className="flex items-start gap-3 py-1.5 cursor-pointer">
                                        <input type="checkbox" checked={t.done} onChange={() => void toggle(t)} className="mt-0.5 w-4 h-4 accent-[#C6F432]" />
                                        <span className={`text-sm flex-1 ${t.done ? 'line-through text-subtle' : ''}`}>{t.title}</span>
                                        <Badge>{WORKSTREAM[t.workstream]}</Badge>
                                    </label>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>

                <Card title="Ngưỡng dừng">
                    <ul className="space-y-3">
                        <RuleRow name="Phỏng vấn" rule={interviewRule(ppl, product)} />
                        <RuleRow name="Nội dung" rule={contentRule(posts.rows, product)} />
                        <RuleRow name="Giáo viên" rule={teacherRule(ppl, product)} />
                    </ul>
                </Card>

                <Card
                    title="Cần nhắn hỏi thăm hôm nay"
                    action={
                        <Link href="/nguoi?loc=can_nhan" className="text-sm text-muted hover:text-ink">
                            Xem →
                        </Link>
                    }
                >
                    {toMessage.length === 0 ? (
                        <p className="text-sm text-subtle">Không ai. Chỉ nhắn người đã đồng ý, tối đa 2 tin.</p>
                    ) : (
                        <ul className="space-y-1.5">
                            {toMessage.map(({ p, m }) => (
                                <li key={p.id} className="flex items-center gap-2 text-sm">
                                    <span className="flex-1">{p.name}</span>
                                    <span className="text-xs text-subtle">nghỉ {m!.idle} ngày</span>
                                    <Badge tone="warn">Tin {m!.slot}</Badge>
                                </li>
                            ))}
                        </ul>
                    )}
                    <p className="mt-3 text-[11px] text-subtle">Không nhắn sau 21:00 hay trước 8:00.</p>
                </Card>

                <Card
                    title="Đang chờ bạn quyết"
                    action={
                        <Link href="/quyet-dinh" className="text-sm text-muted hover:text-ink">
                            {open.length} việc →
                        </Link>
                    }
                >
                    {open.length === 0 ? (
                        <p className="text-sm text-subtle">Không còn gì để quyết.</p>
                    ) : (
                        <ul className="space-y-1.5 text-sm list-disc pl-5">
                            {open.map(d => (
                                <li key={d.id}>{d.title}</li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>

            <Card title="Chi tiêu tháng này">
                <div className="flex items-baseline gap-2">
                    <span className="font-mono text-xl tabular-nums">{vnd(spent)}</span>
                    <span className="text-sm text-muted">/ {vnd(product.budgetVnd)}</span>
                </div>
                <div className="mt-2">
                    <Progress value={spent} max={product.budgetVnd} />
                </div>
                <p className="mt-2 text-xs text-subtle">Gồm quà phỏng vấn (tab Người) và chi phí bạn nhập ở tab Tuần. Không gồm hạ tầng.</p>
            </Card>
        </div>
    );
}

function RuleRow({ name, rule }: { name: string; rule: RuleResult }) {
    return (
        <li className="flex items-start gap-3">
            <div className="flex-1">
                <div className="text-sm font-medium">{name}</div>
                <div className="text-xs text-muted">{rule.detail}</div>
            </div>
            <Badge tone={RULE_TONE[rule.state]}>{RULE_TEXT[rule.state]}</Badge>
        </li>
    );
}
