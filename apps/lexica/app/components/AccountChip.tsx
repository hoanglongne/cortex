'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSyncStatus } from '../lib/cloudSync';
import { getSupabaseClient } from '../lib/supabase';

/**
 * Where to sign in, in plain view on Home (and the first-run screen): a button when signed out,
 * the learner's initial when signed in (to Tôi, with a dot when the backup is not working).
 */
export default function AccountChip({ className = '' }: { className?: string }) {
    const { user, loading } = useAuth();
    const sync = useSyncStatus();
    const path = usePathname();
    if (loading || !getSupabaseClient()) return null;
    if (!user) {
        return (
            <Link
                href={`/dang-nhap?next=${encodeURIComponent(path || '/')}`}
                data-testid="account-chip"
                className={`lx-hard lx-press inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-accent px-3.5 text-sm font-extrabold text-on-accent ${className}`}
            >
                <LogIn className="h-4 w-4" /> Đăng nhập
            </Link>
        );
    }
    const initial = (user.email ?? '?').charAt(0).toUpperCase();
    return (
        <Link
            href="/me"
            data-testid="account-chip"
            aria-label={sync.error ? 'Tài khoản: chưa sao lưu được' : 'Tài khoản'}
            className={`relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-2 text-sm font-bold text-ink hover:bg-surface-3 ${className}`}
        >
            {initial}
            {sync.error && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-bg bg-warning" />}
        </Link>
    );
}
