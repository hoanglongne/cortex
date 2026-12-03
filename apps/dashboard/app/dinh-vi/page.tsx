'use client';

import { Check, X } from 'lucide-react';
import { CONFIDENCE, POSITIONING as P, type Confidence } from '../lib/plan';
import { shortDate } from '../lib/week';
import { Badge, Card, PageHeader, boxCls, type Tone } from '../components/ui';

const CONF_TONE: Record<Confidence, Tone> = { thap: 'bad', trung_binh: 'warn', cao: 'ok' };

export default function PositioningPage() {
    return (
        <div className="space-y-6">
            <PageHeader
                title="Định vị"
                desc={
                    <>
                        Tra nhanh khi viết bài hay nói chuyện với ai đó. Chỉ để xem: muốn sửa thì báo mình, mình sửa cả <code>product-marketing.md</code>. Cập nhật {shortDate(P.updated)}.
                    </>
                }
            />

            <section className={`${boxCls} bg-lime p-5 sm:p-6`}>
                <div className="text-xs font-bold uppercase tracking-wider">Một câu</div>
                <p className="mt-1 text-2xl sm:text-3xl font-extrabold leading-tight">{P.oneLiner}</p>
                <p className="mt-3 text-[15px]">{P.what}</p>
                <p className="mt-3 text-[15px]">
                    <b>Vấn đề giải quyết:</b> {P.problem}
                </p>
            </section>

            <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-2 gap-5">
                <Card title="Bán cho ai" desc={P.personaNote}>
                    <ul className="space-y-3">
                        {P.icp.map(x => (
                            <li key={x.who} className="text-sm">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-extrabold text-[15px]">{x.who}</span>
                                    <Badge tone={x.role === 'Ưu tiên ngay bây giờ' ? 'ok' : 'neutral'}>{x.role}</Badge>
                                </div>
                                <p className="mt-0.5 text-muted">{x.detail}</p>
                            </li>
                        ))}
                    </ul>
                    <div className="mt-4 text-sm">
                        <b>Không nhắm tới:</b> {P.antiPersona.join('; ')}.
                    </div>
                </Card>

                <Card title="Khác biệt có thật" desc="Chỉ những gì có trong app. Chưa có số đo kết quả nào, nên chỉ mô tả, không nói 'tốt hơn'.">
                    <ul className="divide-y divide-line-soft">
                        {P.differentiators.map(d => (
                            <li key={d.what} className="py-2 text-sm">
                                <div className="font-bold">{d.what}</div>
                                <div className="text-muted">{d.say}</div>
                            </li>
                        ))}
                    </ul>
                </Card>
            </div>

            <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-2 gap-5">
                <Card title="Cách nói" fill="sky">
                    <div className="grid sm:grid-cols-2 gap-4 text-sm">
                        <div>
                            <div className="font-extrabold mb-1 flex items-center gap-1.5">
                                <Check className="w-4 h-4" /> Nên dùng
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {P.wordsUse.map(w => (
                                    <span key={w} className="px-2 py-0.5 rounded-lg border-2 border-ink bg-surface font-bold">
                                        {w}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <div>
                            <div className="font-extrabold mb-1 flex items-center gap-1.5">
                                <X className="w-4 h-4" /> Tránh
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {P.wordsAvoid.map(w => (
                                    <span key={w} className="px-2 py-0.5 rounded-lg border-2 border-ink bg-surface line-through">
                                        {w}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                    <p className="mt-4 text-sm">
                        <b>Bài mạng xã hội:</b> {P.socialRule.replace(/^Bài mạng xã hội: /, '')}
                    </p>
                </Card>

                <Card title="Giọng">
                    <div className="overflow-x-auto -mx-4 sm:mx-0">
                        <table className="w-full text-sm min-w-[420px]">
                            <thead className="text-[13px] text-muted text-left">
                                <tr>
                                    <th className="py-1.5 px-4 sm:px-2 font-normal">Tính cách</th>
                                    <th className="py-1.5 px-2 font-normal">Là</th>
                                    <th className="py-1.5 px-2 font-normal">Không phải</th>
                                </tr>
                            </thead>
                            <tbody>
                                {P.voice.map(v => (
                                    <tr key={v.trait} className="border-t border-line-soft">
                                        <td className="py-2 px-4 sm:px-2 font-bold">{v.trait}</td>
                                        <td className="py-2 px-2">{v.means}</td>
                                        <td className="py-2 px-2 text-muted">{v.not}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>

            <div>
                <h2 className="text-xl font-extrabold mb-1">Đối thủ: được nói gì, không được nói gì</h2>
                <p className="text-sm text-muted mb-3">Dữ liệu từ competitors-2026-11.md, kiểm ngày 20/11/2026. Kiểm lại giá mỗi quý và trước khi đăng gì công khai.</p>
                <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-2 gap-5">
                    {P.competitors.map(c => (
                        <Card key={c.name} title={c.name} desc={`Kiểm ngày ${c.asOf}`}>
                            <p className="text-sm">
                                <b>Nói công bằng:</b> {c.fair}
                            </p>
                            <p className="text-sm mt-2">
                                <b>Giá thấy được:</b> {c.price}
                            </p>
                            <div className={`${boxCls} bg-rose/40 p-3 mt-3 text-sm`}>
                                <div className="font-extrabold">Không được nói</div>
                                <ul className="mt-1 space-y-0.5 list-disc pl-5">
                                    {c.mustNot.map(m => (
                                        <li key={m}>{m}</li>
                                    ))}
                                </ul>
                            </div>
                        </Card>
                    ))}
                </div>
                <Card className="mt-5" title="Luật khi viết về đối thủ">
                    <ul className="text-sm space-y-1 list-disc pl-5">
                        {P.writingRules.map(r => (
                            <li key={r}>{r}</li>
                        ))}
                    </ul>
                </Card>
            </div>

            <Card title="Giả định chưa kiểm chứng" desc="Phỏng vấn để kiểm. Khi có ≥5 người nói cùng một điều trong một phân khúc thì mới nâng mức tin cậy.">
                <ul className="divide-y divide-line-soft">
                    {P.assumptions.map(a => (
                        <li key={a.text} className="py-2.5 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-sm">
                            <span className="flex-1 font-bold">{a.text}</span>
                            <span className="text-muted sm:w-64">{a.how}</span>
                            <span className="sm:w-28 sm:text-right">
                                <Badge tone={CONF_TONE[a.confidence]}>Tin cậy: {CONFIDENCE[a.confidence]}</Badge>
                            </span>
                        </li>
                    ))}
                </ul>
            </Card>

            <Card title="Đã học được" desc="Learnings trong product-marketing.md, mới nhất trước. Điều chỉ một người nói thì ghi trạng thái 'theo dõi'.">
                <ul className="divide-y divide-line-soft">
                    {P.learnings.map(l => (
                        <li key={l.text} className="py-2.5 text-sm">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold tabular-nums">{shortDate(l.date)}</span>
                                <Badge tone="ok">{l.status}</Badge>
                            </div>
                            <div className="mt-1 font-bold">{l.text}</div>
                            <div className="text-muted">Bằng chứng: {l.evidence}</div>
                        </li>
                    ))}
                </ul>
            </Card>
        </div>
    );
}
