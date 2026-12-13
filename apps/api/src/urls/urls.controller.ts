import {
	Body,
	Controller,
	Get,
	GoneException,
	Headers,
	HttpException,
	HttpCode,
	HttpStatus,
	Inject,
	NotFoundException,
	Param,
	Delete,
	Query,
	Req,
	Res,
	Post,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AuthService } from '../auth/auth.service.js';
import { ConfigService } from '../config/config.service.js';
import { OpenapiTag } from '../openapi/openapi-tag.enum.js';
import { RateLimitService } from '../rate-limit/rate-limit.service.js';
import { UrlStatsService } from '../url-stats/url-stats.service.js';
import { CreateShortUrlDto, LongUrlDto } from './dtos/long-url.dto.js';
import { OwnerUrlsDto } from './dtos/owner-url.dto.js';
import { Short } from './dtos/short.dto.js';
import { ShortenedUrlDto } from './dtos/shortened-url.dto.js';
import type { VisitShortUrlQueryDto } from './dtos/visit-short-url-query.dto.js';
import { UrlsService } from './urls.service.js';

@Controller('/')
@ApiTags(OpenapiTag.ShortenedUrls)
export class UrlsController {
	constructor(
		@Inject(AuthService) private readonly authService: AuthService,
		@Inject(ConfigService) private readonly configService: ConfigService,
		@Inject(RateLimitService) private readonly rateLimitService: RateLimitService,
		@Inject(UrlsService) private readonly urlsService: UrlsService,
		@Inject(UrlStatsService) private readonly urlStatsService: UrlStatsService,
	) {}

	@Post('/')
	@HttpCode(HttpStatus.CREATED)
	@ApiCreatedResponse({ type: ShortenedUrlDto })
	async shortenUrl(
		@Body() body: CreateShortUrlDto,
		@Headers('authorization') authorization: string | undefined,
		@Req() request: Request,
		@Res({ passthrough: true }) response: Response,
	): Promise<ShortenedUrlDto> {
		const clientIp = request.ip ?? request.socket.remoteAddress ?? 'unknown';
		const rateLimit = await this.rateLimitService.consume(
			`shorten:${clientIp}`,
			this.configService.shortenRateLimitPerMinute,
			60,
		);

		response.setHeader('X-RateLimit-Limit', this.configService.shortenRateLimitPerMinute.toString());
		response.setHeader('X-RateLimit-Remaining', rateLimit.remaining.toString());
		response.setHeader('X-RateLimit-Reset', rateLimit.resetInSeconds.toString());

		if (!rateLimit.allowed) {
			throw new HttpException('Rate limit exceeded, please retry shortly', HttpStatus.TOO_MANY_REQUESTS);
		}

		const user = authorization
			? await this.authService.authenticateUserSessionOrThrow(authorization).catch(() => undefined)
			: undefined;

		const url = await this.urlsService.shortenUrl(body.url, {
			customAlias: body.customAlias,
			expiresAt: body.expiresAt ? new Date(body.expiresAt) : undefined,
			ownerPrincipalId: user?.id,
		});

		return {
			short: url.short,
			url: decodeURI(url.url.toString()),
		};
	}

	@Get('/:short')
	@ApiOkResponse({ type: LongUrlDto })
	async visitShortUrl(
		@Param('short') rawShort: Short,
		@Query() query: VisitShortUrlQueryDto,
		@Res({ passthrough: true }) response: Response,
	): Promise<undefined | LongUrlDto> {
		const short = Short.parse(rawShort);

		const url = await this.urlsService.retrieveUrl(short);

		if (!url) {
			throw new NotFoundException("That shortened URL couldn't be found");
		}

		if (url.blocked) {
			throw new GoneException("That URL is blocked and can't be accessed");
		}

		if (query.visit !== false) {
			await this.urlStatsService.trackUrlVisit(short);

			response.redirect(308, url.longUrl.toString());
			return;
		}

		return {
			url: url.longUrl.toString(),
		};
	}

	@Get('/my/links')
	@ApiOkResponse({ type: OwnerUrlsDto })
	async listMyLinks(
		@Headers('authorization') authorization: string | undefined,
		@Query('search') search: string | undefined,
		@Query('includeDeleted') includeDeleted: string | undefined,
	): Promise<OwnerUrlsDto> {
		const user = await this.authService.authenticateUserSessionOrThrow(authorization);
		return this.urlsService.listOwnedUrls(user.id, {
			search: search?.trim() || undefined,
			includeDeleted: includeDeleted === 'true',
		});
	}

	@Delete('/my/links/:short')
	@HttpCode(HttpStatus.NO_CONTENT)
	@ApiNoContentResponse()
	async deleteMyLink(
		@Headers('authorization') authorization: string | undefined,
		@Param('short') rawShort: string,
	): Promise<void> {
		const user = await this.authService.authenticateUserSessionOrThrow(authorization);
		const short = Short.parse(rawShort);
		await this.urlsService.deleteOwnedUrl(user.id, short);
	}
}
