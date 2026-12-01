'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Check, X } from 'lucide-react';
import { Card, CardTitle } from './ui';
import { useSession } from '../lib/session';
import { api } from '../lib/supabase';
import { useTeaching } from '../lib/teaching';

/**
 * After sign-up (/dang-ky sends /?welcome=1): a greeting and the first three
 * steps, ticked as they are done. Closing it drops the query from the address.
 */
export default function Welcome() {
    const params = useSearchParams();
    const path = usePathname();
    const [closed, setClosed] = useState(false);
    const { me } = useSession();
    const { data } = useTeaching();
    const org = me?.orgs[0] ?? null;
    const [trials, setTrials] = useState<number | null>(null);
    const open = params.get('welcome') === '1' && !closed;

    useEffect(() => {
        if (!open || !org) return;
        let live = true;
        api.trialsList(org.id)
            .then((list) => live && setTrials(list.length))
            .catch(() => live && setTrials(0));
        return () => {
            live = false;
        };
    }, [open, org]);

    if (!open) return null;
    const first = data?.classes[0] ?? null;
    const students = data ? data.classes.reduce((n, c) => n + (data.boards[c.id]?.students.length ?? 0), 0) : 0;
    const steps = [
        { title: 'Tạo lớp đầu tiên', hint: 'Tên lớp và lịch học. Sửa được sau.', href: '/classes?new=1', done: Boolean(first) },
        { title: 'Mở một buổi học thử', hint: 'Khách vào bằng mã, làm bài xếp trình độ, không cần tài khoản.', href: '/trials', done: (trials ?? 0) > 0 },
        {
            title: 'Mời học viên vào lớp',
            hint: 'Gửi link hoặc mã lớp qua Zalo.',
            href: first ? `/classes/${first.id}?tab=students&welcome=1` : '/classes?new=1',
            done: students > 0,
        },
    ];
    const close = () => {
        setClosed(true);
        window.history.replaceState(null, '', path);
    };

    return (
        <Card className="mb-10">
            <div data-testid="welcome" className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <CardTitle>Chào mừng tới Cortex</CardTitle>
                    <p className="-mt-2 text-sm text-ink-2">Ba bước đầu, mỗi bước vài phút. Xong bước nào sẽ được đánh dấu ở đây.</p>
                </div>
                <button onClick={close} aria-label="Đóng lời chào" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink">
                    <X className="h-4 w-4" />
                </button>
            </div>
            <ol className="mt-5 space-y-2">
                {steps.map((s, i) => (
                    <li key={s.title}>
                        <Link href={s.href} className="flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-surface-2">
                            <span
                                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${s.done ? 'bg-accent text-on-accent' : 'border border-line text-muted'}`}
                            >
                                {s.done ? <Check className="h-3.5 w-3.5" /> : i + 1}
                            </span>
                            <span className="min-w-0">
                                <span className={`block font-medium ${s.done ? 'text-muted line-through' : 'text-ink'}`}>{s.title}</span>
                                <span className="block text-sm text-muted">{s.hint}</span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ol>
        </Card>
    );
}
