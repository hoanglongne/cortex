'use client';

import { useState } from 'react';
import { ExternalLink, Plus, Trash2 } from 'lucide-react';
import { useProduct } from '../lib/product-context';
import { deleteRow, insertRow, updateRow, useRows } from '../lib/data';
import { contentRule } from '../lib/rules';
import { PLATFORM } from '../lib/labels';
import { todayISO } from '../lib/today';
import { shortDate } from '../lib/week';
import type { Platform, Post } from '../lib/types';
import { Badge, Button, Card, Empty, ErrorLine, Field, Loading, PageHeader, inputCls } from '../components/ui';

type NumKey = 'views' | 'clicks' | 'comments' | 'signups';
const NUMS: { k: NumKey; label: string }[] = [
    { k: 'views', label: 'Xem' },
    { k: 'clicks', label: 'Bấm link' },
    { k: 'comments', label: 'Bình luận' },
    { k: 'signups', label: 'Vào dùng thử' },
];

export default function ContentPage() {
    const { product } = useProduct();
    const posts = useRows<Post>('dash_posts', product.id, { column: 'posted_at', ascending: false });
    const [title, setTitle] = useState('');
    const [url, setUrl] = useState('');
    const [platform, setPlatform] = useState<Platform>('facebook');
    const [date, setDate] = useState(todayISO);
    const [error, setError] = useState('');

    if (!posts.rows) return posts.error ? <ErrorLine text={posts.error} /> : <Loading />;
    const rule = contentRule(posts.rows, product);
    const total = (k: NumKey) => posts.rows!.reduce((n, p) => n + (p[k] ?? 0), 0);

    const run = async (fn: () => Promise<void>) => {
        setError('');
        try {
            await fn();
            posts.reload();
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
    };

    const add = () =>
        run(async () => {
            if (!title.trim()) return;
            const link = url.trim();
            if (link && !/^https?:\/\//i.test(link)) throw new Error('Link phải bắt đầu bằng http:// hoặc https://');
            await insertRow('dash_posts', { product: product.id, title: title.trim(), url: link || null, platform, posted_at: date });
            setTitle('');
            setUrl('');
        });

    const setNum = (p: Post, k: NumKey, raw: string) => {
        const v = raw.trim() === '' ? null : Math.max(0, Math.round(Number(raw) || 0));
        if (v === p[k]) return;
        void run(() => updateRow('dash_posts', p.id, { [k]: v }));
    };

    return (
        <div className="space-y-6">
            <PageHeader title="Nội dung" desc="Ghi lại mỗi bài bạn đã tự đăng, rồi cập nhật số sau 1–2 ngày. Dashboard không đăng gì." />
            <Card>
                <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-2xl font-bold tabular-nums">
                        {posts.rows.length}
                        <span className="text-sm font-normal text-muted"> / {product.stop.posts} bài để đánh giá</span>
                    </span>
                    <Badge tone={rule.state === 'dung' ? 'bad' : rule.state === 'on' ? 'ok' : 'neutral'}>{rule.detail}</Badge>
                </div>
                <div className="mt-4 grid grid-cols-4 gap-2 text-center rounded-xl border-2 border-ink bg-sky py-3">
                    {NUMS.map(n => (
                        <div key={n.k}>
                            <div className="text-xl font-bold tabular-nums">{total(n.k)}</div>
                            <div className="text-xs text-muted">{n.label}</div>
                        </div>
                    ))}
                </div>
                <p className="mt-3 text-xs text-muted">
                    Ngưỡng: sau {product.stop.posts} bài mà gần như không ai bấm link hay nhắn hỏi thì đổi nền tảng, không tăng giờ.
                </p>
            </Card>

            <Card title="Ghi bài mới">
                <form
                    className="grid sm:grid-cols-2 gap-3"
                    onSubmit={e => {
                        e.preventDefault();
                        void add();
                    }}
                >
                    <Field label="Tiêu đề / tình huống">
                        <input value={title} onChange={e => setTitle(e.target.value)} className={inputCls} maxLength={200} required />
                    </Field>
                    <Field label="Link bài (tuỳ chọn)">
                        <input value={url} onChange={e => setUrl(e.target.value)} className={inputCls} placeholder="https://" />
                    </Field>
                    <Field label="Nền tảng">
                        <select value={platform} onChange={e => setPlatform(e.target.value as Platform)} className={inputCls}>
                            {Object.entries(PLATFORM).map(([k, v]) => (
                                <option key={k} value={k}>
                                    {v}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Field label="Ngày đăng">
                        <input type="date" value={date} onChange={e => setDate(e.target.value)} className={inputCls} />
                    </Field>
                    <div className="sm:col-span-2">
                        <Button type="submit" variant="primary">
                            <Plus className="w-4 h-4" /> Thêm
                        </Button>
                    </div>
                </form>
                <ErrorLine text={error} />
            </Card>

            <div className="space-y-2">
                {posts.rows.length === 0 && <Empty>Chưa có bài nào.</Empty>}
                {posts.rows.map(p => (
                    <div key={p.id} className="rounded-2xl border-[2.5px] border-ink shadow-[var(--shadow-block)] bg-surface p-4">
                        <div className="flex items-start gap-2">
                            <div className="flex-1">
                                <div className="font-bold">{p.title}</div>
                                <div className="text-xs text-muted mt-0.5">
                                    {PLATFORM[p.platform]} · {shortDate(p.posted_at)}
                                </div>
                            </div>
                            {p.url && (
                                <a href={p.url} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-ink" aria-label="Mở bài">
                                    <ExternalLink className="w-4 h-4" />
                                </a>
                            )}
                            <button
                                onClick={() => {
                                    if (confirm(`Xoá "${p.title}"?`)) void run(() => deleteRow('dash_posts', p.id));
                                }}
                                className="text-subtle hover:text-danger"
                                aria-label="Xoá"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="mt-3 grid grid-cols-4 gap-2">
                            {NUMS.map(n => (
                                <Field key={n.k} label={n.label}>
                                    <input
                                        inputMode="numeric"
                                        defaultValue={p[n.k] ?? ''}
                                        onBlur={e => setNum(p, n.k, e.target.value)}
                                        className={`${inputCls} tabular-nums`}
                                    />
                                </Field>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
