'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { deleteRow, insertRow } from '../lib/data';
import { QUOTE_KIND } from '../lib/labels';
import { todayISO } from '../lib/today';
import { shortDate } from '../lib/week';
import type { Content, Person, Post, Quote, QuoteKind } from '../lib/types';
import { Button, Card, Chip, Empty, ErrorLine, Field, inputCls } from '../components/ui';

export function Quotes({ product, quotes, posts, content, people, onChanged }: { product: string; quotes: Quote[]; posts: Post[]; content: Content[]; people: Person[]; onChanged: () => void }) {
    const [theme, setTheme] = useState<string | 'all'>('all');
    const [f, setF] = useState({ text: '', kind: 'comment' as QuoteKind, theme: '', post_id: '', person_id: '', said_at: todayISO() });
    const [error, setError] = useState('');
    const themes = [...new Set(quotes.map(q => q.theme).filter((x): x is string => !!x))].sort();
    const shown = quotes.filter(q => theme === 'all' || q.theme === theme);
    const postTitle = (id: string) => {
        const p = posts.find(x => x.id === id);
        return p ? (content.find(c => c.id === p.content_id)?.title ?? p.title) : '';
    };
    const personName = (id: string) => people.find(x => x.id === id)?.name ?? '';
    const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF(x => ({ ...x, [k]: e.target.value }));

    return (
        <div className="space-y-5">
            <Card
                title="Chép lời người học"
                desc="Chép nguyên văn, đừng sửa câu chữ: đây là nguồn để viết định vị và bài sau, bằng chính lời của họ. Một người nói thì chỉ là 'theo dõi'; cần ≥5 người cùng ý mới thành kết luận."
            >
                <form
                    className="space-y-3"
                    onSubmit={async e => {
                        e.preventDefault();
                        if (!f.text.trim()) return;
                        setError('');
                        try {
                            await insertRow('dash_quotes', {
                                product,
                                text: f.text.trim(),
                                kind: f.kind,
                                theme: f.theme.trim() || null,
                                post_id: f.post_id || null,
                                person_id: f.person_id || null,
                                said_at: f.said_at,
                            });
                            setF(x => ({ ...x, text: '' }));
                            onChanged();
                        } catch (err) {
                            setError(err instanceof Error ? err.message : String(err));
                        }
                    }}
                >
                    <Field label="Câu họ nói (nguyên văn)">
                        <textarea value={f.text} onChange={set('text')} rows={3} className={`${inputCls} h-auto py-2`} maxLength={2000} />
                    </Field>
                    <div className="grid sm:grid-cols-3 gap-3">
                        <Field label="Từ đâu">
                            <select value={f.kind} onChange={set('kind')} className={inputCls}>
                                {(Object.keys(QUOTE_KIND) as QuoteKind[]).map(k => (
                                    <option key={k} value={k}>
                                        {QUOTE_KIND[k]}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Ý chính" hint="Ví dụ: sợ nói sai, học rồi quên, thấy câu chêm kỳ">
                            <input value={f.theme} onChange={set('theme')} className={inputCls} list="quote-themes" />
                            <datalist id="quote-themes">
                                {themes.map(t => (
                                    <option key={t} value={t} />
                                ))}
                            </datalist>
                        </Field>
                        <Field label="Ngày">
                            <input type="date" value={f.said_at} onChange={set('said_at')} className={inputCls} />
                        </Field>
                        {f.kind === 'comment' ? (
                            <Field label="Dưới bài nào (tuỳ chọn)">
                                <select value={f.post_id} onChange={set('post_id')} className={inputCls}>
                                    <option value="">–</option>
                                    {posts
                                        .filter(p => p.status === 'da_dang')
                                        .map(p => (
                                            <option key={p.id} value={p.id}>
                                                {shortDate(p.posted_at)} · {postTitle(p.id)}
                                            </option>
                                        ))}
                                </select>
                            </Field>
                        ) : (
                            <Field label="Ai nói (tuỳ chọn)">
                                <select value={f.person_id} onChange={set('person_id')} className={inputCls}>
                                    <option value="">–</option>
                                    {people.map(p => (
                                        <option key={p.id} value={p.id}>
                                            {p.code ? `${p.code} · ` : ''}
                                            {p.name}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                        )}
                    </div>
                    <Button type="submit" variant="primary">
                        <Plus className="w-4 h-4" /> Lưu câu này
                    </Button>
                    <ErrorLine text={error} />
                </form>
            </Card>

            {themes.length > 0 && (
                <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
                    <Chip active={theme === 'all'} onClick={() => setTheme('all')} count={quotes.length}>
                        Tất cả
                    </Chip>
                    {themes.map(t => (
                        <Chip key={t} active={theme === t} onClick={() => setTheme(t)} count={quotes.filter(q => q.theme === t).length}>
                            {t}
                        </Chip>
                    ))}
                </div>
            )}

            {shown.length === 0 && <Empty>Chưa có câu nào.</Empty>}
            <div className="grid md:grid-cols-2 gap-3">
                {shown.map(q => (
                    <figure key={q.id} className="rounded-2xl border-2 border-ink bg-surface p-4 shadow-[var(--shadow-block-sm)]">
                        <blockquote className="text-[15px] font-medium leading-relaxed">“{q.text}”</blockquote>
                        <figcaption className="mt-2 flex items-start gap-2 text-xs text-muted">
                            <span className="flex-1">
                                {QUOTE_KIND[q.kind]} · {shortDate(q.said_at)}
                                {q.theme && <> · <b className="text-ink">{q.theme}</b></>}
                                {q.post_id && <> · dưới &quot;{postTitle(q.post_id)}&quot;</>}
                                {q.person_id && <> · {personName(q.person_id)}</>}
                            </span>
                            <button
                                onClick={async () => {
                                    if (!confirm('Xoá câu này?')) return;
                                    await deleteRow('dash_quotes', q.id);
                                    onChanged();
                                }}
                                className="text-subtle hover:text-danger"
                                aria-label="Xoá"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </figcaption>
                    </figure>
                ))}
            </div>
        </div>
    );
}
