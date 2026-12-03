'use client';

import { useState } from 'react';
import { Plus, Undo2 } from 'lucide-react';
import { useProduct } from '../lib/product-context';
import { insertRow, updateRow, useRows } from '../lib/data';
import { todayISO } from '../lib/today';
import { shortDate } from '../lib/week';
import type { Decision } from '../lib/types';
import { Button, Card, Empty, ErrorLine, Field, Loading, PageHeader, inputCls } from '../components/ui';

export default function DecisionsPage() {
    const { product } = useProduct();
    const decisions = useRows<Decision>('dash_decisions', product.id, { column: 'sort' });
    const [title, setTitle] = useState('');
    const [context, setContext] = useState('');
    const [error, setError] = useState('');

    if (!decisions.rows) return decisions.error ? <ErrorLine text={decisions.error} /> : <Loading />;
    const open = decisions.rows.filter(d => d.status === 'mo');
    const closed = decisions.rows.filter(d => d.status === 'da_chot').sort((a, b) => (b.decided_at ?? '').localeCompare(a.decided_at ?? ''));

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
            <PageHeader title="Quyết định" desc="Những việc chỉ bạn quyết được. Gõ lựa chọn rồi bấm Chốt, dashboard ghi lại ngày." />
            <ErrorLine text={error} />

            <Card title={`Đang chờ (${open.length})`}>
                {open.length === 0 && <Empty>Không còn gì để quyết.</Empty>}
                <div className="space-y-3">
                    {open.map(d => (
                        <OpenDecision key={d.id} d={d} onDecide={text => run(() => updateRow('dash_decisions', d.id, { status: 'da_chot', decision: text, decided_at: todayISO() }))} />
                    ))}
                </div>
            </Card>

            <Card title="Thêm việc cần quyết">
                <form
                    className="space-y-3"
                    onSubmit={e => {
                        e.preventDefault();
                        if (!title.trim()) return;
                        void run(async () => {
                            await insertRow('dash_decisions', { product: product.id, title: title.trim(), context: context.trim() || null, sort: decisions.rows!.length + 1 });
                            setTitle('');
                            setContext('');
                        });
                    }}
                >
                    <Field label="Cần quyết gì">
                        <input value={title} onChange={e => setTitle(e.target.value)} className={inputCls} maxLength={200} required />
                    </Field>
                    <Field label="Bối cảnh (tuỳ chọn)">
                        <input value={context} onChange={e => setContext(e.target.value)} className={inputCls} />
                    </Field>
                    <Button type="submit" variant="primary">
                        <Plus className="w-4 h-4" /> Thêm
                    </Button>
                </form>
            </Card>

            <Card title={`Đã chốt (${closed.length})`}>
                {closed.length === 0 && <Empty>Chưa chốt gì.</Empty>}
                <ul className="divide-y divide-line-soft">
                    {closed.map(d => (
                        <li key={d.id} className="py-3 flex gap-3">
                            <div className="flex-1">
                                <div className="text-sm font-medium">{d.title}</div>
                                <div className="text-[15px] font-bold mt-1 inline-block px-2 rounded-md bg-lime">→ {d.decision}</div>
                                <div className="text-xs text-subtle mt-0.5">Chốt {shortDate(d.decided_at)}</div>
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
        </div>
    );
}

function OpenDecision({ d, onDecide }: { d: Decision; onDecide: (text: string) => void }) {
    const [text, setText] = useState(d.decision ?? '');
    return (
        <div className="rounded-2xl border-2 border-ink bg-surface p-4 shadow-[var(--shadow-block-sm)]">
            <div className="font-semibold">{d.title}</div>
            {d.context && <div className="text-sm text-muted mt-0.5">{d.context}</div>}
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
