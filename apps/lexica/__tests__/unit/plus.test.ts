import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../app/lib/cortexConfig', () => ({ CORTEX_API_URL: 'http://api.test', CORTEX_HUB_URL: '' }));
const session = vi.fn().mockResolvedValue({ userId: 'u1', token: 'tok' });
vi.mock('../../app/lib/cortexAuth', () => ({
    getCortexAuth: () => session(),
    authHeaders: (a: { token: string }) => ({ Authorization: `Bearer ${a.token}` }),
}));

import { formatVnd, perMonth, startCheckout, type PlusPlan } from '../../app/lib/plus';

afterEach(() => {
    vi.unstubAllGlobals();
});

const reply = (status: number, body: unknown = {}) => vi.fn().mockResolvedValue({ ok: status >= 200 && status < 300, status, json: async () => body });
const plan = (id: PlusPlan['id'], amount: number, days: number): PlusPlan => ({ id, amount, days, name: id });

describe('Plus in the app', () => {
    it('shows prices the Vietnamese way, and a month price for longer plans', () => {
        expect(formatVnd(79000)).toBe('79.000đ');
        expect(perMonth(plan('m1', 79000, 31))).toBeNull();
        expect(perMonth(plan('m3', 199000, 92))).toBe(66000);
        expect(perMonth(plan('y1', 649000, 365))).toBe(54000);
    });

    it('opens the PayOS link, signed in with the account token', async () => {
        const fetch = reply(200, { checkoutUrl: 'https://pay.payos.vn/web/abc', orderCode: 100007 });
        vi.stubGlobal('fetch', fetch);
        expect(await startCheckout('m1')).toEqual({ url: 'https://pay.payos.vn/web/abc', order: 100007 });
        expect(fetch.mock.calls[0][1].headers).toMatchObject({ Authorization: 'Bearer tok' });
        expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ plan: 'm1' });
    });

    it('says why it could not', async () => {
        for (const [status, error] of [[403, 'signin'], [410, 'soldout'], [429, 'busy'], [503, 'closed'], [500, 'failed']] as const) {
            vi.stubGlobal('fetch', reply(status));
            expect(await startCheckout('m1')).toEqual({ error });
        }
        // Never sends the learner to a link that is not https
        vi.stubGlobal('fetch', reply(200, { checkoutUrl: 'javascript:alert(1)' }));
        expect(await startCheckout('m1')).toEqual({ error: 'failed' });
        session.mockResolvedValueOnce(null);
        expect(await startCheckout('m1')).toEqual({ error: 'signin' });
    });
});
