'use client';

import { useState } from 'react';
import { Check, Loader2, X } from 'lucide-react';
import { getSupabase } from '../lib/supabase';
import { Button } from '../components/ui';

type Step = { name: string; ok: boolean; todo: string };

/** What to do for each answer the server gives about the GitHub token. */
const WORKFLOW_TODO: Record<string, string> = {
    'no-token': 'Vercel → Environment Variables: thêm GITHUB_DISPATCH_TOKEN (Production) rồi Redeploy.',
    'bad-token': 'Token GitHub sai hoặc hết hạn: tạo token mới (Actions: Read and write, repo cortex), dán lại vào Vercel rồi Redeploy.',
    forbidden: 'Token không có quyền Actions trên repo cortex: tạo lại với Actions: Read and write.',
    missing: 'Token không thấy workflow video.yml: kiểm tra token chọn đúng repo cortex và file đã có trên nhánh main.',
    unreachable: 'Server không gọi được GitHub, thử lại sau ít phút.',
};

async function run(): Promise<Step[]> {
    const s = getSupabase();
    if (!s) return [{ name: 'Supabase', ok: false, todo: 'Thiếu cấu hình Supabase trên trang này.' }];
    const out: Step[] = [];
    const jobs = await s.from('dash_video_jobs').select('id', { head: true, count: 'exact' });
    out.push({ name: 'Bảng dash_video_jobs', ok: !jobs.error, todo: 'Supabase → SQL Editor: dán supabase/migrations/0006_dashboard_video_jobs.sql rồi Run.' });
    const presets = await s.from('dash_video_presets').select('id', { head: true, count: 'exact' });
    out.push({ name: 'Bảng dash_video_presets (mẫu dựng)', ok: !presets.error, todo: 'Supabase → SQL Editor: dán supabase/migrations/0010_video_presets.sql (và 0011) rồi Run.' });
    const bucket = await s.storage.from('dash-video').list('', { limit: 1 });
    out.push({ name: 'Bucket dash-video', ok: !bucket.error, todo: 'Migration 0006 tạo bucket dash-video: chạy lại nó trong SQL Editor.' });
    try {
        const { data } = await s.auth.getSession();
        const res = await fetch('/api/video?check=1', { headers: data.session ? { authorization: `Bearer ${data.session.access_token}` } : {} });
        if (!res.ok)
            out.push({
                name: 'Server /api/video',
                ok: false,
                todo:
                    res.status === 404
                        ? 'Bản đang chạy chưa có /api/video: chờ Vercel deploy xong.'
                        : res.status === 403
                          ? 'Server chưa nhận ra bạn là admin: đăng nhập lại.'
                          : `Server trả lỗi ${res.status}.`,
            });
        else {
            const b = (await res.json()) as { configured: boolean; workflow?: string };
            out.push({ name: 'Token GitHub (GITHUB_DISPATCH_TOKEN)', ok: b.configured, todo: WORKFLOW_TODO['no-token'] });
            if (b.configured) out.push({ name: 'Token thấy workflow video.yml', ok: b.workflow === 'ok', todo: WORKFLOW_TODO[b.workflow ?? ''] ?? `GitHub trả: ${b.workflow}.` });
        }
    } catch {
        out.push({ name: 'Server /api/video', ok: false, todo: 'Không gọi được server.' });
    }
    return out;
}

/**
 * "Kiểm tra cài đặt": each step shows ✓ or ✗ with the one thing to do. It starts no build.
 * Not checked here: the two GitHub secrets (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY); a failed build says so in its log.
 */
export function SetupCheck() {
    const [steps, setSteps] = useState<Step[] | null>(null);
    const [busy, setBusy] = useState(false);
    const go = async () => {
        setBusy(true);
        try {
            setSteps(await run());
        } finally {
            setBusy(false);
        }
    };
    return (
        <div className="mt-3 space-y-2">
            <Button size="sm" onClick={() => void go()} disabled={busy}>
                {busy && <Loader2 className="w-4 h-4 animate-spin" />} Kiểm tra cài đặt
            </Button>
            {steps && (
                <ul className="text-sm space-y-1">
                    {steps.map(st => (
                        <li key={st.name} className="flex gap-2">
                            {st.ok ? <Check className="w-4 h-4 mt-0.5 shrink-0" aria-label="đạt" /> : <X className="w-4 h-4 mt-0.5 shrink-0 text-danger" aria-label="chưa đạt" />}
                            <span>
                                <b>{st.name}</b>
                                {!st.ok && <span className="block text-ink-2">{st.todo}</span>}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
