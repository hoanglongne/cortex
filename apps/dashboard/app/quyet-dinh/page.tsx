'use client';

import { useState } from 'react';
import { Plus, Undo2 } from 'lucide-react';
import { useProduct } from '../lib/product-context';
import { insertRow, updateRow, useRows } from '../lib/data';
import { todayISO } from '../lib/today';
import { shortDate } from '../lib/week';
import { DECISION_GROUP } from '../lib/labels';
import type { Decision, DecisionGroup } from '../lib/types';
import { Badge, Button, Card, Chip, Empty, ErrorLine, Field, Loading, PageHeader, inputCls } from '../components/ui';

const GROUPS = Object.keys(DECISION_GROUP) as DecisionGroup[];

export default function DecisionsPage() {
    const { product } = useProduct();
    const decisions = useRows<Decision>('dash_decisions', product.id, { column: 'sort' });
    const [group, setGroup] = useState<DecisionGroup | 'all'>('all');
    const [title, setTitle] = useState('');
    const [context, setContext] = useState('');
    const [newGroup, setNewGroup] = useState<DecisionGroup>('khac');
    const [error, setError] = useState('');

    if (!decisions.rows) return decisions.error ? <ErrorLine text={decisions.error} /> : <Loading />;
    const rows = decisions.rows;
    const shown = rows.filter(d => group === 'all' || d.grp === group);
    const open = shown.filter(d => d.status === 'mo');
    const closed = shown
        .filter(d => d.status === 'da_chot')
        .sort((a, b) => (b.decided_at ?? '').localeCompare(a.decided_at ?? '') || a.sort - b.sort);
    const count = (g: DecisionGroup) => rows.filter(d => d.grp === g).length;

    const run = async (fn: () => Promise<void>) => {
        setError('');
        try {
            await fn();
            decisions.reload();
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Sổ quyết định"
                desc="Mọi thứ đã chốt, ở một chỗ: chốt gì, ngày nào, từ tài liệu nào. Việc còn mở nằm trên cùng; gõ lựa chọn rồi bấm Chốt, dashboard ghi ngày."
            />
            <ErrorLine text={error} />

            <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
                <Chip active={group === 'all'} onClick={() => setGroup('all')} count={rows.length}>
                    Tất cả
                </Chip>
                {GROUPS.filter(g => count(g) > 0).map(g => (
                    <Chip key={g} active={group === g} onClick={() => setGroup(g)} count={count(g)}>
                        {DECISION_GROUP[g]}
                    </Chip>
                ))}
            </div>

            <Card title={`Đang chờ bạn (${open.length})`} fill={open.length ? 'peach' : 'white'}>
                {open.length === 0 && <Empty>Không còn gì để quyết{group === 'all' ? '' : ' trong nhóm này'}.</Empty>}
                <div className="space-y-3">
                    {open.map(d => (
                        <OpenDecision key={d.id} d={d} onDecide={text => run(() => updateRow('dash_decisions', d.id, { status: 'da_chot', decision: text, decided_at: todayISO() }))} />
                    ))}
                </div>
            </Card>

            <Card title={`Đã chốt (${closed.length})`} desc="Mới nhất trước.">
                {closed.length === 0 && <Empty>Chưa chốt gì.</Empty>}
                <ul className="divide-y divide-line-soft">
                    {closed.map(d => (
                        <li key={d.id} className="py-3 flex gap-3">
                            <div className="w-14 shrink-0 text-xs font-bold tabular-nums pt-1">{shortDate(d.decided_at)}</div>
                            <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-sm font-bold">{d.title}</span>
                                    <Badge>{DECISION_GROUP[d.grp]}</Badge>
                                </div>
                                <div className="text-[15px] mt-1">
                                    <span className="px-1.5 rounded-md bg-lime font-bold">→</span> {d.decision}
                                </div>
                                {d.source && <div className="text-xs text-muted mt-1">Nguồn: {d.source}</div>}
                            </div>
                            <button
                                onClick={() => void run(() => updateRow('dash_decisions', d.id, { status: 'mo', decided_at: null }))}
                                className="text-subtle hover:text-ink self-start"
                                title="Mở lại"
                                aria-label="Mở lại"
                            >
                                <Undo2 className="w-4 h-4" />
                            </button>
                        </li>
                    ))}
                </ul>
            </Card>

            <Card title="Thêm việc cần quyết">
                <form
                    className="space-y-3"
                    onSubmit={e => {
                        e.preventDefault();
                        if (!title.trim()) return;
                        void run(async () => {
                            await insertRow('dash_decisions', {
                                product: product.id,
                                title: title.trim(),
                                context: context.trim() || null,
                                grp: newGroup,
                                sort: rows.length + 1,
                            });
                            setTitle('');
                            setContext('');
                        });
                    }}
                >
                    <div className="grid sm:grid-cols-[1fr_200px] gap-3">
                        <Field label="Cần quyết gì">
                            <input value={title} onChange={e => setTitle(e.target.value)} className={inputCls} maxLength={200} required />
                        </Field>
                        <Field label="Nhóm">
                            <select value={newGroup} onChange={e => setNewGroup(e.target.value as DecisionGroup)} className={inputCls}>
                                {GROUPS.map(g => (
                                    <option key={g} value={g}>
                                        {DECISION_GROUP[g]}
                                    </option>
                                ))}
                            </select>
                        </Field>
                    </div>
                    <Field label="Bối cảnh (tuỳ chọn)">
                        <input value={context} onChange={e => setContext(e.target.value)} className={inputCls} />
                    </Field>
                    <Button type="submit" variant="primary">
                        <Plus className="w-4 h-4" /> Thêm
                    </Button>
                </form>
            </Card>
        </div>
    );
}

function OpenDecision({ d, onDecide }: { d: Decision; onDecide: (text: string) => void }) {
    const [text, setText] = useState(d.decision ?? '');
    return (
        <div className="rounded-2xl border-2 border-ink bg-surface p-4 shadow-[var(--shadow-block-sm)]">
            <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{d.title}</span>
                <Badge>{DECISION_GROUP[d.grp]}</Badge>
            </div>
            {d.context && <div className="text-sm text-muted mt-0.5">{d.context}</div>}
            {d.source && <div className="text-xs text-muted mt-0.5">Nguồn: {d.source}</div>}
            <form
                className="mt-2 flex flex-col sm:flex-row gap-2"
                onSubmit={e => {
                    e.preventDefault();
                    if (text.trim()) onDecide(text.trim());
                }}
            >
                <input value={text} onChange={e => setText(e.target.value)} placeholder="Bạn chọn gì?" className={inputCls} />
                <Button type="submit" variant="primary">
                    Chốt
                </Button>
            </form>
        </div>
    );
}
