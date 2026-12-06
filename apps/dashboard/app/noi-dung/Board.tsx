'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CalendarClock, Clapperboard, Columns3, FileText, Image as ImageIcon, List, Plus, Video } from 'lucide-react';
import { insertRowId, updateRow } from '../lib/data';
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

const PER_COLUMN = 5;
const VIEW_KEY = 'dash-content-view';
type View = 'board' | 'list';

export function Board({ product, content, posts, onOpen, onChanged }: { product: string; content: Content[]; posts: Post[]; onOpen: (id: string) => void; onChanged: () => void }) {
    const [format, setFormat] = useState<ContentFormat | 'all'>('all');
    const [title, setTitle] = useState('');
    const [newFormat, setNewFormat] = useState<ContentFormat>('bai_viet');
    const [showArchive, setShowArchive] = useState(false);
    const [error, setError] = useState('');
    const [view, setViewState] = useState<View>('board');
    const [more, setMore] = useState<Partial<Record<ContentStatus, boolean>>>({});

    useEffect(() => {
        try {
            if (localStorage.getItem(VIEW_KEY) === 'list') setViewState('list');
        } catch {
            // Storage blocked.
        }
    }, []);
    const setView = (v: View) => {
        setViewState(v);
        try {
            localStorage.setItem(VIEW_KEY, v);
        } catch {
            // Ignore.
        }
    };

    const shown = content.filter(c => format === 'all' || c.format === format);
    const count = (f: ContentFormat) => content.filter(c => c.format === f && c.status !== 'luu_tru').length;
    const archived = shown.filter(c => c.status === 'luu_tru');

    const move = async (c: Content, to: ContentStatus) => {
        setError('');
        try {
            await updateRow('dash_content', c.id, { status: to });
            onChanged();
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
    };

    const add = async () => {
        if (!title.trim()) {
            setError('Gõ tên ý tưởng vào ô bên trái trước, rồi bấm Thêm.');
            return;
        }
        setError('');
        try {
            const id = await insertRowId('dash_content', {
                product,
                title: title.trim(),
                format: newFormat,
                status: 'y_tuong',
                checklist: newChecklist(newFormat),
            });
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
                <div className="sm:ml-auto flex shrink-0 rounded-full border-2 border-ink overflow-hidden" role="group" aria-label="Kiểu xem">
                    {(
                        [
                            ['board', 'Bảng', Columns3],
                            ['list', 'Danh sách', List],
                        ] as const
                    ).map(([v, label, Icon]) => (
                        <button
                            key={v}
                            onClick={() => setView(v)}
                            aria-pressed={view === v}
                            className={`inline-flex items-center gap-1.5 px-3 h-9 text-sm font-bold ${view === v ? 'bg-ink text-white' : 'bg-surface hover:bg-surface-2'}`}
                        >
                            <Icon className="w-4 h-4" /> {label}
                        </button>
                    ))}
                </div>
            </div>

            {view === 'list' ? (
                <ListView items={shown.filter(c => c.status !== 'luu_tru')} posts={posts} onOpen={onOpen} />
            ) : (
                <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x">
                    {COLUMNS.map(col => {
                        const list = shown.filter(c => c.status === col.status);
                        const open = more[col.status] || list.length <= PER_COLUMN + 1;
                        const visible = open ? list : list.slice(0, PER_COLUMN);
                        return (
                            <section key={col.status} className="snap-start shrink-0 w-[72vw] sm:w-60 xl:flex-1 xl:min-w-0 rounded-2xl border-2 border-ink bg-surface-2 p-2 self-start">
                                <div className="px-1 pb-2" title={col.hint}>
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-extrabold text-[15px]">{CONTENT_STATUS[col.status]}</h3>
                                        <span className="text-xs font-bold tabular-nums px-1.5 rounded-full bg-surface border border-ink">{list.length}</span>
                                    </div>
                                    <p className="text-[11px] text-muted leading-tight">{col.hint}</p>
                                </div>
                                <div className="space-y-1.5">
                                    {visible.map(c => (
                                        <ContentCard key={c.id} c={c} posts={posts} onOpen={onOpen} onMove={to => void move(c, to)} />
                                    ))}
                                </div>
                                {list.length > PER_COLUMN + 1 && (
                                    <button
                                        className="mt-1.5 w-full h-8 rounded-lg text-xs font-bold border-2 border-dashed border-ink/40 hover:bg-surface"
                                        onClick={() => setMore(m => ({ ...m, [col.status]: !m[col.status] }))}
                                    >
                                        {more[col.status] ? 'Thu gọn' : `Xem thêm ${list.length - PER_COLUMN}`}
                                    </button>
                                )}
                            </section>
                        );
                    })}
                </div>
            )}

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

function meta(c: Content, posts: Post[]) {
    const pubs = posts.filter(x => x.content_id === c.id);
    const next = pubs.filter(x => x.status === 'len_lich').sort((a, b) => a.posted_at.localeCompare(b.posted_at))[0];
    return {
        p: progress(c),
        next,
        published: pubs.filter(x => x.status === 'da_dang').length,
    };
}

/** One small card: title (two lines at most) and a single line of facts. */
function ContentCard({ c, posts, onOpen, onMove }: { c: Content; posts: Post[]; onOpen: (id: string) => void; onMove?: (to: ContentStatus) => void }) {
    const at = ORDER.indexOf(c.status);
    const Icon = FORMAT_ICON[c.format];
    const { p, next, published } = meta(c, posts);
    return (
        <div className="relative">
            <button
                onClick={() => onOpen(c.id)}
                title={c.title}
                className={`w-full text-left rounded-lg border-2 border-ink px-2.5 py-2 hover:-translate-y-px transition-transform ${FORMAT_FILL[c.format]} ${onMove && at >= 0 ? 'pr-14' : ''}`}
            >
                <div className="flex items-start gap-1.5">
                    <Icon className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-label={FORMAT[c.format]} />
                    <span className="text-[13px] font-bold leading-snug flex-1 line-clamp-2">{c.title}</span>
                </div>
                <div className="mt-1 flex items-center gap-x-2 text-[11px] font-medium text-ink-2 whitespace-nowrap overflow-hidden">
                    {p.total > 0 && (
                        <span className="inline-flex items-center gap-1 tabular-nums">
                            <span className="w-8 h-1 rounded-full bg-surface border border-ink/50 overflow-hidden">
                                <span className="block h-full bg-ink" style={{ width: `${(p.done / p.total) * 100}%` }} />
                            </span>
                            {p.done}/{p.total}
                        </span>
                    )}
                    {c.due && c.status !== 'da_dang' && <span>hạn {shortDate(c.due)}</span>}
                    {next && (
                        <span className="inline-flex items-center gap-0.5">
                            <CalendarClock className="w-3 h-3" /> {shortDate(next.posted_at)}
                        </span>
                    )}
                    {published > 0 && <span>{published} nơi</span>}
                    {c.pillar && <span className="truncate text-muted">{c.pillar}</span>}
                </div>
            </button>
            {onMove && at >= 0 && (
                <div className="absolute top-1 right-1 flex gap-0.5">
                    {at > 0 && (
                        <button
                            onClick={() => onMove(ORDER[at - 1])}
                            title={`Chuyển về ${CONTENT_STATUS[ORDER[at - 1]]}`}
                            aria-label={`Chuyển về ${CONTENT_STATUS[ORDER[at - 1]]}`}
                            className="w-6 h-6 grid place-items-center rounded-md border-2 border-ink bg-surface hover:bg-lime"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                    )}
                    {at < ORDER.length - 1 && (
                        <button
                            onClick={() => onMove(ORDER[at + 1])}
                            title={`Chuyển sang ${CONTENT_STATUS[ORDER[at + 1]]}`}
                            aria-label={`Chuyển sang ${CONTENT_STATUS[ORDER[at + 1]]}`}
                            className="w-6 h-6 grid place-items-center rounded-md border-2 border-ink bg-surface hover:bg-lime"
                        >
                            <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}

const ORDER: ContentStatus[] = ['y_tuong', 'dang_lam', 'cho_duyet', 'san_sang', 'da_dang'];

/** Everything as rows: many items fit on one screen. */
function ListView({ items, posts, onOpen }: { items: Content[]; posts: Post[]; onOpen: (id: string) => void }) {
    const rows = [...items].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || (a.due ?? '9').localeCompare(b.due ?? '9'));
    if (rows.length === 0) return <p className="text-sm text-muted">Chưa có nội dung nào.</p>;
    return (
        <div className="rounded-2xl border-2 border-ink bg-surface overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
                <thead className="text-left text-xs text-muted">
                    <tr className="border-b-2 border-ink">
                        <th className="px-3 py-2 font-bold">Nội dung</th>
                        <th className="px-2 py-2 font-bold">Trạng thái</th>
                        <th className="px-2 py-2 font-bold">Chủ đề</th>
                        <th className="px-2 py-2 font-bold">Bước</th>
                        <th className="px-2 py-2 font-bold">Hạn / lịch</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map(c => {
                        const Icon = FORMAT_ICON[c.format];
                        const { p, next, published } = meta(c, posts);
                        return (
                            <tr key={c.id} onClick={() => onOpen(c.id)} className="border-t border-line-soft cursor-pointer hover:bg-surface-2">
                                <td className="px-3 py-1.5">
                                    <span className="flex items-center gap-2">
                                        <span className={`w-6 h-6 shrink-0 rounded-md border-2 border-ink flex items-center justify-center ${FORMAT_FILL[c.format]}`}>
                                            <Icon className="w-3.5 h-3.5" aria-label={FORMAT[c.format]} />
                                        </span>
                                        <button className="font-bold text-left truncate max-w-[42ch]" onClick={() => onOpen(c.id)}>
                                            {c.title}
                                        </button>
                                    </span>
                                </td>
                                <td className="px-2 py-1.5 whitespace-nowrap">{CONTENT_STATUS[c.status]}</td>
                                <td className="px-2 py-1.5 text-ink-2 truncate max-w-[16ch]">{c.pillar}</td>
                                <td className="px-2 py-1.5 tabular-nums whitespace-nowrap">{p.total > 0 ? `${p.done}/${p.total}` : ''}</td>
                                <td className="px-2 py-1.5 whitespace-nowrap text-ink-2">
                                    {next ? `đăng ${shortDate(next.posted_at)}` : c.due && c.status !== 'da_dang' ? `hạn ${shortDate(c.due)}` : published > 0 ? `${published} nơi` : ''}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
