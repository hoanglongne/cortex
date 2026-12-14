import {
  Controller,
  Get,
  Param,
  Header,
  Post,
  Body,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { SynapseService } from './synapse.service';
import { ActionLog, SynapseScenario, StoryArc } from '@cortex/types';
import { authoredMissions, buildStaticArc } from './static-arc';
import { WORLD_BIBLES } from './world-bibles';
import { RedisService } from '../redis/redis.service';
import { vnDay } from '../lexica/ai-quota';

/** AI calls allowed in total (all callers share it: the games reach us through their own servers). */
const AI_PER_MINUTE = 30;
/** Per day, counted in Redis so a restart or a second instance does not reset it. SYNAPSE_AI_PER_DAY overrides. */
const AI_PER_DAY = 500;
/** Redis gets this long to answer before the day is counted in this process instead. */
const REDIS_MS = 400;

@Controller('synapse')
export class SynapseController {
  private readonly logger = new Logger(SynapseController.name);
  private minute = { at: 0, n: 0 };

  private memoryDay = { day: '', n: 0 };

  /** How many AI calls today, counting this one: Redis when it answers, else this process. */
  private async countToday(now: number): Promise<number> {
    const day = vnDay(new Date(now));
    if (this.redis?.isConfigured()) {
      const key = `synapse:ai:${day}`;
      try {
        const client = this.redis.getClient();
        const n = await Promise.race([
          client.incr(key),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('timeout')), REDIS_MS).unref(),
          ),
        ]);
        if (n === 1) void client.expire(key, 2 * 86400).catch(() => undefined);
        return n;
      } catch (e) {
        this.logger.warn(
          `Redis count failed, counting in memory: ${String(e)}`,
        );
      }
    }
    if (this.memoryDay.day !== day) this.memoryDay = { day, n: 0 };
    return ++this.memoryDay.n;
  }

  /** These routes are public and call a paid model: cap them so nobody can run up the bill. */
  private async spendAi(now = Date.now()) {
    const tooMany = () =>
      new HttpException('Too many requests', HttpStatus.TOO_MANY_REQUESTS);
    if (now - this.minute.at >= 60_000) this.minute = { at: now, n: 0 };
    if (this.minute.n >= AI_PER_MINUTE) throw tooMany();
    this.minute.n++;
    if ((await this.countToday(now)) > this.perDay) throw tooMany();
  }

  private readonly perDay: number;

  constructor(
    private readonly synapseService: SynapseService,
    private readonly redis?: RedisService,
  ) {
    const n = Number(process.env.SYNAPSE_AI_PER_DAY);
    this.perDay =
      Number.isInteger(n) && n >= 0 && process.env.SYNAPSE_AI_PER_DAY
        ? n
        : AI_PER_DAY;
  }

  @Post('scenario')
  async generateScenario(
    @Body()
    body: {
      sessionId: string;
      stage: number;
      loreId?: string;
      missionId?: string;
      sessionHistory?: ActionLog[];
    },
  ): Promise<SynapseScenario> {
    if (!body.sessionId || !body.stage) {
      throw new HttpException(
        'Missing sessionId or stage',
        HttpStatus.BAD_REQUEST,
      );
    }
    await this.spendAi();

    try {
      const scenario = await this.synapseService.generateScenario(
        body.sessionId,
        body.stage,
        body.sessionHistory,
        body.loreId,
        body.missionId,
      );
      return scenario;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      this.logger.error(`Error generating scenario: ${errorMessage}`);
      throw new HttpException(
        'Failed to generate scenario',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('story-arc')
  async generateStoryArc(
    @Body()
    body: {
      loreId?: string;
      missionId?: string;
      mode?: string;
    },
  ): Promise<StoryArc> {
    if (body.mode === 'ai') await this.spendAi();
    try {
      return await this.synapseService.generateStoryArc(
        body.loreId || 'cyberpunk-01',
        body.missionId,
        body.mode === 'ai' ? 'ai' : undefined,
      );
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      this.logger.error(`Error generating story arc: ${errorMessage}`);
      throw new HttpException(
        'Failed to generate story arc',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /** Missions that play with no AI (authored scenes). */
  @Get('missions')
  @Header('Cache-Control', 'public, max-age=3600')
  listMissions() {
    return authoredMissions();
  }

  /** One authored mission, for the classroom projector (Teach): the same scenes, no AI. */
  @Get('arc/:loreId/:missionId')
  @Header('Cache-Control', 'public, max-age=300')
  // eslint-disable-next-line @typescript-eslint/require-await
  async arc(
    @Param('loreId') loreId: string,
    @Param('missionId') missionId: string,
  ): Promise<StoryArc> {
    const lore = WORLD_BIBLES[loreId];
    const arc = lore ? buildStaticArc(lore, missionId) : null;
    if (!arc)
      throw new HttpException('No such authored mission', HttpStatus.NOT_FOUND);
    return arc;
  }

  /** "Ôn bằng truyện": up to three scenes for the phrases the player keeps missing. */
  @Post('review')
  // eslint-disable-next-line @typescript-eslint/require-await
  async review(
    @Body() body: { phrases?: string[]; seen?: string[] },
  ): Promise<StoryArc> {
    const phrases = Array.isArray(body.phrases)
      ? body.phrases.filter((p) => typeof p === 'string').slice(0, 12)
      : [];
    const seen = Array.isArray(body.seen)
      ? body.seen.filter((p) => typeof p === 'string').slice(0, 200)
      : [];
    const arc = this.synapseService.reviewArc(phrases, seen);
    if (!arc)
      throw new HttpException(
        'No scenes for these phrases',
        HttpStatus.NOT_FOUND,
      );
    return arc;
  }

  /** "Báo cảnh có vấn đề". */
  @Post('report')
  async report(
    @Body() body: { missionId?: string; stage?: number; note?: string },
  ): Promise<{ ok: boolean }> {
    if (!body.missionId)
      throw new HttpException('Missing missionId', HttpStatus.BAD_REQUEST);
    await this.synapseService.reportScene(
      body.missionId,
      Number(body.stage) || 0,
      String(body.note ?? ''),
    );
    return { ok: true };
  }
}
