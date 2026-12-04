'use client';

import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { useProduct } from './lib/product-context';
import { useLive, useRows, updateRow } from './lib/data';
import { contentRule, interviewRule, nextMessage, teacherRule, type RuleResult } from './lib/rules';
import { thisMonday, todayISO, pct, vnd } from './lib/today';
import { weekLabel } from './lib/week';
import { WORKSTREAM } from './lib/labels';
import { CURRENT_PHASE, WORKSTREAMS, conditionMet } from './lib/plan';
import { planNumbers } from './lib/plan-data';
import { contentFunnel, interviewFunnel, teacherFunnel } from './lib/funnel';
import { daysBetween } from './lib/week';
import type { Channel, Content, Decision, Person, Post, Task, Weekly } from './lib/types';
import { calendarWarnings } from './lib/content';
import { Badge, Card, Dot, ErrorLine, Kpi, Loading, PageHeader, Progress, boxCls, type Tone } from './components/ui';

const RULE: Record<RuleResult['state'], { tone: Tone; text: string }> = {
    chua_du: { tone: 'neutral', text: 'Chưa đủ dữ liệu' },
    on: { tone: 'ok', text: 'Ổn, làm tiếp' },
    dung: { tone: 'bad', text: 'Chạm ngưỡng: dừng lại xem' },
};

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
    const content = useRows<Content>('dash_content', product.id, { column: 'updated_at', ascending: false });
    const channels = useRows<Channel>('dash_channels', product.id, { column: 'created_at' });

    const error = tasks.error || people.error || posts.error || decisions.error || weekly.error || content.error || channels.error;
    if (!tasks.rows || !people.rows || !posts.rows || !decisions.rows || !weekly.rows || !content.rows || !channels.rows) {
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
    const [ivLo, ivHi] = product.interviewTarget;

    const weekTasks = tasks.rows.filter(t => t.week_start === monday);
    const todo = weekTasks.filter(t => !t.done);
    const doneCount = weekTasks.length - todo.length;
    const toMessage = ppl.map(p => ({ p, m: nextMessage(p, today) })).filter(x => x.m);
    const open = decisions.rows.filter(d => d.status === 'mo');
    // Content: what to post today (or missed), numbers to log, drafts to review
    const titleOf = (p: Post) => content.rows!.find(c => c.id === p.content_id)?.title ?? p.title;
    const toPost = posts.rows.filter(p => p.status === 'len_lich' && p.posted_at <= today).map(p => ({ id: p.id, text: `Đăng: ${titleOf(p)}`, sub: p.posted_at < today ? 'Quá lịch' : 'Hôm nay' }));
    const toLog = calendarWarnings(posts.rows, content.rows, channels.rows, today)
        .filter(w => w.kind === 'chua_ghi_so')
        .map(w => ({ id: w.postIds[0], text: `Ghi số: ${titleOf(posts.rows!.find(p => p.id === w.postIds[0])!)}`, sub: 'Đã đăng, chưa có số' }));
    const review = content.rows.filter(c => c.status === 'cho_duyet').length;
    const contentTodo = [...toPost, ...toLog, ...(review ? [{ id: 'review', text: `Duyệt ${review} bài nháp`, sub: 'Kế hoạch → Chờ duyệt' }] : [])];
    const nothingToDo = todo.length === 0 && toMessage.length === 0 && open.length === 0 && contentTodo.length === 0;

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

    const rules: Record<string, RuleResult> = {
        phong_van: interviewRule(ppl, product),
        noi_dung: contentRule(posts.rows, product),
        giao_vien: teacherRule(ppl, product),
    };
    const iv = interviewFunnel(ppl);
    const ct = contentFunnel(posts.rows, ppl);
    const gv = teacherFunnel(ppl);
    const headline: Record<string, string> = {
        phong_van: `${iv[1].count} đã mời · ${iv[2].count} đã phỏng vấn · ${iv[4].count} dùng ≥3 phiên`,
        noi_dung: `${ct[0].count}/${product.stop.posts} bài · ${ct[2].count} lượt bấm link · ${ct[3].count} người tới`,
        giao_vien: `${gv[2].count}/${product.teacherTarget} đã nói chuyện · ${gv[3].count} muốn thử`,
    };

    const phase = CURRENT_PHASE;
    const numbers = planNumbers(live, weekly.rows, ppl);
    const missing = phase.exit.filter(c => !conditionMet(c.check, numbers)?.met);
    const daysLeft = Math.max(0, daysBetween(today, phase.end!));

    return (
        <div className="space-y-6">
            <PageHeader title="Tổng quan" desc={<>Tuần {weekLabel(monday)} · Mục tiêu: {product.goal}</>} />

            {/* 0. Where we are in the long-term plan */}
            <Link href="/lo-trinh" className={`${boxCls} bg-ink text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 hover:-translate-y-px transition-transform`}>
                <span className="w-11 h-11 rounded-xl border-2 border-white bg-lime text-ink flex items-center justify-center text-xl font-extrabold shrink-0">{phase.id}</span>
                <span className="flex-1 min-w-0">
                    <span className="block text-xs font-bold uppercase tracking-wider text-lime">Giai đoạn hiện tại · còn {daysLeft} ngày</span>
                    <span className="block text-lg font-extrabold">{phase.name}</span>
                    <span className="block text-sm text-white/80">
                        {missing.length === 0
                            ? 'Đủ điều kiện sang giai đoạn 2. Mở Lộ trình để xem bước tiếp.'
                            : `Còn thiếu ${missing.length}/${phase.exit.length} điều kiện: ${missing.map(c => c.text).join('; ')}`}
                    </span>
                </span>
                <span className="text-sm font-bold inline-flex items-center gap-1 text-lime">
                    Lộ trình <ArrowRight className="w-4 h-4" />
                </span>
            </Link>

            {/* 1. What to do now */}
            <Card title={<>Cần làm {!nothingToDo && <Badge tone="info">{todo.length + toMessage.length + open.length + contentTodo.length} việc</Badge>}</>} desc={nothingToDo ? undefined : 'Làm từ trên xuống. Xong việc nào thì tích việc đó.'}>
                {nothingToDo ? (
                    <p className="text-[15px] font-bold flex items-center gap-2">
                        <Check className="w-4 h-4" /> Không còn gì gấp. Thêm việc tuần sau ở tab Tuần.
                    </p>
                ) : (
                    <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5 lg:gap-6">
                        <TodoGroup title="Việc tuần này" count={`${doneCount}/${weekTasks.length} xong`} href="/tuan" empty="Đã xong hết việc tuần này.">
                            {todo.map(t => (
                                <label key={t.id} className="flex items-start gap-3 py-2 cursor-pointer">
                                    <input type="checkbox" checked={false} onChange={() => void toggle(t)} className="mt-0.5 w-[18px] h-[18px] shrink-0" />
                                    <span className="text-[15px] leading-snug flex-1">
                                        {t.title}
                                        <span className="block text-xs text-muted mt-0.5">{WORKSTREAM[t.workstream]}</span>
                                    </span>
                                </label>
                            ))}
                        </TodoGroup>
                        <TodoGroup title="Nhắn hỏi thăm" count={toMessage.length ? `${toMessage.length} người` : undefined} href="/nguoi?loc=can_nhan" empty="Hôm nay không cần nhắn ai.">
                            {toMessage.map(({ p, m }) => (
                                <Link key={p.id} href="/nguoi?loc=can_nhan" className="flex items-center gap-3 py-2 hover:bg-surface-2 -mx-1 px-1 rounded-lg">
                                    <Dot tone="warn" />
                                    <span className="flex-1 text-[15px]">
                                        {p.name}
                                        <span className="block text-xs text-muted">
                                            Nghỉ {m!.idle} ngày · tin thứ {m!.slot}
                                        </span>
                                    </span>
                                </Link>
                            ))}
                        </TodoGroup>
                        <TodoGroup title="Nội dung" count={contentTodo.length ? `${contentTodo.length} việc` : undefined} href="/noi-dung" empty="Không có bài cần đăng hay ghi số.">
                            {contentTodo.map(x => (
                                <Link key={x.id} href={x.id === 'review' ? '/noi-dung?xem=ke-hoach' : x.sub === 'Đã đăng, chưa có số' ? '/noi-dung?xem=so-lieu' : '/noi-dung?xem=lich'} className="flex items-center gap-3 py-2 hover:bg-surface-2 -mx-1 px-1 rounded-lg">
                                    <Dot tone={x.sub === 'Quá lịch' ? 'bad' : 'ok'} />
                                    <span className="flex-1 text-[15px]">
                                        {x.text}
                                        <span className="block text-xs text-muted">{x.sub}</span>
                                    </span>
                                </Link>
                            ))}
                        </TodoGroup>
                        <TodoGroup title="Chờ bạn quyết" count={open.length ? `${open.length} việc` : undefined} href="/quyet-dinh" empty="Không còn gì để quyết.">
                            {open.map(d => (
                                <Link key={d.id} href="/quyet-dinh" className="flex items-center gap-3 py-2 hover:bg-surface-2 -mx-1 px-1 rounded-lg">
                                    <Dot tone="info" />
                                    <span className="flex-1 text-[15px]">{d.title}</span>
                                </Link>
                            ))}
                        </TodoGroup>
                    </div>
                )}
            </Card>

            {/* 2. Progress against the 6-week targets */}
            <div>
                <h2 className="text-xl font-extrabold mb-3">Tiến độ 6 tuần</h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <Kpi
                        label="Người dùng ≥3 phiên"
                        value={active}
                        target={`${lo}–${hi}`}
                        max={{ value: active, of: lo }}
                        fill="lime"
                        sub={live?.connected ? 'Tự động từ PostHog' : 'Số nhập tay ở tab Tuần'}
                    />
                    <Kpi label="Đã phỏng vấn" value={interviews} target={`${ivLo}–${ivHi}`} max={{ value: interviews, of: ivLo }} fill="sky" sub="Đếm từ tab Người" />
                    <Kpi
                        fill="pink"
                        label="Quay lại ngày 1"
                        value={d1 === null ? '–' : `${d1}%`}
                        sub={live?.connected ? `${live.d1.back}/${live.d1.cohort} người quay lại` : 'Chỉ ghi lại, chưa có đích'}
                    />
                    <Kpi
                        label="Giáo viên đã nói chuyện"
                        value={teachers}
                        target={String(product.teacherTarget)}
                        max={{ value: teachers, of: product.teacherTarget }}
                        fill="peach"
                        sub="Đếm từ tab Người"
                    />
                </div>
                {live && !live.connected && <p className="mt-2 text-xs text-muted">PostHog chưa kết nối ({live.reason}). Đang dùng số bạn nhập.</p>}
            </div>

            {/* 3. Workstreams and money */}
            <div className="grid lg:grid-cols-2 gap-5">
                <Card title="3 mảng việc" desc="Một dòng mỗi mảng. Đỏ là chạm ngưỡng dừng: dừng mảng đó, xem lại trước khi làm tiếp." action={<Link href="/mang-viec" className="text-sm font-bold underline underline-offset-4 decoration-2 decoration-lime inline-flex items-center gap-1">Chi tiết <ArrowRight className="w-3.5 h-3.5" /></Link>}>
                    <ul className="divide-y divide-line-soft">
                        {WORKSTREAMS.map(w => {
                            const r = rules[w.id];
                            return (
                                <li key={w.id}>
                                    <Link href="/mang-viec" className="flex items-center gap-3 py-3 hover:bg-surface-2 -mx-1 px-1 rounded-lg">
                                        <Dot tone={RULE[r.state].tone} />
                                        <div className="flex-1 min-w-0">
                                            <div className="font-bold">{w.name}</div>
                                            <div className="text-sm text-muted">{headline[w.id]}</div>
                                        </div>
                                        <Badge tone={RULE[r.state].tone}>{RULE[r.state].text}</Badge>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </Card>
                <Card fill="white" title="Chi tiêu tháng này" desc="Quà phỏng vấn (tab Người) + chi phí nhập ở tab Tuần. Không gồm hạ tầng.">
                    <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-extrabold tabular-nums">{vnd(spent)}</span>
                        <span className="text-sm text-muted">/ {vnd(product.budgetVnd)}</span>
                    </div>
                    <div className="mt-3">
                        <Progress value={spent} max={product.budgetVnd} tone={spent > product.budgetVnd ? 'bad' : 'info'} />
                    </div>
                    <p className="mt-2 text-sm text-muted">Còn {vnd(Math.max(0, product.budgetVnd - spent))}</p>
                </Card>
            </div>
        </div>
    );
}

function TodoGroup({ title, count, href, empty, children }: { title: string; count?: string; href: string; empty: string; children: React.ReactNode[] }) {
    return (
        <div className="min-w-0">
            <div className="flex items-center gap-2 pb-2 border-b-2 border-ink">
                <h3 className="font-extrabold">{title}</h3>
                {count && <span className="text-sm text-muted">{count}</span>}
                <Link href={href} className="ml-auto text-sm font-bold underline underline-offset-4 decoration-2 decoration-lime inline-flex items-center gap-1">
                    Mở <ArrowRight className="w-3.5 h-3.5" />
                </Link>
            </div>
            {children.length === 0 ? <p className="py-3 text-sm text-muted">{empty}</p> : <div className="divide-y divide-line-soft">{children}</div>}
        </div>
    );
}
