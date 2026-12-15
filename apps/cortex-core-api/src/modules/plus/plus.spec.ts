import { createHmac } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import type { SupabaseService } from '../supabase/supabase.service';
import { signData, signPaymentRequest, verifiedWebhook } from './payos';
import { PlusService } from './plus.service';
import { PLANS } from './plans';

// Vectors made with the official SDK (@payos/node 2.0.6, NodeCryptoProvider), key "test-key"
const KEY = 'test-key';
const hook = {
  orderCode: 100001,
  amount: 79000,
  description: 'LX100001',
  accountNumber: '12345678',
  reference: 'FT123',
  transactionDateTime: '2026-12-10 10:00:00',
  currency: 'VND',
  paymentLinkId: 'abc',
  code: '00',
  desc: 'success',
  counterAccountBankId: null,
  counterAccountName: null,
  virtualAccountName: '',
};

describe('PayOS signatures', () => {
  it('signs like the official SDK', () => {
    expect(signData(hook, KEY)).toBe(
      'b6a52b7907bf5bc43e84698c71c105239c0104f7a2fc1ca81678d1e44b7c75f2',
    );
    expect(
      signPaymentRequest(
        {
          amount: 79000,
          cancelUrl: 'https://lexica.cortexlearn.app/plus?cancelled=1',
          description: 'LX100001',
          orderCode: 100001,
          returnUrl: 'https://lexica.cortexlearn.app/plus?paid=100001',
        },
        KEY,
      ),
    ).toBe('23be6f5d092ca8f55d96f0cd676e6e9cebd4ccef1d2296b2aa42b3820f1f4f76');
  });

  it('accepts only data signed with the key', () => {
    const signature = signData(hook, KEY);
    expect(verifiedWebhook({ data: hook, signature }, KEY)?.orderCode).toBe(
      100001,
    );
    expect(verifiedWebhook({ data: hook, signature }, 'other')).toBeNull();
    expect(
      verifiedWebhook({ data: { ...hook, amount: 1 }, signature }, KEY),
    ).toBeNull();
    expect(verifiedWebhook({ data: hook }, KEY)).toBeNull();
    // A value that would shift the signed fields
    const bad = { ...hook, desc: 'x&amount=1' };
    expect(
      verifiedWebhook({ data: bad, signature: signData(bad, KEY) }, KEY),
    ).toBeNull();
  });
});

