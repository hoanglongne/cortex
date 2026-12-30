'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Download } from 'lucide-react';
import { useInstallPrompt } from '../hooks/useInstallPrompt';
import { inNativeApp } from '../lib/dial/blendBrowser';

/**
 * From a news app to Blend, told for the phone in hand (issue #222). Android: the installed Lexica is in the
 * share sheet (manifest `share_target`). iPhone: Safari gives web apps no share target, so copy, then "Dán và đọc".
 * Nothing on a computer.
 */
export default function BlendOnPhone() {
    const { isInstallable, isIOS, isAndroid, isStandalone, promptInstall } = useInstallPrompt();
    const [native, setNative] = useState(false);
    useEffect(() => { void inNativeApp().then(setNative).catch(() => {}); }, []);
    if (!isIOS && !isAndroid && !native) return null;

    const steps = native || (isAndroid && isStandalone)
        ? ['Mở bài trong trình duyệt hoặc app báo.', 'Bấm Chia sẻ, chọn Lexica.']
        : isAndroid
            ? ['Cài Lexica lên máy, một lần thôi.', 'Mở bài trong trình duyệt hoặc app báo.', 'Bấm Chia sẻ, chọn Lexica.']
            : ['Mở bài báo, sao chép link.', 'Quay lại đây, bấm Dán và đọc.', 'Máy hỏi thì chọn Dán.'];
    return (
        <section aria-labelledby="blend-phone" className="lx-soft rounded-[20px] bg-surface p-4">
            <h2 id="blend-phone" className="text-lg font-extrabold">Đọc bài báo bạn đang xem</h2>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[15px] text-ink-2">
                {steps.map((s) => <li key={s}>{s}</li>)}
            </ol>
            {isAndroid && !isStandalone && !native && (
                isInstallable ? (
                    <button onClick={() => void promptInstall()} className="lx-hard lx-press mt-3 flex min-h-11 items-center gap-2 rounded-xl bg-accent px-4 font-extrabold text-on-accent">
                        <Download className="h-4 w-4" /> Cài Lexica
                    </button>
                ) : (
                    <p className="mt-3 text-sm text-muted">Trong Chrome, mở menu ba chấm rồi chọn Thêm vào màn hình chính.</p>
                )
            )}
            {native && <Link href="/browse" className="mt-3 inline-flex min-h-11 items-center font-bold underline underline-offset-4">Lướt Facebook, Threads với Blend</Link>}
        </section>
    );
}
