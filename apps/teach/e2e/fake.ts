import type { Page, Route } from '@playwright/test';

/**
 * A stand-in for Supabase for Teach's screens: a signed-in teacher of one center, with a class
 * of three students (two with the app, one made by the center), a trial and some attendance.
 * Calls that change something answer "ok" and do nothing; the point is the screens.
 */
const TEACHER = '11111111-1111-4111-8111-111111111111';
const ORG = '22222222-2222-4222-8222-222222222222';
const CLASS = '33333333-3333-4333-8333-333333333333';
const KID_A = '44444444-4444-4444-8444-444444444441';
const KID_B = '44444444-4444-4444-8444-444444444442';
const KID_NEW = '44444444-4444-4444-8444-444444444443';

const day = (n: number) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const iso = (n: number) => new Date(Date.now() - n * 864e5).toISOString();
const counts = (h: number, n: number, g: number, d: number) => ({ hieu: h, nho: n, gap: g, dung: d });
const lexicaApp = (c: ReturnType<typeof counts>, lastActive: string) => ({
    metrics: { counts: c, assigned: counts(0, 0, 0, 0), words: {}, sounds: {} },
    last_active: lastActive,
    week_ago: { counts: counts(Math.max(0, c.hieu - 8), 0, 0, 0), assigned: counts(0, 0, 0, 0), words: {}, sounds: {} },
    week_first: null,
});

export const CLASS_ID = CLASS;
export const KID_NEW_ID = KID_NEW;
export const KID_A_ID = KID_A;

export const board = {
    class: { id: CLASS, name: 'IELTS tối thứ Hai', code: 'ABC234', apps: ['lexica'], settings: { lexica: { branch: 'cert', level: 'intermediate', ends_on: null, target_score: null, peers_write: false } }, leaderboard: false, leaderboard_app: null, org_id: ORG, created_at: iso(30), org: 'Trung tâm Sao Mai' },
    assignments: [{ id: 'a1', app: 'lexica', kind: 'words', title: 'Bài 1: từ về môi trường', payload: { mode: 'only', card_ids: ['v001', 'v002', 'v003'], missing_words: [] }, due_on: day(-3), created_at: iso(5), for_user: null }],
    students: [
        { user_id: KID_A, name: 'Minh Anh', joined_at: iso(20), note: null, streak: 6, last_active: day(0), inactive_days: 0, days: [day(0), day(1), day(2), day(4)], apps: { lexica: lexicaApp(counts(40, 12, 8, 3), day(0)) }, managed: false },
        { user_id: KID_B, name: 'Gia Bảo', joined_at: iso(20), note: 'hay quên từ dài', streak: 0, last_active: day(9), inactive_days: 9, days: [day(9)], apps: { lexica: lexicaApp(counts(15, 2, 1, 0), day(9)) }, managed: false },
        { user_id: KID_NEW, name: 'Bé Na', joined_at: iso(1), note: null, streak: 0, last_active: null, inactive_days: null, days: [], apps: {}, managed: true, claim_code: 'abcd2345', phone: '0912345678' },
    ],
};

const classInfo = { id: CLASS, name: board.class.name, apps: ['lexica'], settings: board.class.settings, org_id: ORG, org: 'Trung tâm Sao Mai', created_at: iso(30), leaderboard: false, leaderboard_app: null, role: 'teacher', code: 'ABC234', members: 3, assignments: board.assignments };

const answers: Record<string, unknown> = {
    classroom_whoami: { email: 'co.lan@example.com', admin: false, indie: false, orgs: [{ id: ORG, name: 'Trung tâm Sao Mai', role: 'admin', seats: 30 }], apps: [{ id: 'lexica', name: 'Lexica' }] },
    classroom_my_classes: [classInfo],
    classroom_class_board: board,
    classroom_attendance: { [CLASS]: { schedule: [{ dow: 1, start: '18:30', minutes: 90 }], sessions: [{ date: day(7), topic: 'Môi trường', cancelled: false, marks: { [KID_A]: 'present', [KID_B]: 'absent' } }, { date: day(14), topic: null, cancelled: false, marks: { [KID_A]: 'present', [KID_B]: 'late' } }] } },
    classroom_trials_list: [],
    classroom_parents: { links: {}, reports: {} },
    classroom_week_metrics: {},
    lexica_class_scores: {},
    writing_class_list: [],
    lexica_class_score_history: {},
    classroom_org_overview: { id: ORG, name: 'Trung tâm Sao Mai', seats: 30, used: 3, teachers: [], classes: [] },
};

/** Signs the browser in (the session Supabase's client reads from localStorage) and answers its calls. */
export async function signInAndFake(page: Page, supabaseHost = 'fake.supabase.test'): Promise<{ name: string; args: unknown }[]> {
    const calls: { name: string; args: unknown }[] = [];
    const session = { access_token: 'a.b.c', refresh_token: 'r', token_type: 'bearer', expires_in: 9e8, expires_at: 4102444800, user: { id: TEACHER, email: 'co.lan@example.com', aud: 'authenticated', role: 'authenticated' } };
    await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [`sb-${supabaseHost.split('.')[0]}-auth-token`, JSON.stringify(session)] as const);
    await page.route(`https://${supabaseHost}/**`, (route: Route) => {
        const url = new URL(route.request().url());
        const json = (body: unknown, status = 200) => route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
        if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
        if (url.pathname.startsWith('/auth/v1/user')) return json(session.user);
        const rpc = /\/rest\/v1\/rpc\/(\w+)/.exec(url.pathname)?.[1];
        if (rpc) {
            calls.push({ name: rpc, args: route.request().postDataJSON() });
            return json(rpc in answers ? answers[rpc] : { ok: true });
        }
        return json([]);
    });
    return calls;
}
