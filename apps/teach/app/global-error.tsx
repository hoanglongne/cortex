'use client';

import { useEffect } from 'react';
import { reportError } from '@cortex/events/errorReport';

/** The page itself failed to start (no app styles available): a plain screen. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    useEffect(() => reportError(error, { source: 'global' }), [error]);
    return (
        <html lang="vi">
            <body style={{ background: '#FBF7F0', color: '#1F1D1A', fontFamily: 'system-ui, sans-serif', display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24 }}>
                <div>
                    <h1 style={{ fontSize: 20 }}>Cortex cho lớp gặp lỗi khi mở</h1>
                    <p style={{ color: '#5C5C55', fontSize: 15 }}>Dữ liệu lớp của bạn không bị ảnh hưởng.</p>
                    <button type="button" onClick={reset} style={{ marginTop: 12, height: 44, padding: '0 20px', borderRadius: 10, border: 0, background: '#2E7556', color: '#fff', fontWeight: 600 }}>
                        Thử lại
                    </button>
                </div>
            </body>
        </html>
    );
}
