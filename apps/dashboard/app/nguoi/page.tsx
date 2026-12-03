'use client';

import { useEffect, useState } from 'react';
import { Copy, Plus, X } from 'lucide-react';
import { useProduct } from '../lib/product-context';
import { deleteRow, insertRow, updateRow, useRows } from '../lib/data';
import { MESSAGE_TEMPLATES, fillName, nextMessage } from '../lib/rules';
import { SIGNAL, SOURCE, STAGE } from '../lib/labels';
import { todayISO } from '../lib/today';
import { shortDate } from '../lib/week';
import type { Person, Signal, Source, Stage } from '../lib/types';
import { Badge, Button, Card, Empty, ErrorLine, Field, Loading, inputCls } from '../components/ui';

type Filter = 'tat_ca' | 'can_nhan' | 'b2c' | 'gv' | Stage;

const FILTERS: { id: Filter; label: string }[] = [
    { id: 'tat_ca', label: 'Tất cả' },
    { id: 'can_nhan', label: 'Cần nhắn' },
    { id: 'b2c', label: 'Người học' },
    { id: 'gv', label: 'Giáo viên' },
    { id: 'dang_dung', label: STAGE.dang_dung },
    { id: 'da_bo', label: STAGE.da_bo },
];

const STAGE_TONE: Record<Stage, 'neutral' | 'ok' | 'warn' | 'bad'> = {
    danh_sach: 'neutral',
    da_moi: 'neutral',
    da_pv: 'warn',
    dang_dung: 'ok',
    da_bo: 'bad',
    tu_choi: 'bad',
};

