import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ActionsModule } from './modules/actions/actions.module';
import { SupabaseModule } from './modules/supabase/supabase.module';
import { RedisModule } from './modules/redis/redis.module';
import { EventsModule } from './modules/events/events.module';
import { SharedModule } from './modules/shared/shared.module';
import { LinguisticsModule } from './modules/linguistics/linguistics.module';
import { SynapseModule } from './modules/synapse/synapse.module';
import { HealthModule } from './modules/health/health.module';
import { SyncModule } from './modules/sync/sync.module';
import { AuthModule } from './modules/auth/auth.module';
import { StudioModule } from './modules/studio/studio.module';
import { PushModule } from './modules/push/push.module';
import { StatsModule } from './modules/stats/stats.module';
import { LexicaModule } from './modules/lexica/lexica.module';
import { PlusModule } from './modules/plus/plus.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    SupabaseModule,
    AuthModule,
    RedisModule,
    EventsModule,
    SharedModule,
    LinguisticsModule,
    ActionsModule,
    SynapseModule,
    HealthModule,
    SyncModule,
    StudioModule,
    PushModule,
    StatsModule,
    LexicaModule,
    PlusModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
