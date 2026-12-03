'use client';

import { useCallback, useEffect, useState } from 'react';
import { Copy, Plus } from 'lucide-react';
import { useProduct } from '../lib/product-context';
import { deleteRow, insertRow, updateRow, useRows } from '../lib/data';
import { MESSAGE_TEMPLATES, fillName, nextMessage } from '../lib/rules';
import { SIGNAL, SOURCE, STAGE } from '../lib/labels';
import { todayISO } from '../lib/today';
import { shortDate } from '../lib/week';
import type { Person, Signal, Source, Stage } from '../lib/types';
import { Badge, Button, Card, Chip, Drawer, Empty, ErrorLine, Field, Loading, PageHeader, inputCls, type Tone } from '../components/ui';

type StageFilter = 'tat_ca' | 'can_nhan' | Stage;
type Segment = 'all' | 'b2c' | 'gv';

const STAGE_TONE: Record<Stage, Tone> = {
    danh_sach: 'neutral',
    da_moi: 'info',
    da_pv: 'warn',
    dang_dung: 'ok',
    da_bo: 'bad',
    tu_choi: 'bad',
};

const STAGES = Object.keys(STAGE) as Stage[];

export default function PeoplePage() {
    const { product } = useProduct();
    const people = useRows<Person>('dash_people', product.id, { column: 'created_at' });
    const [stage, setStage] = useState<StageFilter>('tat_ca');
    const [segment, setSegment] = useState<Segment>('all');
    const [openId, setOpenId] = useState<string | null>(null);
    const [adding, setAdding] = useState(false);
    const [error, setError] = useState('');
    const today = todayISO();

    useEffect(() => {
        const f = new URLSearchParams(window.location.search).get('loc');
        if (f === 'can_nhan' || (f && f in STAGE)) setStage(f as StageFilter);
    }, []);

    const close = useCallback(() => {
        setOpenId(null);
        setAdding(false);
    }, []);

    if (!people.rows) return people.error ? <ErrorLine text={people.error} /> : <Loading />;

    const inSegment = people.rows.filter(p => segment === 'all' || p.segment === segment);
    const count = (f: StageFilter) =>
        f === 'tat_ca' ? inSegment.length : f === 'can_nhan' ? inSegment.filter(p => nextMessage(p, today)).length : inSegment.filter(p => p.stage === f).length;
    const rows = inSegment.filter(p => (stage === 'tat_ca' ? true : stage === 'can_nhan' ? !!nextMessage(p, today) : p.stage === stage));
    const selected = people.rows.find(p => p.id === openId) ?? null;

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
        <div>
            <PageHeader
                title="Người"
                desc="Người bạn mời phỏng vấn, người dùng thử và giáo viên. Bấm vào một người để cập nhật."
                action={
                    <Button variant="primary" onClick={() => setAdding(true)}>
                        <Plus className="w-4 h-4" /> Thêm người
                    </Button>
                }
            />
            <ErrorLine text={error} />

            <div className="flex flex-wrap items-center gap-2 mb-3">
                {(['all', 'b2c', 'gv'] as Segment[]).map(s => (
                    <Chip key={s} active={segment === s} onClick={() => setSegment(s)}>
                        {s === 'all' ? 'Tất cả' : s === 'b2c' ? 'Người học' : 'Giáo viên'}
                    </Chip>
                ))}
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 mb-4">
                <Chip active={stage === 'tat_ca'} onClick={() => setStage('tat_ca')} count={count('tat_ca')}>
                    Mọi trạng thái
                </Chip>
                <Chip active={stage === 'can_nhan'} onClick={() => setStage('can_nhan')} count={count('can_nhan')}>
                    Cần nhắn
                </Chip>
                {STAGES.map(st => (
                    <Chip key={st} active={stage === st} onClick={() => setStage(st)} count={count(st)}>
                        {STAGE[st]}
                    </Chip>
                ))}
            </div>

            {rows.length === 0 ? (
                <Card>
                    <Empty>{people.rows.length === 0 ? 'Chưa có ai. Bấm "Thêm người" để bắt đầu danh sách 30 người + 10 giáo viên.' : 'Không có ai trong nhóm này.'}</Empty>
                </Card>
            ) : (
                <>
                    {/* Table on wide screens */}
                    <div className="hidden md:block rounded-2xl border-[2.5px] border-ink shadow-[var(--shadow-block)] bg-surface overflow-hidden">
                        <table className="w-full text-[15px]">
                            <thead className="bg-sky text-left text-[13px] text-ink border-b-[2.5px] border-ink">
                                <tr>
                                    <th className="px-4 py-2.5 font-bold w-16">Mã</th>
                                    <th className="px-4 py-2.5 font-bold">Tên</th>
                                    <th className="px-4 py-2.5 font-bold">Trạng thái</th>
                                    <th className="px-4 py-2.5 font-bold text-right">Phiên</th>
                                    <th className="px-4 py-2.5 font-bold">Học lần cuối</th>
                                    <th className="px-4 py-2.5 font-bold">Việc cần làm</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map(p => {
                                    const m = nextMessage(p, today);
                                    return (
                                        <tr key={p.id} onClick={() => setOpenId(p.id)} className="border-t border-line-soft cursor-pointer hover:bg-surface-2">
                                            <td className="px-4 py-3 font-mono text-[13px] text-muted">{p.code}</td>
                                            <td className="px-4 py-3">
                                                <div className="font-semibold">{p.name}</div>
                                                <div className="text-xs text-muted">{p.segment === 'gv' ? 'Giáo viên' : `Người học · ${SOURCE[p.source]}`}</div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge tone={STAGE_TONE[p.stage]}>{STAGE[p.stage]}</Badge>
                                            </td>
                                            <td className="px-4 py-3 text-right tabular-nums">{p.segment === 'b2c' ? p.sessions : '–'}</td>
                                            <td className="px-4 py-3 text-muted">{shortDate(p.last_study)}</td>
                                            <td className="px-4 py-3">{m ? <Badge tone="warn">Nhắn tin {m.slot} · nghỉ {m.idle} ngày</Badge> : <span className="text-subtle">–</span>}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Cards on phones */}
                    <div className="md:hidden space-y-2">
                        {rows.map(p => {
                            const m = nextMessage(p, today);
                            return (
                                <button key={p.id} onClick={() => setOpenId(p.id)} className="w-full text-left rounded-2xl border-2 border-ink bg-surface p-4 shadow-[var(--shadow-block-sm)]">
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold flex-1">{p.name}</span>
                                        <Badge tone={STAGE_TONE[p.stage]}>{STAGE[p.stage]}</Badge>
                                    </div>
                                    <div className="mt-1 text-[13px] text-muted">
                                        {p.code} · {p.segment === 'gv' ? 'Giáo viên' : `${p.sessions} phiên · học cuối ${shortDate(p.last_study)}`}
                                    </div>
                                    {m && (
                                        <div className="mt-2">
                                            <Badge tone="warn">Nhắn tin {m.slot} · nghỉ {m.idle} ngày</Badge>
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </>
            )}

            <p className="mt-4 text-xs text-muted">Tên và liên hệ là dữ liệu thật của người khác: chỉ admin xem được. Đừng chụp màn hình gửi đi.</p>

            {adding && (
                <Drawer title="Thêm người" onClose={close}>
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
                </Drawer>
            )}

            {selected && (
                <Drawer title={selected.name} onClose={close}>
                    {(() => {
                        const m = nextMessage(selected, today);
                        return (
                            <div className="space-y-6">
                                {m && (
                                    <MessageBox
                                        person={selected}
                                        kind={m.kind}
                                        idle={m.idle}
                                        onSent={() => run(() => updateRow('dash_people', selected.id, { [m.slot === 1 ? 'msg1_at' : 'msg2_at']: today }))}
                                    />
                                )}
                                <EditPerson
                                    key={selected.id}
                                    person={selected}
                                    onSave={patch => run(() => updateRow('dash_people', selected.id, patch))}
                                    onDelete={() =>
                                        run(async () => {
                                            if (!confirm(`Xoá ${selected.name}? Không khôi phục được.`)) return;
                                            await deleteRow('dash_people', selected.id);
                                            setOpenId(null);
                                        })
                                    }
                                />
                            </div>
                        );
                    })()}
                </Drawer>
            )}
        </div>
    );
}

function MessageBox({ person, kind, idle, onSent }: { person: Person; kind: keyof typeof MESSAGE_TEMPLATES; idle: number; onSent: () => void }) {
    const t = MESSAGE_TEMPLATES[kind];
    const text = fillName(t.text, person.name);
    const [copied, setCopied] = useState(false);
    return (
        <div className="rounded-2xl bg-pink border-2 border-ink shadow-[var(--shadow-block-sm)] p-4 text-[15px]">
            <div className="flex items-center gap-2 mb-2">
                <b className="font-extrabold">{t.label}</b>
                <span className="text-xs text-muted">Nghỉ {idle} ngày · bản nháp, sửa theo người</span>
            </div>
            <p className="text-ink leading-relaxed">{text}</p>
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
            className="grid gap-4"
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
            <div className="grid grid-cols-2 gap-3">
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

            <div className="grid gap-3">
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
            <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="w-4 h-4" />
            {label}
        </label>
    );
}
