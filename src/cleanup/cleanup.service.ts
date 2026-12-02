import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service.js';

const DRAFT_MAX_AGE_DAYS = 30;

@Injectable()
export class CleanupService {
  private readonly logger = new Logger(CleanupService.name);

  constructor(private prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT, {
    name: 'delete-old-drafts',
    timeZone: 'Africa/Lagos',
  })
  async deleteOldDrafts() {
    try {
      const cutoff = new Date(
        Date.now() - DRAFT_MAX_AGE_DAYS * 24 * 60 * 60 * 1000,
      );
      const result = await this.prisma.post.deleteMany({
        where: { published: false, createdAt: { lt: cutoff } },
      });
      this.logger.log(`Deleted ${result.count} old drafts`);
    } catch (e) {
      this.logger.error('Draft cleanup failed', e);
    }
  }
}