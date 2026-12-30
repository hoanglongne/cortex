'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Emblem } from '../components/brand/Emblem';
import { buttonClass } from '../components/ui';
import { SectionHero } from '../components/ui/SectionHero';
import { TOPIC_BLOCK as C } from '../lib/brand';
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
    const plans = offer?.plans ?? [];
    // Back from paying on a device that is not signed in: Plus is on the account
    const shown = paid && !loading && !user ? 'signin' : confirm;
    const hasPlus = Boolean(status?.plus && (status.until || status.via_class));

    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="mx-auto max-w-xl space-y-5">
                <SectionHero color={C.study} title="Plus" hint="Dùng AI nhiều hơn mỗi ngày. Phần học vẫn luôn miễn phí: học từ, ôn, luyện nói, sao lưu." back="Tôi" fallback="/me" art={<Emblem pose="dung" className="h-28 w-28" />} />

                {shown === 'signin' && (
                    <p className="lx-soft rounded-2xl bg-surface p-4 text-[15px] text-ink">
                        <Link href={`/dang-nhap?next=${encodeURIComponent(`/plus?paid=${paid}`)}`} className="font-bold text-ink underline underline-offset-4">Đăng nhập</Link> bằng tài khoản đã mua để xem Plus của bạn.
                    </p>
                )}
                {shown === 'waiting' && (
                    <p data-testid="plus-confirming" className="lx-soft rounded-2xl bg-surface p-4 text-[15px] text-ink">
                        Đang xác nhận thanh toán của bạn…
                    </p>
                )}
                {shown === 'done' && status?.until && (
                    <p data-testid="plus-thanks" className="lx-hard rounded-2xl p-4 text-[15px] font-bold text-[var(--on-block)]" style={{ background: C.people }}>
                        Cảm ơn bạn! Plus đã bật, dùng đến ngày {formatDate(status.until)}.
                    </p>
                )}
                {shown === 'late' && (
                    <p data-testid="plus-late" className="lx-soft rounded-2xl bg-surface p-4 text-[15px] text-ink">
                        Chưa thấy thanh toán về. Nếu bạn đã chuyển khoản, Plus sẽ bật trong vài phút. Lâu hơn thì gửi góp ý kèm mã đơn LX{paid} để nhóm kiểm tra giúp.
                    </p>
                )}
                {cancelled && !paid && (
                    <p className="lx-soft rounded-2xl bg-surface p-4 text-[15px] text-ink">Bạn đã huỷ thanh toán. Không có khoản nào bị trừ.</p>
                )}

                {hasPlus && confirm !== 'done' && (
                    <section data-testid="plus-active" className="lx-hard rounded-[24px] p-4 text-[15px] font-medium text-[var(--on-block)]" style={{ background: C.people }}>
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

                <section className="lx-hard overflow-hidden rounded-[24px] bg-surface">
                    <div className="grid grid-cols-[1fr_4.5rem_4.5rem] border-b-2 border-[var(--outline)] text-sm font-extrabold text-ink">
                        <span className="px-4 py-2.5">Mỗi ngày</span>
                        <span className="whitespace-nowrap py-2.5 text-center">Thường</span>
                        <span className="border-l-2 border-[var(--outline)] py-2.5 text-center text-[var(--on-block)]" style={{ background: C.study }}>Plus</span>
                    </div>
                    {AI_LIMITS.map((l) => (
                        <div key={l.label} className="grid grid-cols-[1fr_4.5rem_4.5rem] items-stretch border-b-2 border-line last:border-b-0">
                            <span className="px-4 py-3 text-[15px] font-medium leading-snug text-ink" data-prose>{l.label}</span>
                            <span className="flex items-center justify-center text-xl font-extrabold text-muted tabular-nums">{l.free}</span>
                            <span className="flex items-center justify-center border-l-2 border-[var(--outline)] text-2xl font-extrabold text-[var(--on-block)] tabular-nums" style={{ background: C.study }}>{l.plus}</span>
                        </div>
                    ))}
                </section>
                <p className="px-1 text-sm text-muted">
                    Học từ, ôn, chấm phát âm trên máy, trò chơi và sao lưu không giới hạn ở cả hai gói. Bài đọc và giọng đọc có sẵn không tính lượt.
                </p>

                <section className="space-y-3">
                    {plans.map((p) => {
                        const month = perMonth(p);
                        return (
                            <div key={p.id} data-testid={`plus-plan-${p.id}`} className={`lx-hard rounded-[24px] p-4 ${p.id === 'founder' ? 'text-[var(--on-block)] [&_p]:text-[var(--on-block)]' : 'bg-surface'}`} style={p.id === 'founder' ? { background: C.money } : undefined}>
                                <div className="flex items-baseline justify-between gap-3">
                                    <p className="text-lg font-extrabold leading-tight text-ink">{p.name}</p>
                                    <p className="whitespace-nowrap text-[28px] font-extrabold leading-none tracking-[-0.04em] text-ink">{formatVnd(p.amount)}</p>
                                </div>
                                {month && <p className="mt-1 text-right text-sm text-muted">khoảng {formatVnd(month)} mỗi tháng</p>}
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
                                        className={buttonClass(p.id === plans[0].id ? 'primary' : 'secondary', 'lg', 'mt-3 w-full')}
                                    >
                                        {busy === p.id ? 'Đang mở trang thanh toán…' : 'Mua'}
                                    </button>
                                ) : open ? (
                                    <Link
                                        href="/dang-nhap?next=/plus"
                                        className={buttonClass('secondary', 'md', 'mt-3 w-full')}
                                    >
                                        Đăng nhập để mua
                                    </Link>
                                ) : null}
                            </div>
                        );
                    })}
                    {offer && !open && (
                        <p data-testid="plus-closed" className="lx-soft rounded-2xl bg-surface p-4 text-[15px] text-ink">
                            Plus sắp mở bán. Hiện tại bạn vẫn dùng được AI miễn phí mỗi ngày như bảng trên.
                        </p>
                    )}
                    {error && <p className="text-sm text-warning">{ERRORS[error]}</p>}
                </section>

                <section>
                    <h2 className="mb-2 text-xl font-extrabold tracking-[-0.02em] text-ink">Hay được hỏi</h2>
                    <dl className="space-y-3 text-[15px]">
                        <Faq q="Có tự trừ tiền hằng tháng không?">Không. Trả một lần cho cả gói, không tự gia hạn.</Faq>
                        <Faq q="Hết hạn thì sao?">Bạn quay về gói miễn phí. Mọi thứ đã học vẫn giữ nguyên.</Faq>
                        <Faq q="Trả bằng gì?">Quét mã VietQR bằng app ngân hàng của bạn, qua PayOS.</Faq>
                        <Faq q="Thanh toán bị lỗi?">
                            Gửi <Link href="/feedback?from=/plus" className="font-bold text-ink underline underline-offset-4">góp ý</Link> kèm mã đơn (LX…).
                        </Faq>
                    </dl>
                </section>
            </div>
        </div>
    );
}

function Faq({ q, children }: { q: string; children: React.ReactNode }) {
    return (
        <div>
            <dt className="font-extrabold text-ink" data-prose>{q}</dt>
            <dd className="text-muted" data-prose>{children}</dd>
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
