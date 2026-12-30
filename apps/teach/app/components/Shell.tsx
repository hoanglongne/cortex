'use client';

import { LegalLinks } from './LegalPage';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BarChart3, Building2, CalendarCheck, DoorOpen, GraduationCap, KeyRound, LogOut, MoreHorizontal, ShieldCheck, Users, X } from 'lucide-react';
import { hasAccess, useSession } from '../lib/session';
import { setPassword } from '../lib/auth';
import ThemeToggle from './ThemeToggle';
import { MAIN } from './ui';

/**
 * Every signed-in page: a fixed sidebar (Hôm nay first); on phones a bar at the bottom with
 * the four places used daily and "Thêm" for the rest and the account; and the gate: no session → sign in; no role → "contact us".
 */
export default function Shell({ children }: { children: React.ReactNode }) {
    const { loading, session, me, signOut } = useSession();
    const router = useRouter();
    const path = usePathname();

    useEffect(() => {
        if (!loading && !session) router.replace(`/login?next=${encodeURIComponent(path)}`);
    }, [loading, session, router, path]);

    if (loading || !session) return <div className="min-h-screen bg-bg" />;
    if (!hasAccess(me)) return <NoAccess email={me?.email ?? session.user.email ?? ''} onSignOut={() => void signOut()} />;

    const orgAdmin = me!.orgs.some((o) => o.role === 'admin') || me!.admin;
    const nav: Place[] = [
        { href: '/', label: 'Hôm nay', icon: CalendarCheck },
        { href: '/classes', label: 'Lớp của tôi', short: 'Lớp', icon: GraduationCap },
        ...(me!.orgs.length > 0 ? [{ href: '/trials', label: 'Buổi học thử', icon: DoorOpen }] : []),
        { href: '/students', label: 'Học viên', icon: Users },
        { href: '/reports', label: 'Báo cáo', icon: BarChart3 },
        ...(orgAdmin && me!.orgs.length > 0 ? [{ href: '/center', label: 'Trung tâm', icon: Building2 }] : []),
        ...(me!.admin ? [{ href: '/admin', label: 'Quản trị', icon: ShieldCheck }] : []),
    ];
    const daily = nav.filter((n) => ['/', '/classes', '/students', '/reports'].includes(n.href));
    const rest = nav.filter((n) => !daily.includes(n));
    const place = me!.orgs[0]?.name ?? (me!.admin ? 'Quản trị Lexica' : 'Giáo viên độc lập');
    const active = (href: string) => (href === '/' ? path === '/' : path.startsWith(href));

    return (
        <div className="min-h-screen bg-bg lg:flex">
            <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:flex lg:flex-col">
                <Link href="/" className="px-8 pb-8 pt-10">
                    <p className="font-display text-xl font-semibold text-ink">Cortex cho lớp</p>
                    <p className="mt-0.5 text-[13px] text-muted">{place}</p>
                </Link>
                <nav className="flex-1 space-y-1.5 px-5" aria-label="Điều hướng">
                    {nav.map(({ href, label, icon: Icon }) => (
                        <Link
                            key={href}
                            href={href}
                            className={`flex h-11 items-center gap-3 rounded-[10px] px-3.5 text-[15px] transition-colors ${active(href) ? 'bg-ink font-semibold text-bg' : 'text-ink-2 hover:bg-surface-2'}`}
                        >
                            <Icon className={`h-[18px] w-[18px] ${active(href) ? '' : 'text-muted'}`} /> {label}
                        </Link>
                    ))}
                </nav>
                <div className="space-y-1 px-8 py-8">
                    <p className="truncate text-xs text-muted" title={me!.email ?? ''}>
                        {me!.email}
                    </p>
                    <button onClick={() => void signOut()} className="mt-1 flex items-center gap-1.5 text-sm text-muted hover:text-ink">
                        <LogOut className="h-4 w-4" /> Đăng xuất
                    </button>
                    <SetPassword />
                    <ThemeToggle />
                    <LegalLinks className="!flex-col !gap-1 pt-3 text-xs" />
                </div>
            </aside>
            <main className="min-w-0 flex-1 px-4 pb-32 pt-5 sm:px-10 lg:px-14 lg:pb-16 lg:pt-12">
                <div className="mx-auto max-w-6xl">{children}</div>
            </main>
            <PhoneBar daily={daily} rest={rest} active={active} place={place} email={me!.email ?? ''} onSignOut={() => void signOut()} />
        </div>
    );
}

interface Place {
    href: string;
    label: string;
    short?: string;
    icon: typeof Users;
}

