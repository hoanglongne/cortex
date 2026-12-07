import { createClient } from '@supabase/supabase-js';

/**
 * Starts a video build on GitHub Actions (.github/workflows/video.yml) for a job the
 * dashboard already added to dash_video_jobs. Only dashboard admins (checked with their
 * own Supabase JWT); the GitHub token stays on the server.
 *
 * Env: GITHUB_DISPATCH_TOKEN (fine-grained, this repo only, Actions: read and write),
 * optional GITHUB_VIDEO_REPO (default hoanglongne/cortex) and GITHUB_VIDEO_REF (default main).
 */

export const dynamic = 'force-dynamic';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function userClient(token: string) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return null;
    return createClient(url, key, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false, autoRefreshToken: false } });
}

async function admin(req: Request) {
    const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
    const supabase = token ? userClient(token) : null;
    if (!supabase) return null;
    const { data, error } = await supabase.rpc('is_dash_admin');
    return !error && data === true ? supabase : null;
}

/** Whether the server can start builds, so the page can explain what is missing. */
export async function GET(req: Request) {
    if (!(await admin(req))) return json({ error: 'forbidden' }, 403);
    const configured = !!process.env.GITHUB_DISPATCH_TOKEN;
    if (!new URL(req.url).searchParams.has('check')) return json({ configured });
    // Setup check: can this token see the workflow? (read only: lists the workflow, starts nothing)
    const repo = process.env.GITHUB_VIDEO_REPO || 'hoanglongne/cortex';
    if (!configured) return json({ configured, workflow: 'no-token', repo });
    try {
        const res = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/video.yml`, {
            headers: { authorization: `Bearer ${process.env.GITHUB_DISPATCH_TOKEN}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28' },
            cache: 'no-store',
        });
        const workflow = res.ok ? 'ok' : res.status === 401 ? 'bad-token' : res.status === 403 ? 'forbidden' : res.status === 404 ? 'missing' : `error-${res.status}`;
        return json({ configured, workflow, repo });
    } catch {
        return json({ configured, workflow: 'unreachable', repo });
    }
}

export async function POST(req: Request) {
    const supabase = await admin(req);
    if (!supabase) return json({ error: 'forbidden' }, 403);
    const token = process.env.GITHUB_DISPATCH_TOKEN;
    if (!token) return json({ error: 'Server chưa có GITHUB_DISPATCH_TOKEN (xem tab Hướng dẫn).' }, 503);

    const { jobId } = (await req.json().catch(() => ({}))) as { jobId?: string };
    if (!jobId || !UUID.test(jobId)) return json({ error: 'jobId sai' }, 400);
    const { data: job, error } = await supabase.from('dash_video_jobs').select('id,status').eq('id', jobId).maybeSingle();
    if (error || !job) return json({ error: 'Không thấy lần dựng này' }, 404);
    if (job.status !== 'cho') return json({ error: 'Lần dựng này đã chạy rồi' }, 409);

    const repo = process.env.GITHUB_VIDEO_REPO || 'hoanglongne/cortex';
    const res = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/video.yml/dispatches`, {
        method: 'POST',
        headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', 'content-type': 'application/json' },
        body: JSON.stringify({ ref: process.env.GITHUB_VIDEO_REF || 'main', inputs: { job_id: jobId } }),
        cache: 'no-store',
    });
    if (!res.ok) {
        const detail = (await res.text()).slice(0, 300);
        const why =
            res.status === 401
                ? 'Token GitHub sai hoặc hết hạn.'
                : res.status === 403 || res.status === 404
                  ? 'Token GitHub không có quyền chạy workflow (cần Actions: Read and write) hoặc chưa có workflow video.yml trên nhánh main.'
                  : `GitHub trả lỗi ${res.status}.`;
        return json({ error: why, detail }, 502);
    }
    return json({ ok: true, actions: `https://github.com/${repo}/actions/workflows/video.yml` });
}
