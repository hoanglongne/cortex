import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../redis/redis.service';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { PlusService } from '../plus/plus.service';

/**
 * Free AI in Lexica is a taste, not the product: a few new AI results a day per
 * learner, and a ceiling for the whole app so the bill cannot run away. Cached
 * results never count. A paid plan will lift the per-learner numbers later.
 *
 * Who is counted:
 * - signed in (guests have an anonymous account too): the account;
 * - no account: the IP;
 * - every request also counts towards its IP, with room for several people
 *   (phone carriers put many people behind one IP), so making accounts in a
 *   loop gets little more.
 * The day starts at midnight in Vietnam.
 *
 * Lexica Plus (docs/LEXICA_PLUS_PLAN.md): more a day, counted per account only;
 * not held back by the IP or the app's ceiling, which are for free use.
 */
export const AI_KINDS = ['reading', 'sentence', 'transcribe', 'tts'] as const;
export type AiKind = (typeof AI_KINDS)[number];
export type AiLimits = Record<AiKind, number>;

/** Per learner per day. Override with LEXICA_AI_FREE, e.g. "reading=2,sentence=5". */
export const FREE_PER_DAY: AiLimits = {
  reading: 2,
  sentence: 5,
  transcribe: 10,
  tts: 20,
};

/** Per Plus learner per day: fair use, not a promise of "unlimited". Override with LEXICA_AI_PLUS. */
export const PLUS_PER_DAY: AiLimits = {
  reading: 5,
  sentence: 30,
  transcribe: 50,
  tts: 50,
};

/** Whole app per day: the most free AI can cost. Override with LEXICA_AI_DAY_CAP. */
export const APP_PER_DAY: AiLimits = {
  reading: 100,
  sentence: 200,
  transcribe: 300,
  tts: 300,
};

/** How many learners' worth one IP may use. */
export const PEOPLE_PER_IP = 5;

/** Redis gets this long to answer before the count falls back to memory. */
const REDIS_MS = 400;

/** "reading=2, tts=0" over the defaults; unknown kinds and bad numbers are ignored. */
export function parseLimits(
  text: string | undefined,
  defaults: AiLimits,
): AiLimits {
  const out = { ...defaults };
  for (const part of (text ?? '').split(',')) {
    const [k, v] = part.split('=').map((s) => s.trim());
    const n = Number(v);
    if (
      (AI_KINDS as readonly string[]).includes(k) &&
      v !== '' &&
      Number.isInteger(n) &&
      n >= 0
    )
      out[k as AiKind] = n;
  }
  return out;
}

/** The date in Vietnam (UTC+7), e.g. 2026-12-10. */
export function vnDay(now = new Date()): string {
  return new Date(now.getTime() + 7 * 3600_000).toISOString().slice(0, 10);
}

/** The bearer token of a request, or empty. */
export function bearer(header: string | string[] | undefined): string {
  const h = Array.isArray(header) ? header[0] : header;
  return h?.startsWith('Bearer ') ? h.slice(7).trim() : '';
}

/** Counts for one process: used when Redis is not there or does not answer. */
export class MemoryCounts {
  private day = '';
  private counts = new Map<string, number>();
  add(day: string, key: string, by = 1): number {
    if (day !== this.day) {
      this.day = day;
      this.counts.clear();
    }
    const n = Math.max(0, (this.counts.get(key) ?? 0) + by);
    this.counts.set(key, n);
    return n;
  }
}

/** Whose limit stopped a request: the learner's own, or one shared with others (the IP, the app, or AI switched off). */
export type LimitHit = 'learner' | 'shared';

export interface Asker {
  ip: string;
  token: string;
}

@Injectable()
export class AiQuota {
  private readonly log = new Logger(AiQuota.name);
  private readonly memory = new MemoryCounts();
  private warnedAt = 0;
  readonly free: AiLimits;
  readonly app: AiLimits;
  readonly plus: AiLimits;

