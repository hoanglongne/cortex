'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, Check, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { capture } from '../lib/productAnalytics';
import {
    AI_LIMITS,
    cachedPlus,
    formatDate,
    formatVnd,
    myPlus,
    perMonth,
    plusOffer,
    startCheckout,
    type PlusOffer,
    type PlusPlan,
    type PlusStatus,
} from '../lib/plus';

const ERRORS = {
    signin: 'Bạn cần đăng nhập bằng email để mua Plus, để Plus không mất khi đổi máy.',
    closed: 'Plus chưa mở bán. Bạn quay lại sau nhé.',
    soldout: 'Suất thành viên sáng lập đã hết. Bạn chọn gói khác nhé.',
    busy: 'Bạn vừa tạo nhiều đơn quá. Thử lại sau ít phút nhé.',
    failed: 'Chưa mở được trang thanh toán. Thử lại sau ít phút nhé.',
} as const;

/** Waiting for PayOS to tell the server, after the learner comes back from paying. */
const CONFIRM_TRIES = 20;
const CONFIRM_EVERY_MS = 3000;

function PlusPage() {
    const params = useSearchParams();
    const paid = params.get('paid');
    const cancelled = params.get('cancelled');
    const { user, loading } = useAuth();
    const [offer, setOffer] = useState<PlusOffer | null>(null);
    const [status, setStatus] = useState<PlusStatus | null>(() => (typeof window === 'undefined' ? null : cachedPlus()));
    const [confirm, setConfirm] = useState<'waiting' | 'done' | 'late' | null>(paid ? 'waiting' : null);
    const [busy, setBusy] = useState<PlusPlan['id'] | null>(null);
    const [error, setError] = useState<keyof typeof ERRORS | null>(null);
    const viewed = useRef(false);

    useEffect(() => {
        void plusOffer().then(setOffer);
        if (!viewed.current) {
            viewed.current = true;
            capture('plus_view', { from: paid ? 'paid' : cancelled ? 'cancelled' : (params.get('from') ?? 'direct') });
        }
    }, [paid, cancelled, params]);

    // Signed in: ask the server. Back from paying: ask until Plus shows (the webhook may come a little later).
    useEffect(() => {
        if (loading || !user) return;
        let live = true;
        let tries = 0;
        const before = cachedPlus()?.until ?? null;
        const ask = async () => {
            const s = await myPlus();
            if (!live) return;
            if (s) setStatus(s);
            if (!paid) return;
            if (s?.plus && s.until !== before) {
                setConfirm('done');
                capture('plus_paid', { order: Number(paid) || 0 });
                return;
            }
            if (++tries >= CONFIRM_TRIES) return setConfirm('late');
            setTimeout(() => void ask(), CONFIRM_EVERY_MS);
        };
        void ask();
        return () => {
            live = false;
        };
    }, [user, loading, paid]);

    const buy = async (plan: PlusPlan) => {
        setError(null);
        setBusy(plan.id);
        capture('plus_checkout', { plan: plan.id, amount: plan.amount });
        const r = await startCheckout(plan.id);
        if ('url' in r) {
            window.location.assign(r.url);
            return;
        }
        setBusy(null);
        setError(r.error);
    };

    const open = Boolean(offer?.open);
    // Back from paying on a device that is not signed in: Plus is on the account
    const shown = paid && !loading && !user ? 'signin' : confirm;
    const hasPlus = Boolean(status?.plus && (status.until || status.via_class));

    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="max-w-xl mx-auto space-y-5">
                <Link href="/me" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
                    <ArrowLeft className="h-4 w-4" /> Tôi
                </Link>

                <header className="space-y-2">
                    <h1 className="flex items-center gap-2 text-xl font-semibold text-ink">
                        <Sparkles className="h-5 w-5 text-accent" /> Lexica Plus
                    </h1>
                    <p className="text-sm text-ink-2">
                        Phần học luôn miễn phí: học từ, ôn, luyện nói, sao lưu. Plus cho bạn dùng AI nhiều hơn mỗi ngày.
                    </p>
                </header>

                {shown === 'signin' && (
                    <p className="rounded-2xl bg-surface-2 p-4 text-sm text-ink-2">
                        <Link href={`/dang-nhap?next=${encodeURIComponent(`/plus?paid=${paid}`)}`} className="text-accent underline">Đăng nhập</Link> bằng tài khoản đã mua để xem Plus của bạn.
                    </p>
                )}
                {shown === 'waiting' && (
                    <p data-testid="plus-confirming" className="rounded-2xl bg-surface-2 p-4 text-sm text-ink-2">
                        Đang xác nhận thanh toán của bạn…
                    </p>
                )}
                {shown === 'done' && status?.until && (
                    <p data-testid="plus-thanks" className="rounded-2xl bg-surface-2 p-4 text-sm text-ink">
                        Cảm ơn bạn! Plus đã bật, dùng đến ngày {formatDate(status.until)}.
                    </p>
                )}
                {shown === 'late' && (
                    <p data-testid="plus-late" className="rounded-2xl bg-surface-2 p-4 text-sm text-ink-2">
                        Chưa thấy thanh toán về. Nếu bạn đã chuyển khoản, Plus sẽ bật trong vài phút. Lâu hơn thì gửi góp ý kèm mã đơn LX{paid} để nhóm kiểm tra giúp.
                    </p>
                )}
                {cancelled && !paid && (
                    <p className="rounded-2xl bg-surface-2 p-4 text-sm text-ink-2">Bạn đã huỷ thanh toán. Không có khoản nào bị trừ.</p>
                )}

                {hasPlus && confirm !== 'done' && (
                    <section data-testid="plus-active" className="lx-soft rounded-[18px] bg-surface p-4 text-sm text-ink">
                        {status!.until ? (
                            <>
                                Bạn đang có Plus đến ngày <b>{formatDate(status!.until)}</b>
                                {status!.founder ? ', là thành viên sáng lập' : ''}. Mua thêm thì thời gian được cộng tiếp.
                            </>
                        ) : (
                            <>Bạn có Plus nhờ đang học trong lớp (không gồm giọng tự nhiên mới). Rời lớp thì Plus này hết; mua riêng thì giữ được và có đủ giọng.</>
                        )}
                    </section>
                )}

                <section className="lx-soft overflow-hidden rounded-[18px] bg-surface">
                    <div className="grid grid-cols-[1fr_auto_auto] gap-x-4 border-b border-line px-4 py-2 text-xs text-muted">
                        <span>Mỗi ngày</span>
                        <span className="w-14 text-right">Miễn phí</span>
                        <span className="w-14 text-right font-semibold text-accent">Plus</span>
                    </div>
                    {AI_LIMITS.map((l) => (
                        <div key={l.label} className="grid grid-cols-[1fr_auto_auto] gap-x-4 border-b border-line px-4 py-2.5 text-sm last:border-b-0">
                            <span className="text-ink">{l.label}</span>
                            <span className="w-14 text-right text-muted">{l.free}</span>
                            <span className="w-14 text-right font-semibold text-ink">{l.plus}</span>
                        </div>
                    ))}
                    <p className="px-4 py-3 text-xs text-muted">
                        Học từ, ôn, chấm phát âm trên máy, trò chơi và sao lưu: không giới hạn ở cả hai gói. Bài đọc và giọng đọc đã có sẵn không tính lượt. Gói miễn phí vẫn nghe được giọng làm sẵn và giọng của máy.
                    </p>
                </section>

                <section className="space-y-3">
                    {(offer?.plans ?? []).map((p) => {
                        const month = perMonth(p);
                        return (
                            <div key={p.id} data-testid={`plus-plan-${p.id}`} className={`lx-soft rounded-[18px] bg-surface p-4 ${p.id === 'founder' ? 'border-accent' : ''}`}>
                                <div className="flex items-baseline justify-between gap-3">
                                    <p className="font-semibold text-ink">{p.name}</p>
                                    <p className="text-lg font-extrabold text-ink">{formatVnd(p.amount)}</p>
                                </div>
                                {month && <p className="text-right text-xs text-muted">khoảng {formatVnd(month)} mỗi tháng</p>}
                                {p.id === 'founder' && (
                                    <p className="mt-2 text-sm text-ink-2">
                                        Dành cho 100 người đầu tiên, còn {p.left} suất. Gia hạn năm sau vẫn giữ giá này.
                                    </p>
                                )}
                                {open && user && !user.is_anonymous ? (
                                    <button
                                        data-testid={`plus-buy-${p.id}`}
                                        disabled={busy !== null}
                                        onClick={() => void buy(p)}
                                        className="lx-hard lx-press mt-3 h-11 w-full rounded-xl bg-accent font-extrabold text-on-accent disabled:opacity-60"
                                    >
                                        {busy === p.id ? 'Đang mở trang thanh toán…' : 'Mua'}
                                    </button>
                                ) : open ? (
                                    <Link
                                        href="/dang-nhap?next=/plus"
                                        className="lx-soft mt-3 flex h-11 w-full items-center justify-center rounded-xl bg-surface-2 text-sm font-medium text-ink"
                                    >
                                        Đăng nhập để mua
                                    </Link>
                                ) : null}
                            </div>
                        );
                    })}
                    {offer && !open && (
                        <p data-testid="plus-closed" className="rounded-2xl bg-surface-2 p-4 text-sm text-ink-2">
                            Plus sắp mở bán. Hiện tại bạn vẫn dùng được AI miễn phí mỗi ngày như bảng trên.
                        </p>
                    )}
                    {error && <p className="text-sm text-warning">{ERRORS[error]}</p>}
                </section>

                <section className="space-y-2 text-sm text-ink-2">
                    <p className="font-semibold text-ink">Câu hỏi thường gặp</p>
                    <p className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> Trả một lần cho cả gói, không tự gia hạn, không tự trừ tiền.</p>
                    <p className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> Hết hạn thì bạn quay về gói miễn phí. Mọi thứ đã học vẫn giữ nguyên.</p>
                    <p className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> Thanh toán qua PayOS: quét mã VietQR bằng app ngân hàng của bạn.</p>
                    <p className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> <span>Có vấn đề với thanh toán? Gửi <Link href="/feedback?from=/plus" className="text-accent underline">góp ý</Link> kèm mã đơn (LX…).</span></p>
                </section>
            </div>
        </div>
    );
}

export default function Page() {
    return (
        <Suspense>
            <PlusPage />
        </Suspense>
    );
}
