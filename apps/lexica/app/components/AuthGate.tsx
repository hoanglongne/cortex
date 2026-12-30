'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Emblem } from './brand/Emblem';
import { buttonClass } from './ui';
import { signInWithEmail, signInWithPassword } from '../lib/auth';

interface AuthGateProps {
    /** Text mô tả tại sao cần đăng nhập */
    reason?: string;
    /** Callback khi đã gửi link (cách cũ) */
    onSent?: () => void;
    /** Trang quay lại sau khi bấm link trong email */
    redirectPath?: string;
}

/**
 * Email + password: one form signs in or creates the account. The email link
 * stays as a fallback for accounts made before passwords existed.
 */
export default function AuthGate({ reason, onSent, redirectPath = '/buddy' }: AuthGateProps) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    /** Set once sign-in failed: making a new account, the password is typed again. */
    const [repeat, setRepeat] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    const submit = async () => {
        if (!email.includes('@') || password.length < 6 || busy) return;
        setBusy(true);
        setError('');
        const r = await signInWithPassword(email, password, repeat ?? undefined);
        setBusy(false);
        if (r.ok) return; // AuthProvider picks up the session
        if ('isNew' in r) setRepeat('');
        else if ('confirm' in r) setNotice(`Đã tạo tài khoản. Mở email ${email} để xác nhận một lần, rồi đăng nhập lại ở đây.`);
        else setError(r.error);
    };

    const sendLink = async () => {
        if (!email.includes('@')) return setError('Nhập email trước đã.');
        setBusy(true);
        const { error: e } = await signInWithEmail(email, `${window.location.origin}${redirectPath}`);
        setBusy(false);
        if (e) setError(e);
        else {
            setNotice(`Đã gửi link đăng nhập tới ${email}.`);
            onSent?.();
        }
    };

    const input = 'h-12 w-full rounded-2xl border-2 border-[var(--outline)] bg-bg px-4 text-[15px] font-medium text-ink placeholder-muted focus:outline-none focus:ring-2 focus:ring-accent';
    return (
        <form
            className="lx-hard mx-auto w-full max-w-md overflow-hidden rounded-[28px] bg-surface"
            onSubmit={(e) => {
                e.preventDefault();
                void submit();
            }}
        >
            <div className="flex items-end justify-between gap-2 border-b-2 border-[var(--outline)] p-5 pb-4 text-[var(--on-block)]" style={{ background: 'var(--topic-social)' }}>
                <div className="min-w-0">
                    <h2 className="text-[32px] font-extrabold leading-none tracking-[-0.04em]">Đăng nhập</h2>
                    <p className="mt-2 text-[15px] font-medium leading-snug">{reason ?? 'Lưu tiến độ và kết nối với bạn bè.'}</p>
                </div>
                <Emblem pose="chao" className="h-24 w-24 shrink-0" />
            </div>
            <div className="flex flex-col gap-3 p-5">
                <p className="text-sm text-muted">Chưa có tài khoản thì nhập email và mật khẩu mới, app tạo luôn.</p>
                <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" aria-label="Email" className={input} />
                <input type="password" autoComplete={repeat === null ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mật khẩu (ít nhất 6 ký tự)" aria-label="Mật khẩu" className={input} />
                {repeat !== null && (
                    <>
                        <p className="text-sm text-ink-2">Chưa có tài khoản với email và mật khẩu này. Tạo tài khoản mới thì nhập lại mật khẩu. Đã có tài khoản thì kiểm tra lại mật khẩu.</p>
                        <input type="password" autoComplete="new-password" autoFocus value={repeat} onChange={(e) => setRepeat(e.target.value)} placeholder="Nhập lại mật khẩu" aria-label="Nhập lại mật khẩu" className={input} />
                        <p className="text-xs text-muted">
                            Tạo tài khoản là bạn đồng ý với{' '}
                            <a href="/terms" target="_blank" className="underline">Điều khoản</a> và{' '}
                            <a href="/privacy" target="_blank" className="underline">Chính sách riêng tư</a>.
                        </p>
                    </>
                )}
                <button type="submit" disabled={busy || !email.includes('@') || password.length < 6 || (repeat !== null && repeat.length < 6)} className={buttonClass('primary', 'lg', 'w-full')}>
                    {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null} {repeat === null ? 'Tiếp tục' : 'Tạo tài khoản'}
                </button>
                {error && <p className="text-center text-sm font-medium text-danger">{error}</p>}
                {notice && <p className="text-center text-sm font-medium text-ink">{notice}</p>}
                <button type="button" onClick={() => void sendLink()} className="flex min-h-9 items-center justify-center text-center text-sm font-bold text-ink underline underline-offset-4">
                    Quên mật khẩu? Nhận link đăng nhập
                </button>
            </div>
        </form>
    );
}
