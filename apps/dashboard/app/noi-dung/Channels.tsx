'use client';

import { useState } from 'react';
import { ExternalLink, Pencil, Plus } from 'lucide-react';
import { deleteRow, insertRow, updateRow } from '../lib/data';
import { statsBy } from '../lib/content';
import { CHANNEL_KIND, CHANNEL_STATUS, PLATFORM } from '../lib/labels';
import { todayISO } from '../lib/today';
import { addDays, shortDate } from '../lib/week';
import type { Channel, ChannelKind, ChannelStatus, Platform, Post } from '../lib/types';
import { Badge, Button, Card, Drawer, Empty, ErrorLine, Field, inputCls, type Tone } from '../components/ui';

const STATUS_TONE: Record<ChannelStatus, Tone> = { thu: 'info', dang_dung: 'ok', dung: 'neutral' };

export function Channels({ product, channels, posts, onChanged }: { product: string; channels: Channel[]; posts: Post[]; onChanged: () => void }) {
    const [editing, setEditing] = useState<Channel | 'new' | null>(null);
    const stats = new Map(statsBy(posts, p => p.channel_id).map(s => [s.key, s]));
    const today = todayISO();

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm text-muted flex-1 min-w-60">
                    Mỗi nhóm Facebook, tài khoản TikTok, kênh YouTube là một dòng. Ghi luật nhóm một lần để khỏi phải đọc lại, và xem nơi nào thật sự kéo được người.
                </p>
                <Button variant="primary" onClick={() => setEditing('new')}>
                    <Plus className="w-4 h-4" /> Thêm kênh
                </Button>
            </div>

            {channels.length === 0 && (
                <Card>
                    <Empty>Chưa có kênh nào. Thêm 3–5 nhóm Facebook học tiếng Anh giao tiếp bạn định đăng.</Empty>
                </Card>
            )}

            <div className="grid md:grid-cols-2 gap-4">
                {channels.map(c => {
                    const s = stats.get(c.id);
                    const last = posts.filter(p => p.channel_id === c.id && p.status === 'da_dang').map(p => p.posted_at).sort().at(-1);
                    const nextOk = c.kind === 'nhom' && last ? addDays(last, 7) : null;
                    const planned = posts.filter(p => p.channel_id === c.id && p.status === 'len_lich').length;
                    return (
                        <Card
                            key={c.id}
                            title={
                                <span className="flex flex-wrap items-center gap-2">
                                    {c.name} <Badge tone={STATUS_TONE[c.status]}>{CHANNEL_STATUS[c.status]}</Badge>
                                </span>
                            }
                            desc={`${PLATFORM[c.platform]} · ${CHANNEL_KIND[c.kind]}`}
                            action={
                                <span className="flex items-center gap-2">
                                    {c.url && (
                                        <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-ink" aria-label="Mở kênh">
                                            <ExternalLink className="w-4 h-4" />
                                        </a>
                                    )}
                                    <button onClick={() => setEditing(c)} className="text-muted hover:text-ink" aria-label="Sửa">
                                        <Pencil className="w-4 h-4" />
                                    </button>
                                </span>
                            }
                        >
                            <div className="grid grid-cols-4 gap-2 text-center rounded-xl border-2 border-ink bg-bg py-2">
                                {[
                                    ['Bài', s?.posts ?? 0],
                                    ['Comment', s?.comments ?? 0],
                                    ['Bấm link', s?.clicks ?? 0],
                                    ['Dùng thử', s?.signups ?? 0],
                                ].map(([k, v]) => (
                                    <div key={k}>
                                        <div className="text-lg font-extrabold tabular-nums">{v}</div>
                                        <div className="text-[11px] text-muted">{k}</div>
                                    </div>
                                ))}
                            </div>
                            <ul className="mt-3 text-sm space-y-1">
                                <li>
                                    <b>Link trong bài:</b> {c.allows_link === null ? 'chưa kiểm' : c.allows_link ? 'được' : 'cấm'}
                                </li>
                                {last && (
                                    <li>
                                        <b>Đăng gần nhất:</b> {shortDate(last)}
                                        {nextOk && <> · bài tiếp từ {nextOk <= today ? 'hôm nay' : shortDate(nextOk)}</>}
                                    </li>
                                )}
                                {planned > 0 && (
                                    <li>
                                        <b>Đã lên lịch:</b> {planned} bài
                                    </li>
                                )}
                                {c.rules && (
                                    <li className="whitespace-pre-line">
                                        <b>Luật nhóm:</b> {c.rules}
                                    </li>
                                )}
                                {c.notes && <li className="text-muted whitespace-pre-line">{c.notes}</li>}
                            </ul>
                        </Card>
                    );
                })}
            </div>

            {editing && (
                <Drawer title={editing === 'new' ? 'Thêm kênh' : editing.name} onClose={() => setEditing(null)}>
                    <ChannelForm
                        product={product}
                        channel={editing === 'new' ? null : editing}
                        onDone={() => {
                            setEditing(null);
                            onChanged();
                        }}
                    />
                </Drawer>
            )}
        </div>
    );
}

