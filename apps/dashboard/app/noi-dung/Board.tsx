'use client';

import { useState } from 'react';
import { CalendarClock, Clapperboard, FileText, Image as ImageIcon, Plus, Video } from 'lucide-react';
import { insertRowId } from '../lib/data';
import { newChecklist, progress } from '../lib/content';
import { CONTENT_STATUS, FORMAT } from '../lib/labels';
import { shortDate } from '../lib/week';
import type { Content, ContentFormat, ContentStatus, Post } from '../lib/types';
import { Button, Chip, ErrorLine, inputCls } from '../components/ui';

export const FORMAT_ICON: Record<ContentFormat, typeof FileText> = {
    bai_viet: FileText,
    anh: ImageIcon,
    video_ngan: Video,
    video_dai: Clapperboard,
};

export const FORMAT_FILL: Record<ContentFormat, string> = {
    bai_viet: 'bg-surface',
    anh: 'bg-sky',
    video_ngan: 'bg-pink',
    video_dai: 'bg-peach',
};

const COLUMNS: { status: ContentStatus; hint: string }[] = [
    { status: 'y_tuong', hint: 'Ghi lại hết, chưa cần hay' },
    { status: 'dang_lam', hint: 'Đang viết, quay, dựng' },
    { status: 'cho_duyet', hint: 'Bạn đọc lại lần cuối' },
    { status: 'san_sang', hint: 'Chờ tới ngày đăng' },
    { status: 'da_dang', hint: 'Nhớ ghi số sau 1–2 ngày' },
];

export function Board({ product, content, posts, onOpen, onChanged }: { product: string; content: Content[]; posts: Post[]; onOpen: (id: string) => void; onChanged: () => void }) {
    const [format, setFormat] = useState<ContentFormat | 'all'>('all');
    const [title, setTitle] = useState('');
    const [newFormat, setNewFormat] = useState<ContentFormat>('bai_viet');
    const [showArchive, setShowArchive] = useState(false);
    const [error, setError] = useState('');

    const shown = content.filter(c => format === 'all' || c.format === format);
    const count = (f: ContentFormat) => content.filter(c => c.format === f && c.status !== 'luu_tru').length;
    const archived = shown.filter(c => c.status === 'luu_tru');

    const add = async () => {
        if (!title.trim()) return;
        setError('');
        try {
            const id = await insertRowId('dash_content', { product, title: title.trim(), format: newFormat, status: 'y_tuong', checklist: newChecklist(newFormat) });
            setTitle('');
            onChanged();
            onOpen(id);
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
    };

    return (
        <div className="space-y-4">
            <form
                className="flex flex-col sm:flex-row gap-2"
                onSubmit={e => {
                    e.preventDefault();
                    void add();
                }}
            >
                <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Ý tưởng mới, ví dụ: Câu chêm khi đi phỏng vấn xin việc" className={inputCls} maxLength={200} />
                <select value={newFormat} onChange={e => setNewFormat(e.target.value as ContentFormat)} className={`${inputCls} sm:w-48`} aria-label="Định dạng">
                    {(Object.keys(FORMAT) as ContentFormat[]).map(k => (
                        <option key={k} value={k}>
                            {FORMAT[k]}
                        </option>
                    ))}
                </select>
                <Button type="submit" variant="primary">
                    <Plus className="w-4 h-4" /> Thêm
                </Button>
            </form>
            <ErrorLine text={error} />

            <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
                <Chip active={format === 'all'} onClick={() => setFormat('all')}>
                    Tất cả
                </Chip>
                {(Object.keys(FORMAT) as ContentFormat[]).map(f => (
                    <Chip key={f} active={format === f} onClick={() => setFormat(f)} count={count(f)}>
                        {FORMAT[f]}
                    </Chip>
                ))}
            </div>

            <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x">
                {COLUMNS.map(col => {
                    const list = shown.filter(c => c.status === col.status);
                    return (
                        <section key={col.status} className="snap-start shrink-0 w-[78vw] sm:w-72 xl:flex-1 xl:min-w-0 rounded-2xl border-2 border-ink bg-surface-2 p-2.5">
                            <div className="px-1 pb-2">
                                <div className="flex items-center gap-2">
                                    <h3 className="font-extrabold">{CONTENT_STATUS[col.status]}</h3>
                                    <span className="text-sm font-bold tabular-nums">{list.length}</span>
                                </div>
                                <p className="text-xs text-muted">{col.hint}</p>
                            </div>
                            <div className="space-y-2">
                                {list.map(c => (
                                    <ContentCard key={c.id} c={c} posts={posts} onOpen={onOpen} />
                                ))}
                            </div>
                        </section>
                    );
                })}
            </div>

            {archived.length > 0 && (
                <div>
                    <button className="text-sm font-bold underline underline-offset-4 decoration-2 decoration-lime" onClick={() => setShowArchive(x => !x)}>
                        {showArchive ? 'Ẩn' : 'Xem'} {archived.length} nội dung lưu trữ
                    </button>
                    {showArchive && (
                        <div className="mt-2 grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
                            {archived.map(c => (
                                <ContentCard key={c.id} c={c} posts={posts} onOpen={onOpen} />
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function ContentCard({ c, posts, onOpen }: { c: Content; posts: Post[]; onOpen: (id: string) => void }) {
    const Icon = FORMAT_ICON[c.format];
    const p = progress(c);
    const pubs = posts.filter(x => x.content_id === c.id);
    const next = pubs.filter(x => x.status === 'len_lich').sort((a, b) => a.posted_at.localeCompare(b.posted_at))[0];
    const published = pubs.filter(x => x.status === 'da_dang').length;
    return (
        <button onClick={() => onOpen(c.id)} className={`w-full text-left rounded-xl border-2 border-ink p-3 shadow-[var(--shadow-block-sm)] hover:-translate-y-px transition-transform ${FORMAT_FILL[c.format]}`}>
            <div className="flex items-start gap-2">
                <Icon className="w-4 h-4 mt-0.5 shrink-0" aria-label={FORMAT[c.format]} />
                <span className="text-[15px] font-bold leading-snug flex-1">{c.title}</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium">
                {c.pillar && <span className="px-1.5 rounded-md border border-ink bg-surface">{c.pillar}</span>}
                {p.total > 0 && (
                    <span className="tabular-nums">
                        {p.done}/{p.total} bước
                    </span>
                )}
                {c.due && c.status !== 'da_dang' && <span>hạn {shortDate(c.due)}</span>}
                {next && (
                    <span className="inline-flex items-center gap-1">
                        <CalendarClock className="w-3 h-3" /> {shortDate(next.posted_at)}
                    </span>
                )}
                {published > 0 && <span>đã đăng {published} nơi</span>}
            </div>
            {p.total > 0 && (
                <div className="mt-2 h-1.5 rounded-full bg-surface border border-ink overflow-hidden">
                    <div className="h-full bg-ink" style={{ width: `${(p.done / p.total) * 100}%` }} />
                </div>
            )}
        </button>
    );
}
