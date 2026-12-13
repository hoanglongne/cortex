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
        <main className="min-h-dvh bg-bg text-ink px-4 py-5 max-w-md mx-auto pb-24">
            <div className="flex items-center gap-3 mb-1">
                <Link href="/" aria-label="Về trang chủ" className="p-2 -ml-2 text-muted hover:text-ink"><ArrowLeft className="w-5 h-5" /></Link>
                <h1 className="text-lg font-semibold">Lướt</h1>
                <span className="text-[11px] font-mono uppercase tracking-wider text-accent border border-line-strong rounded px-1.5 py-0.5">Thử nghiệm</span>
            </div>
            <p className="text-muted mb-5 ml-9 text-sm">Học từ vựng ngay khi lướt mạng xã hội.</p>

            {native === false && (
                <div className="rounded-xl border border-line-strong p-4 mb-4 text-sm">
                    Tính năng này chỉ có trong app Lexica trên điện thoại. Trên máy tính, dùng tiện ích Blend cho Chrome, hoặc <Link href="/blend" className="underline">dán link bài</Link> vào trang Blend.
                </div>
            )}

            <div className="grid grid-cols-2 gap-3">
                {BLEND_SITES.map((site) => (
                    <button
                        key={site.id}
                        type="button"
                        disabled={!native || busy}
                        onClick={() => void open(site)}
                        className="min-h-20 rounded-2xl border border-line-strong bg-card px-3 text-center font-semibold disabled:opacity-50"
                    >
                        {site.name}
                    </button>
                ))}
            </div>
            {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}

            <section aria-labelledby="browse-guide" className="mt-6 rounded-2xl border border-line-strong p-4">
                <h2 id="browse-guide" className="font-semibold mb-3">Cách dùng</h2>
                <ol className="space-y-3 text-sm text-muted list-decimal pl-5">
                    <li><span className="text-ink">Chọn Threads hoặc Facebook</span> rồi đăng nhập một lần. App nhớ cho lần sau.</li>
                    <li><span className="text-ink">Lướt như bình thường.</span> Từ bạn đang học tự đổi sang tiếng Anh trong bài.</li>
                    <li><span className="text-ink">Chạm vào từ</span> để xem nghĩa và nghe đọc. Chạm nghĩa là chưa nhớ, từ đó sẽ vào lượt ôn tới.</li>
                    <li><span className="text-ink">Bấm Đã thuộc</span> khi bạn nhớ rồi, từ đó sẽ không bị đổi nữa.</li>
                </ol>
                <p className="mt-4 text-xs text-subtle">Lexica không đọc hay lưu bài viết của bạn. Chữ được đổi ngay trên máy, và trang đăng nhập, thanh toán không bao giờ bị đổi.</p>
            </section>
        </main>
    );
}
