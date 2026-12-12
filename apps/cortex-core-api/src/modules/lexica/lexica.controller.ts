import { Body, Controller, Get, Post, Query, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { LexicaService } from './lexica.service';
import { bearer, type Asker } from './ai-quota';

/**
 * Public Lexica AI endpoints (no login needed to learn). New results are a
 * free taste, a few a day per learner (see ai-quota.ts); cached results do not
 * count. The learner's token, when sent, counts them per account.
 */
@Controller('v1/lexica')
export class LexicaController {
  constructor(private readonly lexica: LexicaService) {}

  @Post('reading')
  reading(@Body() body: unknown, @Req() req: Request) {
    return this.lexica.reading(body, who(req));
  }

  @Post('sentence')
  sentence(@Body() body: unknown, @Req() req: Request) {
    return this.lexica.sentence(body, who(req));
  }

  @Post('transcribe')
  transcribe(@Body() body: unknown, @Req() req: Request) {
    return this.lexica.transcribe(body, who(req));
  }

  @Get('tts')
  async tts(
    @Query() query: Record<string, unknown>,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const wav = await this.lexica.tts(query, who(req));
    res.set({
      'Content-Type': 'audio/wav',
      'Cache-Control': 'public, max-age=31536000, immutable',
    });
    res.send(wav);
  }
}

function who(req: Request): Asker {
  // req.ip honours `trust proxy` (app.setup.ts); the raw X-Forwarded-For header is
  // client-controlled, so it is not read here.
  return {
    ip: req.ip || 'unknown',
    token: bearer(req.headers.authorization),
  };
}