describe('Plus', () => {
  const env = {
    PAYOS_CLIENT_ID: 'cid',
    PAYOS_API_KEY: 'api',
    PAYOS_CHECKSUM_KEY: KEY,
  };
  const orders: Record<string, unknown>[] = [];
  const rpc = jest.fn((name: string, args?: Record<string, unknown>) => {
    if (name === 'lexica_founders_sold')
      return Promise.resolve({ data: 99, error: null });
    if (name === 'lexica_plus_kind')
      return Promise.resolve({
        data:
          args?.p_user === 'paid-user'
            ? 'paid'
            : args?.p_user === 'class-user'
              ? 'class'
              : null,
        error: null,
      });
    if (name === 'lexica_order_paid')
      return Promise.resolve({
        data: { ok: true, user: 'u1' },
        error: null,
      });
    return Promise.resolve({ data: null, error: null });
  });
  const anonymous = { value: false };
  const db = {
    rpc,
    auth: {
      getUser: () =>
        Promise.resolve({
          data: { user: { id: 'u1', is_anonymous: anonymous.value } },
        }),
    },
    from: () => ({
      insert: (row: Record<string, unknown>) => {
        orders.push(row);
        return {
          select: () => ({
            single: () =>
              Promise.resolve({ data: { order_code: 100007 }, error: null }),
          }),
        };
      },
      update: (row: Record<string, unknown>) => ({
        eq: () => {
          orders.push({ update: row });
          return Promise.resolve({ error: null });
        },
      }),
    }),
  };
  const supabase = {
    serviceClient: () => db,
    clientForToken: () => db,
  } as unknown as SupabaseService;
  const plus = (e: Record<string, string> = env) =>
    new PlusService(new ConfigService(e), supabase);

  const fetchMock = jest.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    orders.length = 0;
    anonymous.value = false;
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  it('is closed without PayOS keys, and shows the plans either way', async () => {
    const closed = await plus({}).offer();
    expect(closed.open).toBe(false);
    expect(closed.plans.map((p) => p.amount)).toEqual([79000, 199000, 649000]);
    const open = await plus().offer();
    expect(open.open).toBe(true);
    expect(open.plans.find((p) => p.id === 'founder')?.left).toBe(1);
    expect(open.plans.some((p) => p.id === 'test')).toBe(false);
  });

  it('makes an order and a signed PayOS link', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          code: '00',
          data: { checkoutUrl: 'https://pay.payos.vn/x', paymentLinkId: 'pl' },
        }),
    });
    const out = await plus().checkout('u1', 'token', { plan: 'm1' });
    expect(out).toEqual({
      orderCode: 100007,
      checkoutUrl: 'https://pay.payos.vn/x',
    });
    expect(orders[0]).toMatchObject({ plan: 'm1', amount: 79000, days: 31 });
    const [url, init] = fetchMock.mock.calls[0] as [
      string,
      { headers: Record<string, string>; body: string },
    ];
    expect(url).toBe('https://api-merchant.payos.vn/v2/payment-requests');
    expect(init.headers['x-client-id']).toBe('cid');
    const sent = JSON.parse(init.body) as Record<string, string | number>;
    expect(sent).toMatchObject({
      orderCode: 100007,
      amount: 79000,
      description: 'LX100007',
      returnUrl: 'https://lexica.cortexlearn.app/plus?paid=100007',
    });
    const signed = `amount=79000&cancelUrl=${sent.cancelUrl}&description=LX100007&orderCode=100007&returnUrl=${sent.returnUrl}`;
    expect(sent.signature).toBe(
      createHmac('sha256', KEY).update(signed).digest('hex'),
    );
  });

  it('refuses guests, unknown plans, and the test plan unless it is on', async () => {
    anonymous.value = true;
    await expect(plus().checkout('u1', 't', { plan: 'm1' })).rejects.toThrow(
      'Sign in',
    );
    anonymous.value = false;
    await expect(plus().checkout('u1', 't', { plan: 'free' })).rejects.toThrow(
      'Unknown plan',
    );
    await expect(plus().checkout('u1', 't', { plan: 'test' })).rejects.toThrow(
      'Unknown plan',
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('cancels the order when PayOS does not answer', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: () => Promise.resolve({ code: '20' }),
    });
    await expect(plus().checkout('u1', 't', { plan: 'y1' })).rejects.toThrow(
      'not answering',
    );
    expect(orders).toContainEqual({ update: { status: 'cancelled' } });
  });

  it('gives Plus only for a signed, successful payment', async () => {
    const p = plus();
    await expect(
      p.webhook({ data: hook, signature: 'forged' }),
    ).rejects.toThrow('Bad signature');
    expect(rpc).not.toHaveBeenCalledWith(
      'lexica_order_paid',
      expect.anything(),
    );
    await p.webhook({ data: hook, signature: signData(hook, KEY) });
    expect(rpc).toHaveBeenCalledWith('lexica_order_paid', {
      p_order: 100001,
      p_amount: 79000,
      p_reference: 'FT123',
    });
    rpc.mockClear();
    const failed = { ...hook, code: '01' };
    await p.webhook({ data: failed, signature: signData(failed, KEY) });
    expect(rpc).not.toHaveBeenCalled();
  });

  it('knows who has Plus, remembered for a while', async () => {
    const p = plus();
    expect(await p.isPlus('paid-user')).toBe(true);
    expect(await p.isPlus('free-user')).toBe(false);
    expect(await p.isPlus('class-user')).toBe(true);
    expect(await p.isPaid('class-user')).toBe(false);
    expect(await p.isPaid('paid-user')).toBe(true);
    rpc.mockClear();
    expect(await p.isPlus('paid-user')).toBe(true);
    expect(rpc).not.toHaveBeenCalled();
  });

  it('sells the prices in the plan', () => {
    expect(PLANS.m1.amount).toBe(79000);
    expect(PLANS.founder.amount).toBe(499000);
  });
});
