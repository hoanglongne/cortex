'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { QueryPage, useQueryParam } from '../lib/useQueryParam';
import { useAuth } from '../context/AuthContext';
import AuthGate from '../components/AuthGate';
import { Emblem } from '../components/brand/Emblem';
import { Button } from '../components/ui';
import { fieldClass } from '../components/ui/BlockSection';
import { SectionHero } from '../components/ui/SectionHero';
import { TOPIC_BLOCK } from '../lib/brand';
import { joinClass } from '../lib/classes';
import { capture } from '../lib/productAnalytics';
import { EVENTS } from '@cortex/events';
import { refreshClasses, reportNow } from '../lib/classSync';

/**
 * A class link from a teacher (lexica…/join/ABC123): sign in, say the name the
 * teacher will see, then straight into today's session with the class words.
 * Typing the code in "Lớp học" does the same.
 */
export default function JoinRoute() {
    return <QueryPage><JoinPage /></QueryPage>;
}

function JoinPage() {
    const code = useQueryParam('code');
    const clean = decodeURIComponent(code).toUpperCase().slice(0, 6);
    const { user, profile, loading } = useAuth();
    const router = useRouter();
    const [name, setName] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const shownName = name || profile?.nickname || '';

    const join = async () => {
        setBusy(true);
        setError('');
        try {
            const joined = await joinClass(clean, shownName.trim());
            capture(EVENTS.classJoined, { via: 'link' }, { track: 'class', classId: joined.class_id });
            await refreshClasses(true);
            void reportNow();
            router.push('/today');
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
            setBusy(false);
        }
    };

    if (loading) return <div className="min-h-screen bg-bg" />;
    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="max-w-md mx-auto space-y-4">
                <SectionHero color={TOPIC_BLOCK.social} title="Vào lớp" back={null} hint={<>Mã lớp <b className="tracking-widest">{clean}</b></>} art={<Emblem pose="chao" className="h-28 w-28" />}>
                    {user && (
                        <div className="mt-5 space-y-3">
                            <input value={shownName} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Tên hiện trong lớp" aria-label="Tên hiện trong lớp" className={`${fieldClass} h-12 w-full text-base font-bold`} />
                            <Button size="lg" onClick={() => void join()} disabled={busy || !shownName.trim()} className="w-full">
                                {busy ? 'Đang vào…' : 'Vào lớp và học hôm nay'}
                            </Button>
                            {error && <p className="font-bold">{error}</p>}
                        </div>
                    )}
                </SectionHero>
                <p className="px-1 text-sm leading-snug text-muted">Giáo viên sẽ thấy tên bạn, 4 con số Hiểu, Nhớ, Gặp, Dùng, tiến độ trên những từ lớp giao, và số lần sai theo từng nhóm âm. Không thấy gì khác: không có bản ghi giọng nói.</p>
                {!user && <AuthGate reason="Đăng nhập bằng email để vào lớp." redirectPath={`/join?code=${clean}`} />}
                <p className="text-center">
                    <Link href="/" className="text-sm text-muted hover:text-accent">
                        ← Về Lexica
                    </Link>
                </p>
            </div>
        </div>
    );
}
