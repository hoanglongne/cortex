'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CloudCheck, CloudOff, CloudUpload } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { syncNow, useSyncStatus, type SyncStatus } from '../lib/cloudSync';
import { CORTEX_API_URL } from '../lib/cortexConfig';
import { getSupabaseClient } from '../lib/supabase';

const ERROR_TEXT: Record<NonNullable<SyncStatus['error']>, string> = {
    too_big: 'Tiến độ của bạn lớn quá nên chưa sao lưu được. Bạn báo giúp nhóm ở mục Góp ý nhé.',
    offline: 'Chưa kết nối được máy chủ. Lexica sẽ thử lại khi có mạng.',
    failed: 'Chưa sao lưu được. Lexica sẽ thử lại.',
};

const time = (iso: string) => new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

/** The account at the top of Tôi: sign in to save progress, or who is signed in and whether the backup works. */
export default function AccountCard() {
    const { user, loading, signOut } = useAuth();
    const sync = useSyncStatus();
    const [busy, setBusy] = useState(false);
    if (loading || !getSupabaseClient()) return null;

    if (!user) {
        return (
            <section data-testid="account-card" className="lx-soft rounded-[18px] bg-surface p-4">
                <p className="flex items-center gap-2 font-semibold text-ink">
                    <CloudUpload className="h-4 w-4 text-accent" /> Lưu tiến độ của bạn
                </p>
                <p className="mt-1 text-sm text-muted">Tiến độ đang chỉ nằm trên trình duyệt này; xoá dữ liệu trình duyệt hay đổi máy là mất. Đăng nhập để sao lưu và học tiếp trên máy khác.</p>
                <Link href="/dang-nhap?next=/me" className="lx-hard lx-press mt-3 inline-flex h-11 items-center rounded-xl bg-accent px-5 font-extrabold text-on-accent">
                    Đăng nhập hoặc tạo tài khoản
                </Link>
            </section>
        );
    }

    const state = !CORTEX_API_URL
        ? { icon: <CloudOff className="h-4 w-4 text-warning" />, text: 'Sao lưu chưa được bật trên máy chủ.' }
        : sync.error
          ? { icon: <CloudOff className="h-4 w-4 text-warning" />, text: ERROR_TEXT[sync.error] }
          : sync.lastOkAt
            ? { icon: <CloudCheck className="h-4 w-4 text-accent" />, text: `Đã sao lưu lúc ${time(sync.lastOkAt)}` }
            : { icon: <CloudUpload className="h-4 w-4 text-muted" />, text: 'Đang kiểm tra sao lưu…' };

    return (
        <section data-testid="account-card" className="lx-soft rounded-[18px] bg-surface p-4">
            <p className="text-sm text-muted">Đã đăng nhập</p>
            <p className="truncate font-semibold text-ink">{user.email}</p>
            <p data-testid="sync-state" className="mt-2 flex items-start gap-2 text-sm text-ink-2">
                <span className="mt-0.5 shrink-0">{state.icon}</span>
                {state.text}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
                <button
                    disabled={busy}
                    onClick={() => {
                        setBusy(true);
                        void syncNow().finally(() => setBusy(false));
                    }}
                    className="lx-soft h-10 rounded-xl bg-surface-2 px-4 text-sm font-medium text-ink disabled:opacity-50"
                >
                    {busy ? 'Đang sao lưu…' : 'Sao lưu ngay'}
                </button>
                <button onClick={() => void signOut()} className="h-10 rounded-xl px-4 text-sm text-muted hover:text-ink">
                    Đăng xuất
                </button>
            </div>
        </section>
    );
}
