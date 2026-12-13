import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { BlockedUrlsModule } from '../blocked-urls/blocked-urls.module.js';
import { RateLimitModule } from '../rate-limit/rate-limit.module.js';
import { UrlStatsModule } from '../url-stats/url-stats.module.js';
import { UrlsController } from './urls.controller.js';
import { UrlsRouter } from './urls.router.js';
import { UrlsService } from './urls.service.js';

@Module({
	imports: [AuthModule, BlockedUrlsModule, RateLimitModule, UrlStatsModule],
	controllers: [UrlsController],
	providers: [UrlsService, UrlsRouter],
	exports: [UrlsService, UrlsRouter],
})
export class UrlsModule {}
