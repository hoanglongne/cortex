import { ConfigService } from '@nestjs/config';
import type { RedisService } from '../redis/redis.service';
import type { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import type { PlusService } from '../plus/plus.service';
import {
  AiQuota,
  APP_PER_DAY,
  bearer,
  FREE_PER_DAY,
  parseLimits,
  PEOPLE_PER_IP,
  PLUS_PER_DAY,
  vnDay,
} from './ai-quota';

const noRedis = { isConfigured: () => false } as unknown as RedisService;
const users: Record<string, string> = { good: 'user-1', other: 'user-2' };
const auth = {
  userOf: (t: string) => Promise.resolve(users[t] ?? null),
} as unknown as SupabaseAuthGuard;

const plusUsers = new Set(['plus-1']);
const plus = {
  isPlus: (u: string) => Promise.resolve(plusUsers.has(u)),
  isPaid: (u: string) => Promise.resolve(plusUsers.has(u)),
} as unknown as PlusService;

function quota(env: Record<string, string> = {}, redis = noRedis) {
  return new AiQuota(new ConfigService(env), redis, auth, plus);
}

const day = new Date('2026-12-10T05:00:00Z');

async function takeN(
  q: AiQuota,
  n: number,
  asker = { ip: '1.1.1.1', token: '' },
) {
  const out: boolean[] = [];
  for (let i = 0; i < n; i++) out.push(await q.take('sentence', asker, day));
  return out;
}

describe('AI quota', () => {
  it('reads limits from text over the defaults', () => {
    expect(parseLimits(undefined, FREE_PER_DAY)).toEqual(FREE_PER_DAY);
    expect(
      parseLimits(
        'reading=7, tts=0, bogus=3, sentence=-1, transcribe=x',
        FREE_PER_DAY,
      ),
    ).toEqual({ ...FREE_PER_DAY, reading: 7, tts: 0 });
  });

  it('starts the day at midnight in Vietnam', () => {
    expect(vnDay(new Date('2026-12-10T16:59:00Z'))).toBe('2026-12-10');
    expect(vnDay(new Date('2026-12-10T17:00:00Z'))).toBe('2026-12-11');
  });

  it('reads the bearer token', () => {
    expect(bearer('Bearer abc ')).toBe('abc');
    expect(bearer('Basic abc')).toBe('');
    expect(bearer(undefined)).toBe('');
  });

  it('gives each learner a few a day, then a fresh day', async () => {
    const q = quota();
    const free = FREE_PER_DAY.sentence;
    const run = await takeN(q, free + 1);
    expect(run.filter(Boolean)).toHaveLength(free);
    expect(run[free]).toBe(false);
    const tomorrow = new Date('2026-12-11T05:00:00Z');
    expect(
      await q.take('sentence', { ip: '1.1.1.1', token: '' }, tomorrow),
    ).toBe(true);
  });

  it('counts per account when signed in, with room for several on one IP', async () => {
    const q = quota();
    const free = FREE_PER_DAY.sentence;
    const ip = '2.2.2.2';
    expect(
      (await takeN(q, free + 1, { ip, token: 'good' })).filter(Boolean),
    ).toHaveLength(free);
    // Another account behind the same IP still has its own
    expect(await q.take('sentence', { ip, token: 'other' }, day)).toBe(true);
    // A bad token counts as no account
    expect(await q.take('sentence', { ip, token: 'forged' }, day)).toBe(true);
  });

  it('caps one IP however many accounts it makes', async () => {
    const q = quota();
    const ip = '3.3.3.3';
    let ok = 0;
    for (let i = 0; i < 40; i++) {
      users[`t${i}`] = `farm-${i}`;
      if (await q.take('sentence', { ip, token: `t${i}` }, day)) ok++;
    }
    expect(ok).toBe(FREE_PER_DAY.sentence * PEOPLE_PER_IP);
  });

  it('caps the whole app for the day', async () => {
    const q = quota({ LEXICA_AI_DAY_CAP: 'sentence=3' });
    const results: boolean[] = [];
    for (let i = 0; i < 5; i++)
      results.push(
        await q.take('sentence', { ip: `9.9.9.${i}`, token: '' }, day),
      );
    expect(results).toEqual([true, true, true, false, false]);
    expect(APP_PER_DAY.sentence).toBeGreaterThan(3);
  });

  it('says whose limit it was, and a shared one costs the learner nothing', async () => {
    const q = quota({ LEXICA_AI_DAY_CAP: 'reading=1' });
    const who = { ip: '7.1.1.1', token: '' };
    const hit = (asker = who) => q.limitHit('reading', asker, day);
    expect(await hit({ ip: '7.2.2.2', token: '' })).toBeNull();
    // More refusals than the learner has tries: still the app's limit, not theirs
    for (let i = 0; i < FREE_PER_DAY.reading + 2; i++)
      expect(await hit()).toBe('shared');

    const q2 = quota();
    for (let i = 0; i < FREE_PER_DAY.reading; i++)
      expect(await q2.limitHit('reading', who, day)).toBeNull();
    expect(await q2.limitHit('reading', who, day)).toBe('learner');
  });

  it('turns a kind off with 0', async () => {
    const q = quota({ LEXICA_AI_FREE: 'reading=0' });
    expect(await q.take('reading', { ip: '4.4.4.4', token: '' }, day)).toBe(
      false,
    );
  });

  it('counts in Redis when it is there, in memory when it does not answer', async () => {
    const store = new Map<string, number>();
    const expire = jest.fn(() => Promise.resolve(1));
    const ok = {
      isConfigured: () => true,
      getClient: () => ({
        incrby: (k: string, by: number) => {
          store.set(k, (store.get(k) ?? 0) + by);
          return Promise.resolve(store.get(k));
        },
        expire,
      }),
    } as unknown as RedisService;
    const q = quota({}, ok);
    expect(await q.take('tts', { ip: '5.5.5.5', token: '' }, day)).toBe(true);
    expect(store.get('lexica:ai:2026-12-10:tts:ip1:5.5.5.5')).toBe(1);
    expect(store.get('lexica:ai:2026-12-10:tts:app')).toBe(1);
    expect(expire).toHaveBeenCalled();

    const broken = {
      isConfigured: () => true,
      getClient: () => ({ incrby: () => Promise.reject(new Error('down')) }),
    } as unknown as RedisService;
    const q2 = quota({}, broken);
    const run = await takeN(q2, FREE_PER_DAY.sentence + 1);
    expect(run.filter(Boolean)).toHaveLength(FREE_PER_DAY.sentence);
  });

  it('gives a result back when the AI failed after it was counted', async () => {
    const q = quota({ LEXICA_AI_FREE: 'reading=2' });
    const who = { ip: '8.8.8.8', token: '' };
    expect(await q.take('reading', who, day)).toBe(true);
    await q.refund('reading', who, day);
    expect(await q.take('reading', who, day)).toBe(true);
    expect(await q.take('reading', who, day)).toBe(true);
    expect(await q.take('reading', who, day)).toBe(false);
    // Giving back never goes below none used
    const fresh = { ip: '9.9.9.9', token: '' };
    await q.refund('reading', fresh, day);
    expect(await q.take('reading', fresh, day)).toBe(true);
    expect(await q.take('reading', fresh, day)).toBe(true);
    expect(await q.take('reading', fresh, day)).toBe(false);
  });

  it('gives Plus more a day, per account, past the IP and app limits', async () => {
    users.paid = 'plus-1';
    const q = quota({ LEXICA_AI_DAY_CAP: 'sentence=1' });
    const ip = '6.6.6.6';
    // The app's ceiling is used up by someone else
    expect(await q.take('sentence', { ip: '7.7.7.7', token: '' }, day)).toBe(
      true,
    );
    let ok = 0;
    for (let i = 0; i < PLUS_PER_DAY.sentence + 3; i++)
      if (await q.take('sentence', { ip, token: 'paid' }, day)) ok++;
    expect(ok).toBe(PLUS_PER_DAY.sentence);
    expect(PLUS_PER_DAY.sentence).toBeGreaterThan(
      FREE_PER_DAY.sentence * PEOPLE_PER_IP,
    );
  });
});