  constructor(
    config: ConfigService,
    private readonly redis: RedisService,
    private readonly auth: SupabaseAuthGuard,
    private readonly plusStatus: PlusService,
  ) {
    this.plus = parseLimits(config.get<string>('LEXICA_AI_PLUS'), PLUS_PER_DAY);
    this.free = parseLimits(config.get<string>('LEXICA_AI_FREE'), FREE_PER_DAY);
    this.app = parseLimits(
      config.get<string>('LEXICA_AI_DAY_CAP'),
      APP_PER_DAY,
    );
  }

  /** Whether this asker paid for Lexica Plus (class Plus does not make new Gemini voices). */
  async isPaidAsker(asker: Asker): Promise<boolean> {
    if (!asker.token) return false;
    const user = await this.auth.userOf(asker.token);
    return Boolean(user && (await this.plusStatus.isPaid(user)));
  }

  /** True when one more AI result of this kind is allowed today; counts it. */
  async take(kind: AiKind, asker: Asker, now = new Date()): Promise<boolean> {
    return (await this.limitHit(kind, asker, now)) === null;
  }

  /** Counts one more AI result of this kind; null when it is allowed, else whose limit stopped it. */
  async limitHit(
    kind: AiKind,
    asker: Asker,
    now = new Date(),
  ): Promise<LimitHit | null> {
    const free = this.free[kind];
    if (free === 0 || this.app[kind] === 0) return 'shared';
    const day = vnDay(now);
    const user = asker.token ? await this.auth.userOf(asker.token) : null;
    if (user && (await this.plusStatus.isPlus(user)))
      return (await this.add(day, `${kind}:u:${user}`)) <= this.plus[kind]
        ? null
        : 'learner';
    const checks: [string, number][] = [
      [user ? `u:${user}` : `ip1:${asker.ip}`, free],
      [`ip:${asker.ip}`, free * PEOPLE_PER_IP],
      // Last: a learner already over their own limit does not use up the app's
      ['app', this.app[kind]],
    ];
    for (const [i, [who, max]] of checks.entries()) {
      if ((await this.add(day, `${kind}:${who}`)) <= max) continue;
      if (i === 0) return 'learner';
      // Refused for a shared limit: the learner got nothing, so give back what was just counted
      for (const [counted] of checks.slice(0, i + 1))
        await this.add(day, `${kind}:${counted}`, -1);
      this.log.warn(`${kind}: shared limit reached (${who.split(':')[0]})`);
      return 'shared';
    }
    return null;
  }

  /** Gives one result back when the AI failed after it was counted (the learner got nothing for it). */
  async refund(kind: AiKind, asker: Asker, now = new Date()): Promise<void> {
    const day = vnDay(now);
    const user = asker.token ? await this.auth.userOf(asker.token) : null;
    const keys =
      user && (await this.plusStatus.isPlus(user))
        ? [`${kind}:u:${user}`]
        : [
            `${kind}:${user ? `u:${user}` : `ip1:${asker.ip}`}`,
            `${kind}:ip:${asker.ip}`,
            `${kind}:app`,
          ];
    for (const key of keys) await this.add(day, key, -1);
  }

  private async add(day: string, key: string, by = 1): Promise<number> {
    if (this.redis.isConfigured()) {
      const k = `lexica:ai:${day}:${key}`;
      try {
        const client = this.redis.getClient();
        const n = await Promise.race([
          client.incrby(k, by),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('timeout')), REDIS_MS).unref(),
          ),
        ]);
        if (n === by) void client.expire(k, 2 * 86400).catch(() => undefined);
        return n;
      } catch (e) {
        if (Date.now() - this.warnedAt > 60_000) {
          this.warnedAt = Date.now();
          this.log.warn(`redis count failed, counting in memory: ${String(e)}`);
        }
      }
    }
    return this.memory.add(day, key, by);
  }
}
