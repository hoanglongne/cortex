'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Emblem } from './components/brand/Emblem';
import { SectionHero } from './components/ui/SectionHero';
import { buttonClass } from './components/ui';
import { takeAutoReload } from './lib/chunkError';
import { reportError } from './lib/errorReport';

/** A screen crashed: say so in plain words, offer to try again, and tell the team. */
export default function RouteError({ error }: { error: Error & { digest?: string }; reset: () => void }) {
    useEffect(() => {
        reportError(error, { source: 'route' });
        if (takeAutoReload(error)) window.location.reload();
    }, [error]);
    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="mx-auto max-w-xl">
                <SectionHero color="var(--topic-money)" title="Màn hình này gặp lỗi" hint="Tiến trình học của bạn vẫn được giữ. Thử tải lại; nếu vẫn lỗi, bạn báo giúp nhóm nhé." back={null} art={<Emblem pose="sai" className="h-28 w-28" />}>
                    <button type="button" onClick={() => window.location.reload()} className={buttonClass('primary', 'lg', 'mt-4 w-full')}>
                        Thử lại
                    </button>
                    <Link href="/feedback?from=error" className="mt-2 flex h-10 items-center justify-center text-sm font-bold underline underline-offset-4">
                        Báo lỗi
                    </Link>
                </SectionHero>
            </div>
        </div>
    );
}
