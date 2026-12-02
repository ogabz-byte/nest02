import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module.js';
import { UsersModule } from './users/users.module.js';
import { PostsModule } from './posts/posts.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CacheModule } from '@nestjs/cache-manager';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { NotificationsModule } from './notifications/notifications.module.js';
import { ScheduleModule } from '@nestjs/schedule';
import { CleanupModule } from './cleanup/cleanup.module.js';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { HealthModule } from './health/health.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 20 }]),
    CacheModule.register({ isGlobal: true, ttl: 10000 }),
     EventEmitterModule.forRoot(),
     ScheduleModule.forRoot(),
    PrismaModule,
    UsersModule,
    PostsModule,
    AuthModule,
    NotificationsModule,
    CleanupModule,
    HealthModule,
  ],
  controllers: [AppController],
  providers: [AppService,     { provide: APP_GUARD, useClass: ThrottlerGuard },],
})
export class AppModule {}
