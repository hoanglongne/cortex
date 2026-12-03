'use client';

import Link from 'next/link';
import { ArrowRight, Clock, FileText, Wallet } from 'lucide-react';
import { useProduct } from '../lib/product-context';
import { useRows } from '../lib/data';
import { DEFERRED, WORKSTREAMS, type WorkstreamPlan } from '../lib/plan';
import { contentFunnel, giftsSpent, interviewFunnel, teacherFunnel, type FunnelStep } from '../lib/funnel';
import { contentRule, interviewRule, teacherRule, type RuleResult } from '../lib/rules';
import { thisMonday, vnd } from '../lib/today';
import type { Person, Post, Task } from '../lib/types';
import { Badge, Card, Dot, ErrorLine, Loading, PageHeader, Progress, boxCls, type Tone } from '../components/ui';

const RULE: Record<RuleResult['state'], { tone: Tone; text: string }> = {
    chua_du: { tone: 'neutral', text: 'Chưa đủ dữ liệu' },
    on: { tone: 'ok', text: 'Ổn, làm tiếp' },
    dung: { tone: 'bad', text: 'Chạm ngưỡng dừng' },
};

const HEAD: Record<WorkstreamPlan['id'], string> = { phong_van: 'bg-sky', noi_dung: 'bg-pink', giao_vien: 'bg-peach' };