/** The bottom bar on phones: four places and "Thêm", a sheet with the other places and the account. */
function PhoneBar({ daily, rest, active, place, email, onSignOut }: { daily: Place[]; rest: Place[]; active: (href: string) => boolean; place: string; email: string; onSignOut: () => void }) {
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open]);
    const item = 'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[12px]';
    const more = open || rest.some((n) => active(n.href));
    return (
        <div className="lg:hidden">
            {open && (
                <div className="fixed inset-0 z-40 flex items-end bg-black/40" onClick={close} role="presentation">
                    <div role="dialog" aria-label="Thêm" onClick={(e) => e.stopPropagation()} className="max-h-[80dvh] w-full overflow-y-auto rounded-t-[28px] border-t-2 border-[var(--outline)] bg-bg px-5 pb-28 pt-5">
                        <div className="mb-3 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                                <p className="font-display text-2xl leading-tight text-ink">{place}</p>
                                <p className="truncate text-[13px] text-muted">{email}</p>
                            </div>
                            <button onClick={close} aria-label="Đóng" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-ink hover:bg-surface-2">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        {rest.length > 0 && (
                            <ul className="mb-4 divide-y divide-line rounded-[var(--radius-card)] bg-surface shadow-[var(--shadow-card)]">
                                {rest.map(({ href, label, icon: Icon }) => (
                                    <li key={href}>
                                        <Link href={href} onClick={close} className="flex min-h-14 items-center gap-3 px-4 font-semibold text-ink">
                                            <Icon className="h-5 w-5" /> {label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <div className="space-y-2 [&>button]:min-h-9">
                            <ThemeToggle />
                            <SetPassword />
                            <button onClick={onSignOut} className="flex items-center gap-1.5 text-sm text-muted">
                                <LogOut className="h-4 w-4" /> Đăng xuất
                            </button>
                        </div>
                        <LegalLinks className="pt-4 text-xs" />
                    </div>
                </div>
            )}
            <nav aria-label="Điều hướng" className="fixed inset-x-0 bottom-0 z-50 flex border-t-2 border-[var(--outline)] bg-surface px-1 pb-[env(safe-area-inset-bottom)]">
                {daily.map(({ href, label, short, icon: Icon }) => {
                    const on = active(href) && !open;
                    return (
                        <Link key={href} href={href} onClick={close} aria-current={on ? 'page' : undefined} className={`${item} ${on ? 'font-bold text-ink' : 'text-muted'}`}>
                            <span className={`flex h-7 w-12 items-center justify-center rounded-full ${on ? 'bg-lime text-on-block' : ''}`}>
                                <Icon className="h-5 w-5" />
                            </span>
                            {short ?? label}
                        </Link>
                    );
                })}
                <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className={`${item} ${more ? 'font-bold text-ink' : 'text-muted'}`}>
                    <span className={`flex h-7 w-12 items-center justify-center rounded-full ${more ? 'bg-lime text-on-block' : ''}`}>
                        <MoreHorizontal className="h-5 w-5" />
                    </span>
                    Thêm
                </button>
            </nav>
        </div>
    );
}

function NoAccess({ email, onSignOut }: { email: string; onSignOut: () => void }) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-bg px-4">
            <div className="max-w-md rounded-[var(--radius-card)] bg-surface p-8 text-center shadow-[var(--shadow-card)]">
                <p className="font-display text-2xl font-semibold text-ink">Trang này dành cho giáo viên và trung tâm</p>
                <p className="mt-2 text-sm text-muted">
                    Tài khoản <b className="text-ink-2">{email}</b> chưa thuộc trung tâm nào. Nếu trung tâm của bạn đã dùng Cortex, nhờ quản lý gửi link mời. Nếu bạn muốn mở lớp của riêng mình thì tạo ngay, miễn phí.
                </p>
                <Link href="/dang-ky" className={`mt-5 inline-flex h-12 items-center rounded-[12px] px-5 ${MAIN}`}>
                    Tạo lớp của tôi
                </Link>
                <br />
                <button onClick={onSignOut} className="mt-3 text-sm text-accent hover:underline">
                    Đăng nhập bằng tài khoản khác
                </button>
            </div>
        </div>
    );
}

/** For accounts made with an email link: set a password once. */
function SetPassword() {
    const [open, setOpen] = useState(false);
    const [pw, setPw] = useState('');
    const [again, setAgain] = useState('');
    const [msg, setMsg] = useState('');
    if (!open) {
        return (
            <button onClick={() => setOpen(true)} className="mt-1 flex items-center gap-1.5 text-sm text-muted hover:text-ink">
                <KeyRound className="h-4 w-4" /> Đặt mật khẩu
            </button>
        );
    }
    return (
        <form
            className="mt-2 space-y-1.5"
            onSubmit={async (e) => {
                e.preventDefault();
                if (again !== pw) return setMsg('Hai mật khẩu chưa khớp.');
                const error = await setPassword(pw);
                setMsg(error ?? 'Đã lưu mật khẩu.');
                if (!error) {
                    setPw('');
                    setAgain('');
                }
            }}
        >
            <input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Mật khẩu mới" aria-label="Mật khẩu mới" className="w-full rounded-lg border border-line-strong bg-surface px-2 py-1.5 text-sm" />
            <input type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} placeholder="Nhập lại mật khẩu" aria-label="Nhập lại mật khẩu mới" className="w-full rounded-lg border border-line-strong bg-surface px-2 py-1.5 text-sm" />
            <button type="submit" disabled={pw.length < 6 || again.length < 6} className="text-sm font-medium text-accent disabled:opacity-40">
                Lưu mật khẩu
            </button>
            {msg && <p className="text-xs text-muted">{msg}</p>}
        </form>
    );
}