function ChannelForm({ product, channel, onDone }: { product: string; channel: Channel | null; onDone: () => void }) {
    const [f, setF] = useState({
        name: channel?.name ?? '',
        platform: channel?.platform ?? ('facebook' as Platform),
        kind: channel?.kind ?? ('nhom' as ChannelKind),
        url: channel?.url ?? '',
        allows_link: channel?.allows_link === null || channel === null ? '' : String(channel.allows_link),
        status: channel?.status ?? ('thu' as ChannelStatus),
        rules: channel?.rules ?? '',
        notes: channel?.notes ?? '',
    });
    const [error, setError] = useState('');
    const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF(x => ({ ...x, [k]: e.target.value }));

    const save = async () => {
        setError('');
        try {
            if (!f.name.trim()) throw new Error('Cần tên kênh');
            if (f.url.trim() && !/^https?:\/\//i.test(f.url.trim())) throw new Error('Link phải bắt đầu bằng http:// hoặc https://');
            const row = {
                name: f.name.trim(),
                platform: f.platform,
                kind: f.kind,
                url: f.url.trim() || null,
                allows_link: f.allows_link === '' ? null : f.allows_link === 'true',
                status: f.status,
                rules: f.rules.trim() || null,
                notes: f.notes.trim() || null,
            };
            if (channel) await updateRow('dash_channels', channel.id, row);
            else await insertRow('dash_channels', { ...row, product });
            onDone();
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
    };

    return (
        <form
            className="space-y-3"
            onSubmit={e => {
                e.preventDefault();
                void save();
            }}
        >
            <Field label="Tên">
                <input value={f.name} onChange={set('name')} className={inputCls} maxLength={120} placeholder="Ví dụ: Học tiếng Anh giao tiếp cho người đi làm" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
                <Field label="Nền tảng">
                    <select value={f.platform} onChange={set('platform')} className={inputCls}>
                        {(Object.keys(PLATFORM) as Platform[]).map(k => (
                            <option key={k} value={k}>
                                {PLATFORM[k]}
                            </option>
                        ))}
                    </select>
                </Field>
                <Field label="Loại">
                    <select value={f.kind} onChange={set('kind')} className={inputCls}>
                        {(Object.keys(CHANNEL_KIND) as ChannelKind[]).map(k => (
                            <option key={k} value={k}>
                                {CHANNEL_KIND[k]}
                            </option>
                        ))}
                    </select>
                </Field>
                <Field label="Cho phép link trong bài?">
                    <select value={f.allows_link} onChange={set('allows_link')} className={inputCls}>
                        <option value="">Chưa kiểm</option>
                        <option value="true">Được</option>
                        <option value="false">Cấm</option>
                    </select>
                </Field>
                <Field label="Trạng thái">
                    <select value={f.status} onChange={set('status')} className={inputCls}>
                        {(Object.keys(CHANNEL_STATUS) as ChannelStatus[]).map(k => (
                            <option key={k} value={k}>
                                {CHANNEL_STATUS[k]}
                            </option>
                        ))}
                    </select>
                </Field>
            </div>
            <Field label="Link">
                <input value={f.url} onChange={set('url')} className={inputCls} placeholder="https://" />
            </Field>
            <Field label="Luật nhóm (tóm tắt)" hint="Ví dụ: cấm quảng cáo, chỉ đăng thứ 7, phải xin admin trước khi nhắc app.">
                <textarea value={f.rules} onChange={set('rules')} rows={3} className={`${inputCls} h-auto py-2`} />
            </Field>
            <Field label="Ghi chú">
                <textarea value={f.notes} onChange={set('notes')} rows={2} className={`${inputCls} h-auto py-2`} />
            </Field>
            <div className="flex gap-2">
                <Button type="submit" variant="primary">
                    Lưu
                </Button>
                {channel && (
                    <Button
                        variant="danger"
                        onClick={async () => {
                            if (!confirm(`Xoá "${channel.name}"? Các bài đã đăng vẫn giữ, chỉ mất tên kênh.`)) return;
                            try {
                                await deleteRow('dash_channels', channel.id);
                                onDone();
                            } catch (e) {
                                setError(e instanceof Error ? e.message : String(e));
                            }
                        }}
                    >
                        Xoá
                    </Button>
                )}
            </div>
            <ErrorLine text={error} />
        </form>
    );
}
