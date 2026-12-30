'use client';

import { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import AuthGate from '../components/AuthGate';
import { Emblem } from '../components/brand/Emblem';
import { SectionHero } from '../components/ui/SectionHero';
import { useAuth } from '../context/AuthContext';
import { syncNow } from '../lib/cloudSync';
import { getSupabaseClient } from '../lib/supabase';
import { safeNext } from '../lib/safeNext';

function SignIn() {
    const router = useRouter();
    const next = safeNext(useSearchParams().get('next'));
    const { user, loading } = useAuth();

    // Signed in: bring the saved progress down first, then go on (a new device would
    // otherwise show the first-run screens for a moment).
    useEffect(() => {
        if (!user) return;
        let live = true;
        void syncNow().finally(() => live && router.replace(next));
        return () => {
            live = false;
        };
    }, [user, next, router]);

    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="mx-auto max-w-md space-y-5">
                <Link href={next} className="inline-flex items-center gap-1.5 text-sm font-bold text-ink">
                    <ArrowLeft className="h-4 w-4" /> Quay lại
                </Link>
                {loading ? (
                    <p className="text-sm text-muted">Đang mở…</p>
                ) : user ? (
                    <p data-testid="signing-in" className="text-sm text-ink-2">Đã đăng nhập. Đang tải tiến độ của bạn…</p>
                ) : !getSupabaseClient() ? (
                    <SectionHero color="var(--topic-social)" title="Khoan đã" hint="Chưa kết nối được máy chủ nên chưa đăng nhập được. Thử lại sau nhé." back={null} art={<Emblem pose="sai" className="h-24 w-24" />} />
                ) : (
                    <AuthGate reason="Đổi điện thoại hay xoá dữ liệu trình duyệt vẫn học tiếp được." redirectPath={next} />
                )}
                <p className="text-xs text-subtle">
                    <Link href="/privacy" className="underline">Chính sách riêng tư</Link> · <Link href="/terms" className="underline">Điều khoản</Link>
                </p>
            </div>
        </div>
    );
}

export default function SignInPage() {
    return (
        <Suspense>
            <SignIn />
        </Suspense>
    );
}
