import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import type { AuthedRequest } from '../auth/supabase-auth.guard';
import { PlusService } from './plus.service';

/** Lexica Plus: what is on sale, my Plus, buying it (docs/LEXICA_PLUS_PLAN.md). */
@Controller('v1/plus')
export class PlusController {
  constructor(private readonly plus: PlusService) {}

  @Get('offer')
  offer() {
    return this.plus.offer();
  }

  @Get('me')
  @UseGuards(SupabaseAuthGuard)
  me(@Req() req: AuthedRequest) {
    return this.plus.me(req.accessToken!);
  }

  @Post('checkout')
  @HttpCode(200)
  @UseGuards(SupabaseAuthGuard)
  checkout(@Req() req: AuthedRequest, @Body() body: unknown) {
    return this.plus.checkout(req.userId!, req.accessToken!, body);
  }

  /** Called by PayOS, not by the app. */
  @Post('payos/webhook')
  @HttpCode(200)
  webhook(@Body() body: unknown) {
    return this.plus.webhook(body);
  }
}
