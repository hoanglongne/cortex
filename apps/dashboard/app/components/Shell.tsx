'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Session } from '@supabase/supabase-js';
import { CalendarCheck, FileText, Gavel, LayoutDashboard, LogOut, Users } from 'lucide-react';
import { getSupabase } from '../lib/supabase';
import { DEFAULT_PRODUCT, PRODUCTS, productById } from '../lib/products';
import { ProductContext } from '../lib/product-context';

const NAV = [
    { href: '/', label: 'Tổng quan', icon: LayoutDashboard },
    { href: '/tuan', label: 'Tuần', icon: CalendarCheck },
    { href: '/nguoi', label: 'Người', icon: Users },
    { href: '/noi-dung', label: 'Nội dung', icon: FileText },
    { href: '/quyet-dinh', label: 'Quyết định', icon: Gavel },
];

const isActive = (href: string, pathname: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

type Access = 'checking' | 'admin' | 'denied' | 'error';

const PRODUCT_KEY = 'dash-product';

function readProduct(): string {
    try {
        const v = localStorage.getItem(PRODUCT_KEY);
        if (v && PRODUCTS.some(p => p.id === v)) return v;
    } catch {
        // Storage blocked.
    }
    return DEFAULT_PRODUCT;
}

export default function Shell({ children }: { children: React.ReactNode }) {
    const supabase = getSupabase();
    const pathname = usePathname();
    const [session, setSession] = useState<Session | null | undefined>(undefined);
    const [access, setAccess] = useState<Access>('checking');
    const [accessError, setAccessError] = useState('');
    const [productId, setProductId] = useState(DEFAULT_PRODUCT);

    useEffect(() => setProductId(readProduct()), []);

    useEffect(() => {
        if (!supabase) return;
        supabase.auth.getSession().then(({ data }) => setSession(data.session));
        const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
        return () => data.subscription.unsubscribe();
    }, [supabase]);

    const userId = session?.user.id;
    useEffect(() => {
        if (!userId || !supabase) return;
        let cancelled = false;
        setAccess('checking');
        supabase.rpc('is_dash_admin').then(({ data, error }) => {
            if (cancelled) return;
            if (error) {
                setAccess('error');
                setAccessError(error.message);
            } else setAccess(data === true ? 'admin' : 'denied');
        });
        return () => {
            cancelled = true;
        };
    }, [userId, supabase]);

    const setProduct = (id: string) => {
        setProductId(id);
        try {
            localStorage.setItem(PRODUCT_KEY, id);
        } catch {
            // Ignore.
        }
    };

    if (!supabase) {
        return <Centered title="Thiếu cấu hình">Đặt NEXT_PUBLIC_SUPABASE_URL và NEXT_PUBLIC_SUPABASE_ANON_KEY (xem .env.example).</Centered>;
    }
    if (session === undefined) return <Centered title="Cortex Dashboard">Đang tải…</Centered>;
    if (!session) return <SignIn />;
    if (access === 'checking') return <Centered title="Cortex Dashboard">Đang kiểm tra quyền…</Centered>;
    if (access !== 'admin') {
        return (
            <Centered title={access === 'denied' ? 'Chưa có quyền xem' : 'Không kiểm tra được quyền'}>
                {access === 'denied' ? (
                    <>
                        <p>Tài khoản {session.user.email} chưa là admin. Chạy trong Supabase SQL Editor:</p>
                        <pre className="mt-3 p-3 rounded-xl bg-surface-2 font-mono text-xs text-ink-2 whitespace-pre-wrap">
                            {`insert into dash_admins (user_id)\nselect id from auth.users where email = '${session.user.email}';`}
                        </pre>
                    </>
                ) : (
                    <p>{accessError} (Đã chạy migration_dashboard.sql chưa?)</p>
                )}
                <button onClick={() => supabase.auth.signOut()} className="mt-4 text-sm text-muted hover:text-ink">
                    Đăng xuất
                </button>
            </Centered>
        );
    }

    const product = productById(productId);

    return (
        <ProductContext.Provider value={{ product, setProduct }}>
            <div className="min-h-screen flex flex-col">
                <header className="sticky top-0 z-20 border-b border-line bg-bg/95 backdrop-blur-sm">
                    <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-2">
                        <span className="font-bold mr-2 whitespace-nowrap">
                            Cortex <span className="text-accent">Dashboard</span>
                        </span>
                        {PRODUCTS.length > 1 ? (
                            <select
                                value={product.id}
                                onChange={e => setProduct(e.target.value)}
                                className="h-8 rounded-lg bg-surface-2 border border-line px-2 text-sm"
                                aria-label="Sản phẩm"
                            >
                                {PRODUCTS.map(p => (
                                    <option key={p.id} value={p.id}>
                                        {p.name}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <span className="text-sm text-muted">· {product.name}</span>
                        )}
                        <button
                            onClick={() => supabase.auth.signOut()}
                            className="ml-auto w-9 h-9 rounded-xl flex items-center justify-center text-muted hover:text-ink hover:bg-surface-2"
                            aria-label="Đăng xuất"
                            title={session.user.email ?? ''}
                        >
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>
                    <nav className="max-w-5xl mx-auto px-4 pb-2 flex gap-1 overflow-x-auto">
                        {NAV.map(({ href, label, icon: Icon }) => (
                            <Link
                                key={href}
                                href={href}
                                className={`flex items-center gap-1.5 px-3 h-9 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                                    isActive(href, pathname) ? 'bg-accent/10 text-accent' : 'text-muted hover:text-ink hover:bg-surface-2'
                                }`}
                            >
                                <Icon className="w-4 h-4" />
                                {label}
                            </Link>
                        ))}
                    </nav>
                </header>
                <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6">{children}</main>
            </div>
        </ProductContext.Provider>
    );
}

function Centered({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-3xl bg-surface border border-line p-6 text-sm text-ink-2">
                <h1 className="text-xl font-bold text-ink mb-3">{title}</h1>
                {children}
            </div>
        </div>
    );
}

/** Supabase error messages, in Vietnamese where the cause is known. */
function authMessage(message: string): string {
    const m = message.toLowerCase();
    if (m.includes('rate limit')) {
        return 'Supabase đã chạm giới hạn gửi email (email mặc định của Supabase chỉ gửi được vài thư mỗi giờ cho cả project). Đăng nhập bằng mật khẩu, hoặc đợi khoảng 1 giờ.';
    }
    if (m.includes('invalid login credentials')) return 'Sai email hoặc mật khẩu.';
    if (m.includes('expired') || m.includes('invalid')) return 'Link đăng nhập đã hết hạn hoặc đã được dùng. Mỗi link chỉ dùng được một lần.';
    return message;
}

/** Reads an auth error Supabase left in the URL after a magic-link redirect (pure: no URL changes). */
function readRedirectError(): string {
    if (typeof window === 'undefined') return '';
    const url = new URL(window.location.href);
    const hash = new URLSearchParams(url.hash.replace(/^#/, ''));
    const description = url.searchParams.get('error_description') ?? hash.get('error_description');
    // A ?code= still present after load means this browser could not exchange it
    // (link opened in another browser, or already used).
    const leftoverCode = url.searchParams.get('code');
    if (!description && !leftoverCode) return '';
    if (description) return authMessage(description.replace(/\+/g, ' '));
    return 'Link đăng nhập không dùng được trên trình duyệt này (cần mở trên đúng trình duyệt đã bấm gửi link) hoặc đã được dùng rồi.';
}

function SignIn() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle');
    const [error, setError] = useState(readRedirectError);

    // Drop the spent ?code= / error params so a reload doesn't show the error again.
    useEffect(() => {
        if (window.location.search || window.location.hash) {
            window.history.replaceState(null, '', window.location.pathname);
        }
    }, []);

    const signInWithPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        const supabase = getSupabase();
        if (!supabase) return;
        setState('busy');
        setError('');
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
        if (error) setError(authMessage(error.message));
        setState('idle');
    };

    const sendLink = async () => {
        const supabase = getSupabase();
        if (!supabase || !email.trim()) {
            setError('Nhập email trước.');
            return;
        }
        setState('busy');
        setError('');
        const { error } = await supabase.auth.signInWithOtp({
            email: email.trim().toLowerCase(),
            options: { emailRedirectTo: window.location.origin, shouldCreateUser: false },
        });
        if (error) {
            setError(authMessage(error.message));
            setState('idle');
        } else {
            setState('sent');
        }
    };

    const field =
        'h-12 rounded-xl bg-surface-2 border border-line-strong px-3.5 text-ink placeholder-subtle focus:border-accent outline-none';

    return (
        <Centered title="Cortex Dashboard">
            {state === 'sent' ? (
                <p>
                    Đã gửi link đăng nhập tới {email}. Mở link trên <b>chính trình duyệt này</b> (link chỉ dùng được một lần, ở nơi đã yêu cầu).
                </p>
            ) : (
                <form onSubmit={signInWithPassword} className="flex flex-col gap-3">
                    <label className="flex flex-col gap-1.5">
                        <span className="font-mono text-[11px] uppercase text-subtle">Email admin</span>
                        <input type="email" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} className={field} placeholder="email@example.com" />
                    </label>
                    <label className="flex flex-col gap-1.5">
                        <span className="font-mono text-[11px] uppercase text-subtle">Mật khẩu</span>
                        <input type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className={field} />
                    </label>
                    {error && <p className="text-danger">{error}</p>}
                    <button
                        disabled={state === 'busy'}
                        className="h-12 rounded-xl bg-accent text-on-accent font-bold hover:bg-accent-strong disabled:opacity-40"
                    >
                        {state === 'busy' ? 'Đang đăng nhập…' : 'Đăng nhập'}
                    </button>
                    <button
                        type="button"
                        onClick={() => void sendLink()}
                        disabled={state === 'busy'}
                        className="text-sm text-muted hover:text-ink disabled:opacity-40"
                    >
                        Chưa có mật khẩu? Gửi link đăng nhập qua email
                    </button>
                </form>
            )}
        </Centered>
    );
}
