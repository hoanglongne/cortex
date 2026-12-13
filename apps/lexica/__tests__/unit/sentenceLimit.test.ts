import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../app/lib/cortexConfig', () => ({ CORTEX_API_URL: 'http://api.test', CORTEX_HUB_URL: '' }));
const capture = vi.fn();
vi.mock('../../app/lib/productAnalytics', () => ({ capture: (...a: unknown[]) => capture(...a) }));
const session = vi.fn().mockResolvedValue(null);
vi.mock('../../app/lib/cortexAuth', () => ({
    getCortexAuth: () => session(),
    authHeaders: (a: { token: string }) => ({ Authorization: `Bearer ${a.token}` }),
}));

import { checkSentence, isSentenceLimit } from '../../app/lib/content/sentenceCheck';

afterEach(() => {
    vi.unstubAllGlobals();
    capture.mockClear();
});

const reply = (status: number, body: unknown = {}) => vi.fn().mockResolvedValue({ ok: status >= 200 && status < 300, status, json: async () => body });

describe('checkSentence: daily limit', () => {
    it('429 means today\'s free checks are used up, and is measured once', async () => {
        vi.stubGlobal('fetch', reply(429));
        const r = await checkSentence('plan', 'kế hoạch', 'I plan to go.');
        expect(r && isSentenceLimit(r)).toBe(true);
        expect(capture).toHaveBeenCalledWith('limit_reached', { kind: 'sentence' });
    });

    it('other errors stay silent (null), not a limit', async () => {
        vi.stubGlobal('fetch', reply(500));
        expect(await checkSentence('plan', 'kế hoạch', 'I plan to go.')).toBeNull();
        expect(capture).not.toHaveBeenCalled();
    });

    it('a normal answer is returned as is', async () => {
        const body = { uses: true, ok: true, note: 'Tốt' };
        vi.stubGlobal('fetch', reply(200, body));
        const r = await checkSentence('plan', 'kế hoạch', 'I plan to go.');
        expect(r).toEqual(body);
        expect(r && isSentenceLimit(r)).toBe(false);
    });

    it('sends the account token, so the free checks count per learner, not per IP', async () => {
        const fetch = reply(200, { uses: true, ok: true, note: 'Tốt' });
        vi.stubGlobal('fetch', fetch);
        session.mockResolvedValueOnce({ userId: 'u1', token: 'tok' });
        await checkSentence('plan', 'kế hoạch', 'I plan to go.');
        expect(fetch.mock.calls[0][1].headers).toMatchObject({ Authorization: 'Bearer tok' });
        await checkSentence('plan', 'kế hoạch', 'I plan to go.');
        expect(fetch.mock.calls[1][1].headers).not.toHaveProperty('Authorization');
    });
});
