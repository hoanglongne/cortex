'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { insertRow } from '../lib/data';
import { statsBy, type Stats } from '../lib/content';
import { contentRule } from '../lib/rules';
import { FORMAT, PLATFORM } from '../lib/labels';
import type { Product } from '../lib/products';
import { todayISO } from '../lib/today';
import { shortDate } from '../lib/week';
import type { Channel, Content, ContentFormat, Platform, Post } from '../lib/types';
import { Badge, Button, Card, Drawer, Empty, ErrorLine, Field, inputCls } from '../components/ui';
import { Publication } from './ContentEditor';

export function Numbers({ product, posts, content, channels, onOpen, onChanged }: { product: Product; posts: Post[]; content: Content[]; channels: Channel[]; onOpen: (id: string) => void; onChanged: () => void }) {
    const rule = contentRule(posts, product);
    const byId = new Map(content.map(c => [c.id, c]));
    const chName = new Map(channels.map(c => [c.id, c.name]));
    const published = posts.filter(p => p.status === 'da_dang').sort((a, b) => b.posted_at.localeCompare(a.posted_at));
    const [all] = statsBy(posts, () => 'all');
    const [loose, setLoose] = useState<string | null>(null);
    const loosePost = loose ? posts.find(p => p.id === loose) : undefined;

    const tables: { title: string; desc: string; rows: Stats[]; label: (k: string) => string }[] = [
        { title: 'Theo định dạng', desc: 'Bài viết, ảnh, video ngắn hay video dài: cái nào kéo được người?', rows: statsBy(posts, p => (p.content_id ? (byId.get(p.content_id)?.format ?? null) : null)), label: k => FORMAT[k as ContentFormat] ?? 'Chưa gắn nội dung' },
        { title: 'Theo kênh', desc: 'Nơi nào có người bấm, nơi nào im lặng.', rows: statsBy(posts, p => p.channel_id), label: k => chName.get(k) ?? 'Chưa gắn kênh' },
        { title: 'Theo chủ đề', desc: 'Chủ đề nào chạm.', rows: statsBy(posts, p => (p.content_id ? (byId.get(p.content_id)?.pillar ?? null) : null)), label: k => (k === '–' ? 'Chưa có chủ đề' : k) },
        { title: 'Theo nền tảng', desc: '', rows: statsBy(posts, p => p.platform), label: k => PLATFORM[k as Platform] ?? k },
    ];

    return (
        <div className="space-y-5">
            <Card>
                <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-2xl font-extrabold tabular-nums">
                        {all?.posts ?? 0}
                        <span className="text-sm font-normal text-muted"> / {product.stop.posts} lần đăng để đánh giá</span>
                    </span>
                    <Badge tone={rule.state === 'dung' ? 'bad' : rule.state === 'on' ? 'ok' : 'neutral'}>{rule.detail}</Badge>
                </div>
                <div className="mt-4 grid grid-cols-3 sm:grid-cols-6 gap-2 text-center rounded-xl border-2 border-ink bg-sky py-3">
                    {(
                        [
                            ['Xem', all?.views ?? 0],
                            ['Comment', all?.comments ?? 0],
                            ['Chia sẻ', all?.shares ?? 0],
                            ['Bấm link', all?.clicks ?? 0],
                            ['Vào dùng thử', all?.signups ?? 0],
                            ['% xem video', all?.watchPct == null ? '–' : `${all.watchPct}%`],
                        ] as [string, number | string][]
                    ).map(([k, v]) => (
                        <div key={k}>
                            <div className="text-xl font-extrabold tabular-nums">{v}</div>
                            <div className="text-xs">{k}</div>
                        </div>
                    ))}
                </div>
                <p className="mt-3 text-xs text-muted">
                    Ngưỡng: sau {product.stop.posts} lần đăng mà gần như không ai bấm link hay nhắn hỏi thì đổi nền tảng hoặc định dạng, không tăng giờ. Số ít thì đừng kết luận &quot;định dạng A tốt hơn B&quot;: vài chục lượt
                    xem là chưa đủ.
                </p>
            </Card>

            <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-2 gap-5">
                {tables.map(t => (
                    <Card key={t.title} title={t.title} desc={t.desc || undefined}>
                        {t.rows.length === 0 ? (
                            <Empty>Chưa có bài đã đăng.</Empty>
                        ) : (
                            <div className="overflow-x-auto -mx-4 sm:mx-0">
                                <table className="w-full text-sm min-w-[440px] tabular-nums">
                                    <thead className="text-[13px] text-muted text-left">
                                        <tr>
                                            <th className="py-1.5 px-4 sm:px-2 font-normal"></th>
                                            <th className="py-1.5 px-2 font-normal text-right">Bài</th>
                                            <th className="py-1.5 px-2 font-normal text-right">Xem</th>
                                            <th className="py-1.5 px-2 font-normal text-right">Comment</th>
                                            <th className="py-1.5 px-2 font-normal text-right">Bấm</th>
                                            <th className="py-1.5 px-2 font-normal text-right">Dùng thử</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {t.rows.map(r => (
                                            <tr key={r.key} className="border-t border-line-soft">
                                                <td className="py-2 px-4 sm:px-2 font-bold font-sans">{t.label(r.key)}</td>
                                                <td className="py-2 px-2 text-right">{r.posts}</td>
                                                <td className="py-2 px-2 text-right">{r.views}</td>
                                                <td className="py-2 px-2 text-right">{r.comments}</td>
                                                <td className="py-2 px-2 text-right">{r.clicks}</td>
                                                <td className="py-2 px-2 text-right">{r.signups}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </Card>
                ))}
            </div>

            <Card title="Mọi lần đã đăng" desc="Bấm một dòng để mở nội dung và ghi số.">
                {published.length === 0 && <Empty>Chưa có.</Empty>}
                <ul className="divide-y divide-line-soft">
                    {published.map(p => {
                        const c = p.content_id ? byId.get(p.content_id) : undefined;
                        const missing = [p.views, p.clicks, p.comments, p.signups].every(v => v === null);
                        return (
                            <li key={p.id}>
                                <button onClick={() => (c ? onOpen(c.id) : setLoose(p.id))} className="w-full text-left py-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 hover:bg-surface-2 -mx-1 px-1 rounded-lg">
                                    <span className="text-xs font-bold tabular-nums w-12">{shortDate(p.posted_at)}</span>
                                    <span className="flex-1 min-w-40 font-bold text-sm">{c?.title ?? p.title}</span>
                                    <span className="text-xs text-muted">
                                        {p.channel_id ? chName.get(p.channel_id) : PLATFORM[p.platform]}
                                        {c && ` · ${FORMAT[c.format]}`}
                                    </span>
                                    {missing ? <Badge tone="warn">Chưa ghi số</Badge> : <span className="text-xs tabular-nums">{p.views ?? 0} xem · {p.clicks ?? 0} bấm</span>}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </Card>

            <QuickLog productId={product.id} onChanged={onChanged} />

            {loosePost && (
                <Drawer title={loosePost.title} onClose={() => setLoose(null)}>
                    <Publication
                        post={loosePost}
                        channels={channels}
                        video={loosePost.platform === 'tiktok' || loosePost.platform === 'youtube'}
                        run={async fn => {
                            await fn();
                            onChanged();
                        }}
                    />
                </Drawer>
            )}
        </div>
    );
}

/** For something posted on the fly, without a piece in the plan. */
function QuickLog({ productId, onChanged }: { productId: string; onChanged: () => void }) {
    const [title, setTitle] = useState('');
    const [platform, setPlatform] = useState<Platform>('facebook');
    const [date, setDate] = useState(todayISO);
    const [error, setError] = useState('');
    return (
        <Card title="Ghi nhanh một bài đã đăng" desc="Cho bài đăng ngẫu hứng, không qua Kế hoạch. Có nội dung trong Kế hoạch thì ghi ở đó để biết định dạng và chủ đề.">
            <form
                className="grid sm:grid-cols-[1fr_160px_160px_auto] gap-2 items-end"
                onSubmit={async e => {
                    e.preventDefault();
                    if (!title.trim()) return;
                    setError('');
                    try {
                        await insertRow('dash_posts', { product: productId, title: title.trim(), platform, posted_at: date, status: 'da_dang' });
                        setTitle('');
                        onChanged();
                    } catch (err) {
                        setError(err instanceof Error ? err.message : String(err));
                    }
                }}
            >
                <Field label="Tiêu đề">
                    <input value={title} onChange={e => setTitle(e.target.value)} className={inputCls} maxLength={200} />
                </Field>
                <Field label="Nền tảng">
                    <select value={platform} onChange={e => setPlatform(e.target.value as Platform)} className={inputCls}>
                        {(Object.keys(PLATFORM) as Platform[]).map(k => (
                            <option key={k} value={k}>
                                {PLATFORM[k]}
                            </option>
                        ))}
                    </select>
                </Field>
                <Field label="Ngày">
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} className={inputCls} />
                </Field>
                <Button type="submit">
                    <Plus className="w-4 h-4" /> Ghi
                </Button>
            </form>
            <ErrorLine text={error} />
        </Card>
    );
}
