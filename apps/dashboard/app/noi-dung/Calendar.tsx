'use client';

import { useState } from 'react';
import { AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Warning } from '../lib/content';
import { PLATFORM } from '../lib/labels';
import { todayISO } from '../lib/today';
import { addDays, mondayOf, parseISODate, shortDate } from '../lib/week';
import type { Channel, Content, Post } from '../lib/types';
import { Button, Card, Empty } from '../components/ui';
import { FORMAT_FILL, FORMAT_ICON } from './Board';

const DOW = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const monthStart = (iso: string) => `${iso.slice(0, 7)}-01`;
const shiftMonth = (first: string, n: number) => {
    const d = parseISODate(first);
    d.setMonth(d.getMonth() + n);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
};

export function Calendar({ posts, content, channels, warnings, onOpen }: { posts: Post[]; content: Content[]; channels: Channel[]; warnings: Warning[]; onOpen: (id: string) => void }) {
    const today = todayISO();
    const [first, setFirst] = useState(() => monthStart(today));
    const month = first.slice(0, 7);
    const start = mondayOf(parseISODate(first));
    const days: string[] = [];
    for (let d = start; days.length < 42; d = addDays(d, 1)) {
        if (days.length % 7 === 0 && days.length > 0 && d.slice(0, 7) > month) break;
        days.push(d);
    }
    const byId = new Map(content.map(c => [c.id, c]));
    const chName = new Map(channels.map(c => [c.id, c.name]));
    const flagged = new Set(warnings.flatMap(w => w.postIds));
    const onDay = (d: string) => posts.filter(p => p.posted_at === d);
    const due = (d: string) => content.filter(c => c.due === d && c.status !== 'da_dang' && c.status !== 'luu_tru');

    const Item = ({ p }: { p: Post }) => {
        const c = p.content_id ? byId.get(p.content_id) : undefined;
        const Icon = c ? FORMAT_ICON[c.format] : null;
        const scheduled = p.status === 'len_lich';
        return (
            <button
                onClick={() => c && onOpen(c.id)}
                disabled={!c}
                className={`w-full text-left rounded-lg border-2 border-ink px-1.5 py-1 text-xs leading-tight ${c ? FORMAT_FILL[c.format] : 'bg-surface'} ${scheduled ? 'border-dashed' : ''}`}
                title={scheduled ? 'Lên lịch' : 'Đã đăng'}
            >
                <span className="flex items-start gap-1">
                    {Icon && <Icon className="w-3 h-3 mt-px shrink-0" />}
                    <span className="font-bold flex-1 line-clamp-2">{c?.title ?? p.title}</span>
                    {flagged.has(p.id) && <AlertTriangle className="w-3 h-3 shrink-0 text-danger" aria-label="Có cảnh báo" />}
                </span>
                <span className="block text-[11px] mt-0.5 truncate">
                    {p.channel_id ? chName.get(p.channel_id) : PLATFORM[p.platform]}
                    {scheduled ? ' · lịch' : ' · ✓'}
                </span>
            </button>
        );
    };

    const listDays = days.filter(d => d.slice(0, 7) === month && (onDay(d).length || due(d).length));

    return (
        <div className="space-y-4">
            {warnings.length > 0 && (
                <Card fill="peach" title={`Cần để ý (${warnings.length})`} desc="Theo luật đăng đã chốt: mỗi nhóm 1 bài/tuần, không đăng một bài nhiều nhóm cùng ngày, ghi số sau 24–48 giờ.">
                    <ul className="space-y-1.5 text-sm">
                        {warnings.map((w, i) => (
                            <li key={i} className="flex gap-2">
                                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" /> {w.text}
                            </li>
                        ))}
                    </ul>
                </Card>
            )}

            <div className="flex items-center gap-2">
                <Button size="sm" onClick={() => setFirst(f => shiftMonth(f, -1))} title="Tháng trước">
                    <ChevronLeft className="w-4 h-4" />
                </Button>
                <h3 className="text-lg font-extrabold min-w-36 text-center">
                    Tháng {Number(month.slice(5))}/{month.slice(0, 4)}
                </h3>
                <Button size="sm" onClick={() => setFirst(f => shiftMonth(f, 1))} title="Tháng sau">
                    <ChevronRight className="w-4 h-4" />
                </Button>
                {month !== today.slice(0, 7) && (
                    <Button size="sm" onClick={() => setFirst(monthStart(today))}>
                        Hôm nay
                    </Button>
                )}
                <span className="ml-auto hidden sm:flex items-center gap-3 text-xs">
                    <span className="inline-block w-4 h-3 rounded border-2 border-dashed border-ink" /> lên lịch
                    <span className="inline-block w-4 h-3 rounded border-2 border-ink bg-surface-2" /> đã đăng
                </span>
            </div>

            {/* Month grid (tablet and up) */}
            <div className="hidden md:grid grid-cols-7 rounded-2xl border-2 border-ink overflow-hidden bg-surface">
                {DOW.map(d => (
                    <div key={d} className="px-2 py-1.5 text-xs font-extrabold border-b-2 border-ink bg-lime">
                        {d}
                    </div>
                ))}
                {days.map((d, i) => {
                    const other = d.slice(0, 7) !== month;
                    return (
                        <div key={d} className={`min-h-28 p-1.5 space-y-1 border-line-soft ${i % 7 ? 'border-l' : ''} ${i >= 7 ? 'border-t' : ''} ${other ? 'bg-bg/60' : ''} ${d === today ? 'bg-sky/40' : ''}`}>
                            <div className={`text-xs font-bold tabular-nums ${other ? 'text-subtle' : ''}`}>{Number(d.slice(8))}</div>
                            {onDay(d).map(p => (
                                <Item key={p.id} p={p} />
                            ))}
                            {due(d).map(c => (
                                <button key={c.id} onClick={() => onOpen(c.id)} className="w-full text-left text-[11px] font-bold underline decoration-dotted">
                                    Hạn: {c.title}
                                </button>
                            ))}
                        </div>
                    );
                })}
            </div>

            {/* Agenda (phones) */}
            <div className="md:hidden space-y-3">
                {listDays.length === 0 && <Empty>Tháng này chưa có gì trên lịch.</Empty>}
                {listDays.map(d => (
                    <div key={d}>
                        <div className={`text-sm font-extrabold mb-1 ${d === today ? 'underline decoration-lime decoration-4 underline-offset-4' : ''}`}>
                            {DOW[(parseISODate(d).getDay() + 6) % 7]} {shortDate(d)}
                        </div>
                        <div className="space-y-1.5">
                            {onDay(d).map(p => (
                                <Item key={p.id} p={p} />
                            ))}
                            {due(d).map(c => (
                                <button key={c.id} onClick={() => onOpen(c.id)} className="w-full text-left text-xs font-bold underline decoration-dotted">
                                    Hạn làm xong: {c.title}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            <p className="text-xs text-muted">Lên lịch một bài: mở bài trong tab Kế hoạch, phần &quot;Đăng ở đâu, khi nào&quot;.</p>
        </div>
    );
}