export default function PeoplePage() {
    const { product } = useProduct();
    const people = useRows<Person>('dash_people', product.id, { column: 'created_at' });
    const [filter, setFilter] = useState<Filter>('tat_ca');
    const [openId, setOpenId] = useState<string | null>(null);
    const [adding, setAdding] = useState(false);
    const [error, setError] = useState('');
    const today = todayISO();

    useEffect(() => {
        const f = new URLSearchParams(window.location.search).get('loc');
        if (f && FILTERS.some(x => x.id === f)) setFilter(f as Filter);
    }, []);

    if (!people.rows) return people.error ? <ErrorLine text={people.error} /> : <Loading />;

    const rows = people.rows.filter(p => {
        if (filter === 'tat_ca') return true;
        if (filter === 'can_nhan') return !!nextMessage(p, today);
        if (filter === 'b2c' || filter === 'gv') return p.segment === filter;
        return p.stage === filter;
    });

    const run = async (fn: () => Promise<void>) => {
        setError('');
        try {
            await fn();
            people.reload();
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold flex-1">Người ({people.rows.length})</h1>
                <Button variant="primary" onClick={() => setAdding(a => !a)}>
                    {adding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />} {adding ? 'Đóng' : 'Thêm người'}
                </Button>
            </div>
            <p className="text-xs text-subtle">Tên và liên hệ là dữ liệu thật của người khác: chỉ admin xem được. Đừng chụp màn hình gửi đi.</p>
            <ErrorLine text={error} />

            {adding && (
                <Card>
                    <AddPerson
                        nextCode={(seg: 'b2c' | 'gv') => {
                            const prefix = seg === 'gv' ? 'GV' : 'P';
                            const n = people.rows!.filter(p => p.code?.startsWith(prefix)).length + 1;
                            return `${prefix}${String(n).padStart(2, '0')}`;
                        }}
                        onAdd={row =>
                            run(async () => {
                                await insertRow('dash_people', { ...row, product: product.id });
                                setAdding(false);
                            })
                        }
                    />
                </Card>
            )}

            <div className="flex gap-1.5 overflow-x-auto">
                {FILTERS.map(f => (
                    <button
                        key={f.id}
                        onClick={() => setFilter(f.id)}
                        className={`px-3 h-8 rounded-full text-sm whitespace-nowrap border transition-colors ${
                            filter === f.id ? 'bg-ink text-bg border-ink' : 'border-line text-muted hover:text-ink hover:bg-surface-2'
                        }`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            <div className="space-y-2">
                {rows.length === 0 && <Empty>Không có ai trong nhóm này.</Empty>}
                {rows.map(p => {
                    const m = nextMessage(p, today);
                    const open = openId === p.id;
                    return (
                        <div key={p.id} className="rounded-2xl border border-line bg-surface">
                            <button onClick={() => setOpenId(open ? null : p.id)} className="w-full text-left p-3 sm:p-4 flex items-center gap-3 flex-wrap">
                                <span className="font-mono text-xs text-subtle w-10">{p.code ?? ''}</span>
                                <span className="font-medium flex-1 min-w-[8rem]">{p.name}</span>
                                {m && <Badge tone="warn">Nhắn tin {m.slot}</Badge>}
                                {p.segment === 'b2c' && p.stage === 'dang_dung' && <span className="text-xs text-muted">{p.sessions} phiên</span>}
                                <Badge tone={STAGE_TONE[p.stage]}>{STAGE[p.stage]}</Badge>
                            </button>
                            {open && (
                                <div className="border-t border-line p-3 sm:p-4 space-y-4">
                                    {m && (
                                        <MessageBox
                                            person={p}
                                            kind={m.kind}
                                            idle={m.idle}
                                            onSent={() => run(() => updateRow('dash_people', p.id, { [m.slot === 1 ? 'msg1_at' : 'msg2_at']: today }))}
                                        />
                                    )}
                                    <EditPerson
                                        person={p}
                                        onSave={patch => run(() => updateRow('dash_people', p.id, patch))}
                                        onDelete={() =>
                                            run(async () => {
                                                if (!confirm(`Xoá ${p.name}? Không khôi phục được.`)) return;
                                                await deleteRow('dash_people', p.id);
                                                setOpenId(null);
                                            })
                                        }
                                    />
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function MessageBox({ person, kind, idle, onSent }: { person: Person; kind: keyof typeof MESSAGE_TEMPLATES; idle: number; onSent: () => void }) {
    const t = MESSAGE_TEMPLATES[kind];
    const text = fillName(t.text, person.name);
    const [copied, setCopied] = useState(false);
    return (
        <div className="rounded-xl bg-warning/10 border border-warning/30 p-3 text-sm">
            <div className="flex items-center gap-2 mb-2">
                <b className="text-warning">{t.label}</b>
                <span className="text-xs text-muted">nghỉ {idle} ngày · bản nháp, sửa theo người</span>
            </div>
            <p className="text-ink-2">{text}</p>
            <div className="mt-3 flex gap-2 flex-wrap">
                <Button
                    onClick={() => {
                        void navigator.clipboard?.writeText(text).then(() => setCopied(true));
                    }}
                >
                    <Copy className="w-4 h-4" /> {copied ? 'Đã chép' : 'Chép tin'}
                </Button>
                <Button variant="primary" onClick={onSent}>
                    Đánh dấu đã nhắn hôm nay
                </Button>
            </div>
            <p className="mt-2 text-[11px] text-subtle">Dashboard không gửi gì. Bạn tự nhắn từ tên mình, trong giờ 8:00–21:00.</p>
        </div>
    );
}

function AddPerson({ onAdd, nextCode }: { onAdd: (row: Record<string, unknown>) => void; nextCode: (seg: 'b2c' | 'gv') => string }) {
    const [name, setName] = useState('');
    const [contact, setContact] = useState('');
    const [segment, setSegment] = useState<'b2c' | 'gv'>('b2c');
    const [source, setSource] = useState<Source>('pv');
    return (
        <form
            className="grid sm:grid-cols-2 gap-3"
            onSubmit={e => {
                e.preventDefault();
                if (!name.trim()) return;
                onAdd({ name: name.trim(), contact: contact.trim() || null, segment, source: segment === 'gv' ? 'gv' : source, code: nextCode(segment) });
            }}
        >
            <Field label="Tên">
                <input value={name} onChange={e => setName(e.target.value)} className={inputCls} required maxLength={120} autoFocus />
            </Field>
            <Field label="Liên hệ (Zalo, Facebook…)">
                <input value={contact} onChange={e => setContact(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Nhóm">
                <select value={segment} onChange={e => setSegment(e.target.value as 'b2c' | 'gv')} className={inputCls}>
                    <option value="b2c">Người học (B2C)</option>
                    <option value="gv">Giáo viên / trung tâm</option>
                </select>
            </Field>
            {segment === 'b2c' && (
                <Field label="Nguồn">
                    <select value={source} onChange={e => setSource(e.target.value as Source)} className={inputCls}>
                        {Object.entries(SOURCE).map(([k, v]) => (
                            <option key={k} value={k}>
                                {v}
                            </option>
                        ))}
                    </select>
                </Field>
            )}
            <div className="sm:col-span-2">
                <Button type="submit" variant="primary">
                    Thêm
                </Button>
            </div>
        </form>
    );
}

type Draft = Omit<Person, 'id' | 'product'>;

function EditPerson({ person, onSave, onDelete }: { person: Person; onSave: (patch: Partial<Draft>) => void; onDelete: () => void }) {
    const [d, setD] = useState<Draft>(person);
    const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD(x => ({ ...x, [k]: v }));
    const text = (k: keyof Draft) => ({
        value: (d[k] as string | null) ?? '',
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, (e.target.value || null) as never),
        className: inputCls,
    });
    const date = (k: keyof Draft) => ({ ...text(k), type: 'date' });
    const isGv = d.segment === 'gv';

    const save = () => {
        const patch: Partial<Draft> = {};
        for (const k of Object.keys(d) as (keyof Draft)[]) if (d[k] !== person[k]) (patch as Record<string, unknown>)[k] = d[k];
        if (Object.keys(patch).length) onSave(patch);
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <Field label="Tên">
                    <input {...text('name')} />
                </Field>
                <Field label="Liên hệ">
                    <input {...text('contact')} />
                </Field>
                <Field label="Trạng thái">
                    <select value={d.stage} onChange={e => set('stage', e.target.value as Stage)} className={inputCls}>
                        {Object.entries(STAGE).map(([k, v]) => (
                            <option key={k} value={k}>
                                {v}
                            </option>
                        ))}
                    </select>
                </Field>
                <Field label="Ngày mời">
                    <input {...date('invited_at')} />
                </Field>
                <Field label={isGv ? 'Ngày nói chuyện' : 'Phỏng vấn vòng 1'}>
                    <input {...date('interview1_at')} />
                </Field>
                {!isGv && (
                    <Field label="Phỏng vấn vòng 2">
                        <input {...date('interview2_at')} />
                    </Field>
                )}
                {isGv ? (
                    <Field label="Sẵn sàng thử với lớp?">
                        <select value={d.willing_trial == null ? '' : String(d.willing_trial)} onChange={e => set('willing_trial', e.target.value === '' ? null : e.target.value === 'true')} className={inputCls}>
                            <option value="">Chưa rõ</option>
                            <option value="true">Có</option>
                            <option value="false">Không</option>
                        </select>
                    </Field>
                ) : (
                    <>
                        <Field label="Tín hiệu (cho ngưỡng dừng)">
                            <select value={d.signal ?? ''} onChange={e => set('signal', (e.target.value || null) as Signal | null)} className={inputCls}>
                                <option value="">Chưa có</option>
                                {Object.entries(SIGNAL).map(([k, v]) => (
                                    <option key={k} value={k}>
                                        {v}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Số phiên đã xong">
                            <input inputMode="numeric" value={String(d.sessions)} onChange={e => set('sessions', Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
                        </Field>
                        <Field label="Lần học cuối">
                            <input {...date('last_study')} />
                        </Field>
                        <Field label="Nhắn lần 1">
                            <input {...date('msg1_at')} />
                        </Field>
                        <Field label="Nhắn lần 2">
                            <input {...date('msg2_at')} />
                        </Field>
                    </>
                )}
                <Field label="Quà đã tặng (đ)">
                    <input inputMode="numeric" value={String(d.gift_vnd)} onChange={e => set('gift_vnd', Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
                </Field>
            </div>

            {!isGv && (
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                    <Check label="Đồng ý cho nhắn hỏi thăm (tối đa 2 tin)" checked={d.consent_msg} onChange={v => set('consent_msg', v)} />
                    <Check label='Đã bảo "đừng nhắn nữa"' checked={d.stop_messages} onChange={v => set('stop_messages', v)} />
                    <Check label="Đã tạo tài khoản" checked={d.has_account} onChange={v => set('has_account', v)} />
                </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3">
                {!isGv && (
                    <>
                        <Field label="Phản ứng về giá (nguyên văn)">
                            <textarea {...text('price_reaction')} rows={2} className={`${inputCls} h-auto py-2`} />
                        </Field>
                        <Field label="Lý do bỏ (nguyên văn)">
                            <textarea {...text('quit_reason')} rows={2} className={`${inputCls} h-auto py-2`} />
                        </Field>
                    </>
                )}
                <div className="sm:col-span-2">
                    <Field label="Ghi chú (ghi nguyên văn lời họ nói)">
                        <textarea {...text('notes')} rows={3} className={`${inputCls} h-auto py-2`} />
                    </Field>
                </div>
            </div>

            <div className="flex gap-2 items-center">
                <Button variant="primary" onClick={save}>
                    Lưu
                </Button>
                <span className="text-xs text-subtle">
                    Mời {shortDate(person.invited_at)} · Nguồn {SOURCE[person.source]}
                </span>
                <div className="ml-auto">
                    <Button variant="danger" onClick={onDelete}>
                        Xoá
                    </Button>
                </div>
            </div>
        </div>
    );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
    return (
        <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="w-4 h-4 accent-[#C6F432]" />
            {label}
        </label>
    );
}
