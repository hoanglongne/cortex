import { gzipSync } from 'node:zlib';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { SyncController } from './sync.controller';
import { JSON_BODY_LIMIT, MAX_BACKUP_BYTES, SyncService } from './sync.service';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { SupabaseService } from '../supabase/supabase.service';

/**
 * The real controller, guard decorators, validation and express body parser, over HTTP,
 * with an in-memory table in place of Supabase: how a Lexica backup travels (gzip,
 * sizes) and what comes back on restore.
 */
const USER = '3f2b8c1e-9a4d-4e6f-8b7a-1c2d3e4f5a6b';
const OTHER = '9a1b2c3d-4e5f-4a6b-8c7d-0e1f2a3b4c5d';

describe('Sync over HTTP', () => {
  let app: INestApplication;
  let base = '';
  const rows = new Map<string, unknown>();

  beforeAll(async () => {
    const table = {
      upsert: (row: {
        user_id: string;
        app_source: string;
        raw_data: unknown;
        updated_at: string;
      }) => {
        rows.set(`${row.user_id}:${row.app_source}`, {
          raw_data: row.raw_data,
          updated_at: row.updated_at,
        });
        return Promise.resolve({ error: null });
      },
      select: () => table,
      eq: (col: string, val: string) => {
        filter[col] = val;
        return table;
      },
      maybeSingle: () =>
        Promise.resolve({
          data: rows.get(`${filter.user_id}:${filter.app_source}`) ?? null,
          error: null,
        }),
    };
    const filter: Record<string, string> = {};
    const client = { from: () => table };
    const supabase = {
      getClient: () => client,
      serviceClient: () => null,
      clientForToken: () => client,
    };
    const guard = {
      canActivate: (ctx: {
        switchToHttp: () => {
          getRequest: () => {
            headers: Record<string, string>;
            userId?: string;
          };
        };
      }) => {
        const req = ctx.switchToHttp().getRequest();
        const token = (req.headers.authorization ?? '').replace('Bearer ', '');
        if (token !== 'token-user') return false;
        req.userId = USER;
        return true;
      },
    };
    const mod = await Test.createTestingModule({
      controllers: [SyncController],
      providers: [
        SyncService,
        { provide: SupabaseService, useValue: supabase },
      ],
    })
      .overrideGuard(SupabaseAuthGuard)
      .useValue(guard)
      .compile();
    app = mod.createNestApplication<NestExpressApplication>({
      bodyParser: false,
    });
    (app as NestExpressApplication).useBodyParser('json', {
      limit: JSON_BODY_LIMIT,
    });
    await app.listen(0);
    base = await app.getUrl();
  });
  afterAll(() => app.close());

  /** A state of about `bytes` bytes, as a Lexica backup: many small progress entries. */
  const backup = (userId: string, bytes: number) => {
    const cardProgress: Record<string, unknown> = {};
    for (let i = 0, size = 0; size < bytes; i++) {
      const entry = {
        cardId: `v${i}`,
        state: 'gold',
        lastReviewedAt: 1796067224372 + i,
        nextReviewAt: 1796667224372,
        reviewCount: 5,
        wrongCount: 1,
        ease: 2.4,
        intervalDays: 12,
        streak: 3,
      };
      cardProgress[`v${i}`] = entry;
      size += JSON.stringify(entry).length + 8;
    }
    return {
      userId,
      appSource: 'lexica',
      data: {
        savedAt: '2026-12-02T00:00:00.000Z',
        state: { state: { cardProgress }, version: 0 },
      },
    };
  };
  /** fetch(), as the browser does it: the gzip bytes as the body. */
  const post = async (
    body: object,
    opts: { gzip?: boolean; token?: string } = {},
  ) => {
    const json = JSON.stringify(body);
    const res = await fetch(`${base}/v1/sync/backup`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${opts.token ?? 'token-user'}`,
        'Content-Type': 'application/json',
        ...(opts.gzip ? { 'Content-Encoding': 'gzip' } : {}),
      },
      body: opts.gzip ? new Uint8Array(gzipSync(json)) : json,
    });
    return {
      status: res.status,
      body: (await res.json().catch(() => ({}))) as { message?: string },
    };
  };
  const get = async (userId: string) => {
    const res = await fetch(`${base}/v1/sync/backup/${userId}/lexica`, {
      headers: { Authorization: 'Bearer token-user' },
    });
    return {
      status: res.status,
      body: (await res.json().catch(() => ({}))) as { data?: unknown },
    };
  };

  it('keeps and returns a 1.5 MB backup sent gzip-compressed (the old limit was 512 KB)', async () => {
    const body = backup(USER, 1_500_000);
    const raw = JSON.stringify(body).length;
    const zipped = gzipSync(JSON.stringify(body)).length;
    expect(raw).toBeGreaterThan(1_500_000);
    expect(zipped).toBeLessThan(raw / 3); // what actually travels

    expect((await post(body, { gzip: true })).status).toBe(201);
    const res = await get(USER);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(body.data);
  });

  it('also takes the same backup uncompressed (an old client, or a browser without CompressionStream)', async () => {
    expect((await post(backup(USER, 900_000))).status).toBe(201);
  });

  it('refuses a backup over the limit with a clear 400, and an oversized body with 413', async () => {
    const tooBig = await post(backup(USER, MAX_BACKUP_BYTES + 200_000), {
      gzip: true,
    });
    expect(tooBig.status).toBe(400);
    expect(tooBig.body.message).toMatch(/limit/);
    expect((await post(backup(USER, 4_400_000), { gzip: true })).status).toBe(
      413,
    );
  });

  it('keeps the rules: a token is needed and only your own userId is accepted', async () => {
    expect((await post(backup(USER, 1000), { token: 'nope' })).status).toBe(
      403,
    );
    expect((await post(backup(OTHER, 1000), { gzip: true })).status).toBe(403);
    expect((await get(OTHER)).status).toBe(403);
  });
});
