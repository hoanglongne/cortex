'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Bug, Lightbulb, Loader2, MessageCircle } from 'lucide-react';
import { sendFeedback, type FeedbackKind } from '../lib/feedback';
import { Emblem } from '../components/brand/Emblem';
import { Button, buttonClass } from '../components/ui';
import { fieldClass } from '../components/ui/BlockSection';
import { SectionHero } from '../components/ui/SectionHero';
import { TOPIC_BLOCK } from '../lib/brand';

const KINDS: { id: FeedbackKind; label: string; icon: React.ReactNode; color: string; placeholder: string }[] = [
    { id: 'bug', label: 'Báo lỗi', color: TOPIC_BLOCK.love, icon: <Bug className="h-6 w-6" />, placeholder: 'Bạn đang làm gì thì gặp lỗi? Máy hiện gì? (ví dụ: bấm Xong ở Luyện nói thì nút không đổi)' },
    { id: 'idea', label: 'Góp ý', color: TOPIC_BLOCK.money, icon: <Lightbulb className="h-6 w-6" />, placeholder: 'Bạn muốn Lexica có thêm gì, hoặc sửa chỗ nào cho dễ dùng hơn?' },
    { id: 'other', label: 'Khác', color: TOPIC_BLOCK.life, icon: <MessageCircle className="h-6 w-6" />, placeholder: 'Bạn muốn nói gì với nhóm làm Lexica?' },
];

/** "Góp ý": bug reports and ideas go to the team (Supabase lexica_feedback). */
export default function FeedbackPage() {
    return (
        <Suspense>
            <FeedbackForm />
        </Suspense>
    );
}

function FeedbackForm() {
    const from = useSearchParams().get('from') ?? '';
    const [kind, setKind] = useState<FeedbackKind>('bug');
    const [message, setMessage] = useState('');
    const [contact, setContact] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [sent, setSent] = useState(false);
    const current = KINDS.find((k) => k.id === kind)!;

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        const err = await sendFeedback(kind, message, contact, from);
        setBusy(false);
        if (err) setError(err);
        else setSent(true);
    };

    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="mx-auto max-w-xl space-y-5">
                {sent ? (
                    <SectionHero color={TOPIC_BLOCK.people} title="Đã nhận!" hint="Cảm ơn bạn. Mỗi lời góp ý đều được đọc." back="Tôi" fallback="/me" art={<Emblem pose="dung" className="h-28 w-28" />}>
                        <div className="mt-5 grid grid-cols-2 gap-2.5">
                            <Link href="/me" className={buttonClass('primary')}>Về trang Tôi</Link>
                            <Button tone="secondary" onClick={() => { setSent(false); setMessage(''); }}>Gửi thêm</Button>
                        </div>
                    </SectionHero>
                ) : (
                    <form onSubmit={submit} className="space-y-4">
                        <SectionHero color={current.color} title="Góp ý" hint="Lexica đang thử nghiệm. Bạn nói gì cũng có người đọc." back="Tôi" fallback="/me" art={<Emblem pose="ban" className="h-28 w-28" />} />
                        <div className="grid grid-cols-3 gap-2.5">
                            {KINDS.map((k) => (
                                <button key={k.id} type="button" onClick={() => setKind(k.id)} aria-pressed={kind === k.id} className={`lx-press flex h-20 flex-col items-center justify-center gap-1 rounded-[20px] font-extrabold ${kind === k.id ? 'lx-hard text-[var(--on-block)]' : 'lx-soft bg-surface text-ink'}`} style={kind === k.id ? { background: k.color } : undefined}>
                                    {k.icon} <span>{k.label}</span>
                                </button>
                            ))}
                        </div>
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            maxLength={2000}
                            rows={6}
                            placeholder={current.placeholder}
                            aria-label="Nội dung"
                            className={`${fieldClass} block w-full !bg-surface py-3 text-base`}
                        />
                        <div>
                            <input value={contact} onChange={(e) => setContact(e.target.value)} maxLength={200} placeholder="Email hoặc Zalo" aria-label="Liên hệ" className={`${fieldClass} h-12 w-full !bg-surface text-base`} />
                            <p className="mt-1.5 px-1 text-sm text-muted">Nếu bạn muốn được trả lời. Không bắt buộc.</p>
                        </div>
                        {error && <p className="font-medium text-danger">{error}</p>}
                        <Button type="submit" size="lg" disabled={busy || message.trim().length === 0} className="w-full">
                            {busy && <Loader2 className="h-5 w-5 animate-spin" />} Gửi
                        </Button>
                        <p className="px-1 text-sm text-muted">
                            Kèm theo: loại máy và trình duyệt, trang bạn vừa ở, để dễ tìm lỗi. Xem <Link href="/privacy" className="underline">Chính sách riêng tư</Link>.
                        </p>
                    </form>
                )}
            </div>
        </div>
    );
}
