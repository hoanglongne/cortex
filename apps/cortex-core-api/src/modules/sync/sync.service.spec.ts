import { BadRequestException, ConflictException } from '@nestjs/common';
import { MAX_BACKUP_BYTES, SyncService } from './sync.service';
import type { SupabaseService } from '../supabase/supabase.service';

const USER = '3f2b8c1e-9a4d-4e6f-8b7a-1c2d3e4f5a6b';

function makeSupabase(result: { data?: unknown; error: unknown }) {
  const query = {
    upsert: jest.fn().mockResolvedValue({ error: result.error }),
    select: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    maybeSingle: jest.fn().mockResolvedValue(result),
  };
  const from = jest.fn().mockReturnValue(query);
  const supabase = {
    getClient: () => ({ from }),
    serviceClient: () => null,
    clientForToken: () => ({ from }),
  } as unknown as SupabaseService;
  return { supabase, from, query };
}

describe('SyncService', () => {
  it('upserts one row per user + app', async () => {
    const { supabase, from, query } = makeSupabase({ error: null });
    const service = new SyncService(supabase);

    const saved = await service.saveBackup({
      userId: USER,
      appSource: 'lexica',
      data: { cards: [1, 2] },
    });

    expect(from).toHaveBeenCalledWith('app_backups');
    expect(query.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: USER,
        app_source: 'lexica',
        raw_data: { cards: [1, 2] },
      }),
      { onConflict: 'user_id,app_source' },
    );
    expect(saved).toMatchObject({ userId: USER, appSource: 'lexica' });
  });

  it.each([
    [{ appSource: 'lexica', data: {} }, 'userId'],
    [{ userId: 'not-a-uuid', appSource: 'lexica', data: {} }, 'userId'],
    [{ userId: USER, appSource: 'myspace', data: {} }, 'appSource'],
    [{ userId: USER, appSource: 'lexica' }, 'data'],
  ])('rejects invalid body %#', async (body, field) => {
    const service = new SyncService(makeSupabase({ error: null }).supabase);
    await expect(service.saveBackup(body)).rejects.toThrow(field);
  });

  it('rejects backups over the size limit', async () => {
    const service = new SyncService(makeSupabase({ error: null }).supabase);
    const data = 'x'.repeat(MAX_BACKUP_BYTES + 1);
    await expect(
      service.saveBackup({ userId: USER, appSource: 'lexica', data }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('turns a Supabase error into a clear 500 (and logs the reason)', async () => {
    const service = new SyncService(
      makeSupabase({
        error: {
          message: 'new row violates row-level security policy',
          code: '42501',
        },
      }).supabase,
    );
    await expect(
      service.saveBackup(
        { userId: USER, appSource: 'oratio', data: {} },
        'token',
      ),
    ).rejects.toThrow('Could not save the backup');
  });

  it('returns the stored backup', async () => {
    const service = new SyncService(
      makeSupabase({
        data: { raw_data: { a: 1 }, updated_at: '2026-01-01T00:00:00Z' },
        error: null,
      }).supabase,
    );
    await expect(service.getBackup(USER, 'lexica')).resolves.toEqual({
      userId: USER,
      appSource: 'lexica',
      data: { a: 1 },
      updatedAt: '2026-01-01T00:00:00Z',
    });
  });

  it('returns null when there is no backup', async () => {
    const service = new SyncService(
      makeSupabase({ data: null, error: null }).supabase,
    );
    await expect(service.getBackup(USER, 'lexica')).resolves.toBeNull();
  });
});

/**
 * Issue #298: a table that behaves like app_backups behind PostgREST (insert fails on the primary
 * key with 23505; update with filters returns the rows it changed, filtered on raw_data->>savedAt).
 */
function fakeTable() {
  const rows = new Map<
    string,
    { raw_data: { savedAt?: string }; updated_at: string }
  >();
  const key = (u: string, a: string) => `${u}:${a}`;
  const from = () => {
    const filters: Record<string, string> = {};
    let patch: Record<string, unknown> | null = null;
    const q = {
      insert: (row: {
        user_id: string;
        app_source: string;
        raw_data: { savedAt?: string };
        updated_at: string;
      }) => {
        const k = key(row.user_id, row.app_source);
        if (rows.has(k))
          return Promise.resolve({
            error: { code: '23505', message: 'duplicate key' },
          });
        rows.set(k, { raw_data: row.raw_data, updated_at: row.updated_at });
        return Promise.resolve({ error: null });
      },
      update: (p: Record<string, unknown>) => {
        patch = p;
        return q;
      },
      eq: (col: string, val: string) => {
        filters[col] = val;
        return q;
      },
      select: () => {
        const k = key(filters.user_id, filters.app_source);
        const row = rows.get(k);
        if (!row || row.raw_data.savedAt !== filters['raw_data->>savedAt'])
          return Promise.resolve({ data: [], error: null });
        rows.set(k, { ...row, ...(patch as object) } as typeof row);
        return Promise.resolve({
          data: [{ user_id: filters.user_id }],
          error: null,
        });
      },
    };
    return q;
  };
  const supabase = {
    getClient: () => ({ from }),
    serviceClient: () => null,
    clientForToken: () => ({ from }),
  } as unknown as SupabaseService;
  return { supabase, rows };
}

describe('SyncService compare-and-set (#298)', () => {
  const save = (
    service: SyncService,
    savedAt: string,
    baseSavedAt: string | null,
  ) =>
    service.saveBackup({
      userId: USER,
      appSource: 'lexica',
      data: { savedAt, state: {} },
      baseSavedAt,
    });

  it('creates the first backup only when the client saw none', async () => {
    const { supabase, rows } = fakeTable();
    const service = new SyncService(supabase);
    await save(service, 'A1', null);
    expect(rows.size).toBe(1);
    await expect(save(service, 'B1', null)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('saves on top of the backup the client last saw, and refuses a stale one', async () => {
    const { supabase, rows } = fakeTable();
    const service = new SyncService(supabase);
    await save(service, 'A1', null);
    // Device A saves on top of A1.
    await save(service, 'A2', 'A1');
    // Device B also last saw A1: its save would overwrite A2, so it is refused.
    await expect(save(service, 'B2', 'A1')).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect([...rows.values()][0].raw_data.savedAt).toBe('A2');
    // After merging with A2, B saves.
    await save(service, 'B3', 'A2');
    expect([...rows.values()][0].raw_data.savedAt).toBe('B3');
  });

  it('refuses a base that is not a string', async () => {
    const service = new SyncService(fakeTable().supabase);
    await expect(
      service.saveBackup({
        userId: USER,
        appSource: 'lexica',
        data: {},
        baseSavedAt: 5,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
