'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { reportError } from '@cortex/events/errorReport';
import { Button } from './components/ui';

/** A screen crashed: say so plainly, offer to try again, and tell the team. */
export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    useEffect(() => reportError(error, { source: 'route' }), [error]);
    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-bg px-6 text-center">
            <h1 className="font-display text-2xl font-semibold text-ink">Trang này gặp lỗi</h1>
            <p className="max-w-sm text-[15px] text-muted">Dữ liệu lớp của bạn không bị ảnh hưởng. Thử tải lại; nếu vẫn lỗi, nhóm đã nhận được báo cáo.</p>
            <div className="mt-2 flex gap-2">
                <Button onClick={reset}>Thử lại</Button>
                <Link href="/" className="inline-flex h-11 items-center rounded-[10px] border border-line-strong px-5 font-medium text-ink hover:bg-surface-2">
                    Về Hôm nay
                </Link>
            </div>
        </div>
    );
}
