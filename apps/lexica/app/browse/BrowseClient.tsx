'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useLexicaStore } from '../store/lexicaStore';
import { BLEND_SITES, blendState, inNativeApp, openBlendSite, type BlendSite } from '../lib/dial/blendBrowser';
import { capture } from '../lib/productAnalytics';

/** "Lướt": Facebook and Threads in the app's own browser tab, with Blend swapping the learner's words. */
export default function BrowseClient() {
    const [native, setNative] = useState<boolean | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    useEffect(() => { void inNativeApp().then(setNative).catch(() => setNative(false)); }, []);

    const open = async (site: BlendSite) => {
        setError(null);
        setBusy(true);
        try {
            const { cardProgress, dialKnown } = useLexicaStore.getState();
            capture('blend_browse_open', { site: site.id });
            await openBlendSite(site, blendState({ cardProgress, dialKnown }));
        } catch {
            setError('Không mở được trang. Kiểm tra mạng rồi thử lại.');
        } finally {
            setBusy(false);
        }
    };

    return (
        <main className="min-h-dvh bg-bg text-ink px-4 py-5 max-w-2xl mx-auto pb-24">
            <div className="flex items-center gap-3 mb-4">
                <Link href="/" aria-label="Về trang chủ" className="p-2 -ml-2 text-muted hover:text-ink"><ArrowLeft className="w-5 h-5" /></Link>
                <h1 className="text-lg font-semibold">Lướt</h1>
                <span className="text-[11px] font-mono uppercase tracking-wider text-accent border border-line-strong rounded px-1.5 py-0.5">Thử nghiệm</span>
            </div>
            <p className="text-muted mb-5">Lướt bảng tin như bình thường. Các từ bạn đang học tự đổi sang tiếng Anh ngay trong bài. Chạm vào từ để xem nghĩa.</p>

            {native === false && (
                <div className="rounded-xl border border-line-strong p-4 mb-4 text-sm">
                    Tính năng này chỉ có trong app Lexica trên điện thoại. Trên máy tính, dùng tiện ích Blend cho Chrome, hoặc <Link href="/blend" className="underline">dán link bài</Link> vào trang Blend.
                </div>
            )}

            <div className="grid gap-3">
                {BLEND_SITES.map((site) => (
                    <button
                        key={site.id}
                        type="button"
                        disabled={!native || busy}
                        onClick={() => void open(site)}
                        className="w-full min-h-14 rounded-xl border border-line-strong bg-card px-4 text-left font-semibold disabled:opacity-50"
                    >
                        Lướt {site.name}
                    </button>
                ))}
            </div>
            {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}

            <ul className="mt-6 space-y-2 text-sm text-muted list-disc pl-5">
                <li>Đăng nhập một lần trong tab này, lần sau app nhớ.</li>
                <li>Lexica không đọc hay lưu bài viết của bạn. Chữ được đổi ngay trên máy.</li>
                <li>Trang đăng nhập và thanh toán không bao giờ bị đổi chữ.</li>
            </ul>
        </main>
    );
}
