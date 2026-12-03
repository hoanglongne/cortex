import { createClient } from '@supabase/supabase-js';
import { ACTIVE_3PLUS, STARTED, dayN } from '../../lib/posthog-queries';
import { PRODUCTS } from '../../lib/products';
import type { LiveNumbers } from '../../lib/types';

/**
 * Live numbers from PostHog for one product. The personal API key stays on the
 * server; only dashboard admins (checked with their own Supabase JWT) get an answer.
 */

export const dynamic = 'force-dynamic';

const TTL_MS = 5 * 60_000;
const cache = new Map<string, { at: number; body: LiveNumbers }>();

const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

async function isAdmin(token: string): Promise<boolean> {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return false;
    const supabase = createClient(url, key, {
        global: { headers: { Authorization: `Bearer ${token}` } },
        auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase.rpc('is_dash_admin');
    return !error && data === true;
}

async function hogql(query: string, values: Record<string, unknown>): Promise<unknown[][]> {
    const host = (process.env.POSTHOG_HOST || 'https://us.posthog.com').replace(/\/$/, '');
    const res = await fetch(`${host}/api/projects/${encodeURIComponent(process.env.POSTHOG_PROJECT_ID!)}/query/`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.POSTHOG_PERSONAL_API_KEY}` },
        body: JSON.stringify({ query: { kind: 'HogQLQuery', query, values } }),
        cache: 'no-store',
    });
    if (!res.ok) throw new Error(`PostHog ${res.status}`);
    const body = (await res.json()) as { results?: unknown[][] };
    return body.results ?? [];
}

const num = (v: unknown) => (typeof v === 'number' ? v : Number(v) || 0);

export async function GET(req: Request) {
    const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
    if (!token || !(await isAdmin(token))) return json({ error: 'forbidden' }, 403);

    const product = new URL(req.url).searchParams.get('product') ?? '';
    if (!PRODUCTS.some(p => p.id === product)) return json({ error: 'unknown product' }, 400);

    if (!process.env.POSTHOG_PERSONAL_API_KEY || !process.env.POSTHOG_PROJECT_ID) {
        return json({ connected: false, reason: 'Chưa đặt POSTHOG_PERSONAL_API_KEY và POSTHOG_PROJECT_ID trên server.' } satisfies LiveNumbers);
    }

    const hit = cache.get(product);
    if (hit && Date.now() - hit.at < TTL_MS) return json(hit.body);

    const exclude = (process.env.POSTHOG_EXCLUDE_IDS ?? '')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
    // HogQL needs a non-empty tuple for NOT IN.
    const values = { app: product, exclude: exclude.length ? exclude : ['-'] };

    try {
        const [started, active, d1, d7] = await Promise.all([
            hogql(STARTED, values),
            hogql(ACTIVE_3PLUS, values),
            hogql(dayN(1), values),
            hogql(dayN(7), values),
        ]);
        const body: LiveNumbers = {
            connected: true,
            fetchedAt: new Date().toISOString(),
            started: num(started[0]?.[0]),
            active3plus: num(active[0]?.[0]),
            d1: { cohort: num(d1[0]?.[0]), back: num(d1[0]?.[1]) },
            d7: { cohort: num(d7[0]?.[0]), back: num(d7[0]?.[1]) },
        };
        cache.set(product, { at: Date.now(), body });
        return json(body);
    } catch (err) {
        return json({ connected: false, reason: err instanceof Error ? err.message : 'Lỗi khi gọi PostHog' } satisfies LiveNumbers);
    }
}