export default function WorkstreamsPage() {
    const { product } = useProduct();
    const people = useRows<Person>('dash_people', product.id, { column: 'created_at' });
    const posts = useRows<Post>('dash_posts', product.id, { column: 'posted_at' });
    const tasks = useRows<Task>('dash_tasks', product.id, { column: 'sort' });

    const error = people.error || posts.error || tasks.error;
    if (!people.rows || !posts.rows || !tasks.rows) return error ? <ErrorLine text={error} /> : <Loading />;

    const ppl = people.rows;
    const monday = thisMonday();
    const data: Record<WorkstreamPlan['id'], { funnel: FunnelStep[]; rule: RuleResult; spent: number; link: string; linkText: string }> = {
        phong_van: { funnel: interviewFunnel(ppl), rule: interviewRule(ppl, product), spent: giftsSpent(ppl.filter(p => p.segment === 'b2c')), link: '/nguoi', linkText: 'Mở tab Người' },
        noi_dung: { funnel: contentFunnel(posts.rows, ppl), rule: contentRule(posts.rows, product), spent: 0, link: '/noi-dung', linkText: 'Mở tab Nội dung' },
        giao_vien: { funnel: teacherFunnel(ppl), rule: teacherRule(ppl, product), spent: 0, link: '/nguoi', linkText: 'Mở tab Người' },
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Mảng việc"
                desc={`Marketing giai đoạn này chỉ có 3 mảng, tổng ${product.hoursPerWeek[0]}–${product.hoursPerWeek[1]} giờ/tuần. Mỗi mảng: làm gì, đi qua các bước nào, tới đâu rồi, khi nào dừng.`}
            />

            {WORKSTREAMS.map((w, i) => {
                const d = data[w.id];
                const thisWeek = tasks.rows!.filter(t => t.week_start === monday && t.workstream === w.id);
                return (
                    <section key={w.id} className={`${boxCls} bg-surface overflow-hidden`}>
                        <div className={`px-4 sm:px-5 py-4 border-b-2 border-ink ${HEAD[w.id]}`}>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="w-9 h-9 rounded-xl border-2 border-ink bg-surface flex items-center justify-center font-extrabold">{i + 1}</span>
                                <h2 className="text-xl font-extrabold">{w.name}</h2>
                                <span className="sm:ml-auto">
                                    <Badge tone={RULE[d.rule.state].tone}>{RULE[d.rule.state].text}</Badge>
                                </span>
                            </div>
                            <p className="mt-2 text-[15px]">{w.what}</p>
                        </div>

                        <div className="p-4 sm:p-5 space-y-5">
                            {/* Funnel */}
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <h3 className="font-extrabold">Tới đâu rồi</h3>
                                    <Link href={d.link} className="ml-auto text-sm font-bold underline underline-offset-4 decoration-2 decoration-lime inline-flex items-center gap-1">
                                        {d.linkText} <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </div>
                                <Funnel steps={d.funnel} />
                            </div>

                            <div className="grid md:grid-cols-2 gap-5">
                                <div>
                                    <h3 className="font-extrabold mb-1">Mục tiêu giai đoạn 1</h3>
                                    <ul className="text-sm space-y-1 list-disc pl-5">
                                        {w.goal.map(g => (
                                            <li key={g}>{g}</li>
                                        ))}
                                    </ul>
                                    <h3 className="font-extrabold mt-4 mb-1">Các bước</h3>
                                    <ol className="text-sm space-y-1 list-decimal pl-5">
                                        {w.steps.map(s => (
                                            <li key={s}>{s}</li>
                                        ))}
                                    </ol>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-start gap-2 text-sm">
                                        <Clock className="w-4 h-4 mt-0.5 shrink-0" />
                                        <span>
                                            <b>Thời gian:</b> {w.hours}
                                        </span>
                                    </div>
                                    <div className="text-sm">
                                        <div className="flex items-start gap-2">
                                            <Wallet className="w-4 h-4 mt-0.5 shrink-0" />
                                            <span>
                                                <b>Tiền:</b> {w.money}
                                                {w.moneyCap > 0 && (
                                                    <>
                                                        {' '}
                                                        · đã chi <b>{vnd(d.spent)}</b>
                                                    </>
                                                )}
                                            </span>
                                        </div>
                                        {w.moneyCap > 0 && w.id === 'phong_van' && (
                                            <div className="mt-2 pl-6">
                                                <Progress value={d.spent} max={w.moneyCap} tone={d.spent > w.moneyCap ? 'bad' : 'info'} />
                                            </div>
                                        )}
                                    </div>
                                    <div className={`${boxCls} bg-bg p-3 text-sm`}>
                                        <div className="flex items-center gap-2 font-extrabold">
                                            <Dot tone={RULE[d.rule.state].tone} /> Ngưỡng dừng
                                        </div>
                                        <p className="mt-1">{w.stopRule}</p>
                                        <p className="mt-1 text-xs text-muted">Hiện tại: {d.rule.detail}</p>
                                    </div>
                                    <div>
                                        <div className="text-sm font-extrabold mb-1">Tuần này ({thisWeek.filter(t => t.done).length}/{thisWeek.length} xong)</div>
                                        {thisWeek.length === 0 ? (
                                            <p className="text-sm text-muted">Không có việc nào của mảng này.</p>
                                        ) : (
                                            <ul className="text-sm space-y-1">
                                                {thisWeek.map(t => (
                                                    <li key={t.id} className={t.done ? 'line-through text-muted' : ''}>
                                                        {t.done ? '✓' : '○'} {t.title}
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="text-sm">
                                <span className="font-extrabold">Vì sao làm:</span> {w.why}
                            </div>

                            <div>
                                <h3 className="font-extrabold mb-1 flex items-center gap-1.5">
                                    <FileText className="w-4 h-4" /> Tài liệu dùng cho mảng này
                                </h3>
                                <ul className="text-sm space-y-0.5">
                                    {w.docs.map(doc => (
                                        <li key={doc.file}>
                                            <code className="text-[13px] px-1.5 rounded bg-surface-2">{doc.file}</code> {doc.what}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </section>
                );
            })}

            <Card title="Để sau" desc="Ý tưởng cố ý chưa làm, kèm lý do, để khỏi phải nghĩ lại mỗi tuần.">
                <ul className="divide-y divide-line-soft">
                    {DEFERRED.map(d => (
                        <li key={d.idea} className="py-3 grid sm:grid-cols-[1fr_2fr_auto] gap-1 sm:gap-4 text-sm">
                            <span className="font-bold">{d.idea}</span>
                            <span className="text-muted">{d.why}</span>
                            <span className="text-xs font-bold sm:text-right">{d.when}</span>
                        </li>
                    ))}
                </ul>
            </Card>
        </div>
    );
}

/** Steps left to right, each a box with its count; the drop shows how many did not move on. */
function Funnel({ steps }: { steps: FunnelStep[] }) {
    const max = Math.max(1, ...steps.map(s => s.count));
    return (
        <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {steps.map(s => (
                <li key={s.label} className="rounded-xl border-2 border-ink bg-bg p-3">
                    <div className="text-3xl font-extrabold tabular-nums leading-none">{s.count}</div>
                    <div className="mt-1 text-xs font-bold leading-tight">{s.label}</div>
                    <div className="mt-2 h-1.5 rounded-full bg-surface-3 overflow-hidden">
                        <div className="h-full bg-ink" style={{ width: `${(s.count / max) * 100}%` }} />
                    </div>
                </li>
            ))}
        </ol>
    );
}
