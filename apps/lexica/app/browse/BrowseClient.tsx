'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLexicaStore } from '../store/lexicaStore';
import { BLEND_SITES, blendState, inNativeApp, openBlendSite, type BlendSite } from '../lib/dial/blendBrowser';
import { capture } from '../lib/productAnalytics';
import { SectionHero } from '../components/ui/SectionHero';
import { TOPIC_BLOCK } from '../lib/brand';
import { INTENSITIES, INTENSITY, type DialIntensity } from '../lib/dial/prefs';

const INTENSITY_KEY = 'lexica_browse_intensity';
const HINT: Record<DialIntensity, string> = { light: 'Ít từ nhất, ít làm phiền.', medium: 'Vừa phải.', heavy: 'Đổi nhiều từ nhất có thể.' };

/** "Lướt": Facebook and Threads in the app's own browser tab, with Blend swapping the learner's words. */
export default function BrowseClient() {
    const [native, setNative] = useState<boolean | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [intensity, setIntensity] = useState<DialIntensity>('heavy');
    useEffect(() => {
        // after mount: the server cannot read localStorage
        const t = setTimeout(() => {
            const saved = localStorage.getItem(INTENSITY_KEY) as DialIntensity | null;
            if (saved && INTENSITIES.includes(saved)) setIntensity(saved);
        }, 0);
        return () => clearTimeout(t);
    }, []);
    const choose = (v: DialIntensity) => { setIntensity(v); try { localStorage.setItem(INTENSITY_KEY, v); } catch { /* private mode */ } };
    useEffect(() => { void inNativeApp().then(setNative).catch(() => setNative(false)); }, []);

    const open = async (site: BlendSite) => {
        setError(null);
        setBusy(true);
        try {
            const { cardProgress, dialKnown, path } = useLexicaStore.getState();
            capture('blend_browse_open', { site: site.id });
            await openBlendSite(site, blendState({ cardProgress, dialKnown, path }), intensity);
        } catch {
            setError('Không mở được trang. Kiểm tra mạng rồi thử lại.');
        } finally {
            setBusy(false);
        }
    };

    return (
        <main className="min-h-dvh bg-bg text-ink px-4 py-5 max-w-md mx-auto pb-24 space-y-4">
            <SectionHero color={TOPIC_BLOCK.social} title="Lướt" fallback="/blend" hint="Lướt mạng xã hội, từ bạn đang học tự hiện bằng tiếng Anh trong bài. Đang thử nghiệm.">
                {native === false && (
                    <p className="mt-4 rounded-2xl border-2 border-[var(--on-block)] bg-white p-3 text-sm font-medium">
                        Chỉ có trong app Lexica trên điện thoại. Trên máy tính, dùng tiện ích Blend cho Chrome, hoặc <Link href="/blend" className="font-bold underline">dán link bài</Link> vào trang Blend.
                    </p>
                )}
                <div className="mt-4 grid grid-cols-2 gap-3">
                    {BLEND_SITES.map((site) => (
                        <button
                            key={site.id}
                            type="button"
                            disabled={!native || busy}
                            onClick={() => void open(site)}
                            className="lx-hard lx-press min-h-16 rounded-xl bg-accent px-3 text-center font-extrabold text-on-accent disabled:bg-white disabled:text-[var(--on-block)] disabled:opacity-60"
                        >
                            {site.name}
                        </button>
                    ))}
                </div>
                {error && <p role="alert" className="mt-3 rounded-xl border-2 border-[var(--on-block)] bg-white px-3 py-2 text-sm font-bold">{error}</p>}
            </SectionHero>

            <section className="lx-soft rounded-[18px] bg-surface p-4">
                <h2 id="browse-amount" className="mb-2 font-bold">Số từ được đổi</h2>
                <div className="grid grid-cols-3 gap-2" role="group" aria-labelledby="browse-amount">
                    {INTENSITIES.map((v) => (
                        <button key={v} type="button" aria-pressed={intensity === v} onClick={() => choose(v)}
                            className={`min-h-11 rounded-xl border-2 text-sm font-bold ${intensity === v ? 'border-[var(--outline)] bg-accent text-on-accent' : 'border-line text-muted'}`}>
                            {INTENSITY[v].label}
                        </button>
                    ))}
                </div>
                <p className="mt-2 text-sm text-muted">{HINT[intensity]} Áp dụng từ lần mở trang sau.</p>
            </section>

            <section aria-labelledby="browse-guide" className="lx-soft rounded-[18px] bg-surface p-4">
                <h2 id="browse-guide" className="mb-3 font-bold">Cách dùng</h2>
                <ol className="list-decimal space-y-3 pl-5 text-sm text-muted">
                    <li><b className="text-ink">Chọn Threads hoặc Facebook</b> rồi đăng nhập một lần. App nhớ cho lần sau.</li>
                    <li><b className="text-ink">Lướt như bình thường.</b> Từ bạn đang học tự đổi sang tiếng Anh.</li>
                    <li><b className="text-ink">Chạm vào từ</b> để xem nghĩa và nghe đọc. Từ đó sẽ vào lượt ôn tới.</li>
                    <li><b className="text-ink">Bấm Đã thuộc</b> khi bạn nhớ rồi, từ đó sẽ không bị đổi nữa.</li>
                </ol>
                <p className="mt-4 text-sm text-muted">Lexica không đọc hay lưu bài viết của bạn. Chữ được đổi ngay trên máy, còn trang đăng nhập và thanh toán không bao giờ bị đổi.</p>
            </section>
        </main>
    );
}
