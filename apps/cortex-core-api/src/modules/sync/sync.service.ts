import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import type { AppSource } from '@cortex/types';
import { SupabaseService } from '../supabase/supabase.service';

export const SYNC_APP_SOURCES = [
  'lexica',
  'solilo',
  'dialecta',
  'oratio',
  'synapse',
] as const satisfies readonly AppSource[];

export type SyncAppSource = (typeof SYNC_APP_SOURCES)[number];

/**
 * Upper bound for one app's serialized backup. A learner with 2,000 words learned
 * is about 700 KB, with the rest of Lexica's state well over 1 MB; the old 512 KB
 * made backups fail silently for anyone past ~1,200 words (issue: backup limit).
 */
export const MAX_BACKUP_BYTES = 3 * 1024 * 1024;

/**
 * Express's JSON body limit, applied to the body AFTER it is gunzipped (Lexica sends
 * its backups gzip-compressed). A little above MAX_BACKUP_BYTES for the envelope.
 */
export const JSON_BODY_LIMIT = '4mb';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type BackupRecord = {
  userId: string;
  appSource: SyncAppSource;
  data: unknown;
  updatedAt: string;
};

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);

  constructor(private readonly supabaseService: SupabaseService) {}

  /**
   * Saves a backup. A client that sends `baseSavedAt` (the `savedAt` of the backup it last
   * synced with, or null when it saw none) gets a compare-and-set: the save only lands if the
   * stored backup is still that one, else 409 and the client merges with what is there and
   * tries again (issue #298: two devices learning at once overwrote each other). A body
   * without the field is the old last-write-wins, for clients not updated yet.
   */
  async saveBackup(body: unknown, accessToken?: string): Promise<BackupRecord> {
    const { userId, appSource, data, base } = this.validateBackupBody(body);
    const updatedAt = new Date().toISOString();
    const row = {
      user_id: userId,
      app_source: appSource,
      raw_data: data,
      updated_at: updatedAt,
    };
    const client = this.client(accessToken);

    if (base === undefined) {
      const { error } = await client
        .from('app_backups')
        .upsert(row, { onConflict: 'user_id,app_source' });
      if (error) this.fail('upsert', error);
    } else if (base === null) {
      // The client saw no backup: only create one.
      const { error } = await client.from('app_backups').insert(row);
      if (error && (error as { code?: string }).code === '23505') {
        throw new ConflictException('The backup changed; merge and retry');
      }
      if (error) this.fail('insert', error);
    } else {
      const { data: updated, error } = await client
        .from('app_backups')
        .update({ raw_data: data, updated_at: updatedAt })
        .eq('user_id', userId)
        .eq('app_source', appSource)
        .eq('raw_data->>savedAt', base)
        .select('user_id');
      if (error) this.fail('update', error);
      if (!updated || (updated as unknown[]).length === 0) {
        throw new ConflictException('The backup changed; merge and retry');
      }
    }

    this.logger.log(`[Sync] Saved ${appSource} backup for ${userId}`);
    return { userId, appSource, data, updatedAt };
  }

  private fail(what: string, error: unknown): never {
    // Supabase errors are plain objects, which Nest turns into an empty 500: say what happened in the log
    const e = error as { message?: string; code?: string; hint?: string };
    this.logger.error(
      `Backup ${what} failed: ${e.message ?? 'unknown'} (code ${e.code ?? '-'}${e.hint ? `, hint: ${e.hint}` : ''})`,
    );
    throw new InternalServerErrorException('Could not save the backup');
  }

  async getBackup(
    userId: string,
    appSource: string,
    accessToken?: string,
  ): Promise<BackupRecord | null> {
    this.assertUserId(userId);
    this.assertAppSource(appSource);

    const { data, error } = await this.client(accessToken)
      .from('app_backups')
      .select('raw_data, updated_at')
      .eq('user_id', userId)
      .eq('app_source', appSource)
      .maybeSingle();
    if (error) {
      this.logger.error(
        `Backup read failed: ${error.message} (code ${error.code ?? '-'})`,
      );
      throw new InternalServerErrorException('Could not read the backup');
    }
    if (!data) return null;

    const row = data as { raw_data: unknown; updated_at: string };
    return {
      userId,
      appSource,
      data: row.raw_data,
      updatedAt: row.updated_at,
    };
  }

  private validateBackupBody(body: unknown): {
    userId: string;
    appSource: SyncAppSource;
    data: unknown;
    /** undefined: no compare-and-set (old clients). */
    base: string | null | undefined;
  } {
    if (!body || typeof body !== 'object') {
      throw new BadRequestException('Body must be a JSON object');
    }
    const { userId, appSource, data, baseSavedAt } = body as Record<
      string,
      unknown
    >;
    this.assertUserId(userId);
    this.assertAppSource(appSource);
    if (data === undefined || data === null) {
      throw new BadRequestException('`data` is required');
    }
    const size = Buffer.byteLength(JSON.stringify(data), 'utf8');
    if (size > MAX_BACKUP_BYTES) {
      throw new BadRequestException(
        `Backup is ${size} bytes; limit is ${MAX_BACKUP_BYTES}`,
      );
    }
    if (
      baseSavedAt !== undefined &&
      baseSavedAt !== null &&
      (typeof baseSavedAt !== 'string' || baseSavedAt.length > 64)
    ) {
      throw new BadRequestException('`baseSavedAt` must be a string or null');
    }
    return { userId, appSource, data, base: baseSavedAt };
  }

  private assertUserId(userId: unknown): asserts userId is string {
    if (typeof userId !== 'string' || !UUID_RE.test(userId)) {
      throw new BadRequestException('`userId` must be a UUID');
    }
  }

  private assertAppSource(
    appSource: unknown,
  ): asserts appSource is SyncAppSource {
    if (!SYNC_APP_SOURCES.includes(appSource as SyncAppSource)) {
      throw new BadRequestException(
        `\`appSource\` must be one of: ${SYNC_APP_SOURCES.join(', ')}`,
      );
    }
  }

  /**
   * The caller has been verified and is the owner of the row (the controller
   * checks it). Writes go with the caller's own token, so row-level security
   * (migration_app_backups_rls.sql) decides; a service-role key, when the
   * server has one, skips that and works the same way.
   */
  private client(accessToken?: string) {
    const client =
      this.supabaseService.serviceClient() ??
      (accessToken ? this.supabaseService.clientForToken(accessToken) : null) ??
      this.supabaseService.getClient();
    if (!client) throw new Error('Supabase client not initialized');
    return client;
  }
}
