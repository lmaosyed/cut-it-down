import { sample } from '@jonahsnider/util';
import {
	BadRequestException,
	ConflictException,
	Inject,
	Injectable,
	InternalServerErrorException,
	NotFoundException,
	UnprocessableEntityException,
} from '@nestjs/common';
import { and, desc, eq, ilike, isNotNull, isNull, sql } from 'drizzle-orm';
import { DatabaseError } from 'pg';
import { BlockedUrlsService } from '../blocked-urls/blocked-urls.service.js';
import { ConfigService } from '../config/config.service.js';
import { Schema } from '../db/index.js';
import type { Db } from '../db/interfaces/db.interface.js';
import { DB_PROVIDER } from '../db/providers.js';
import type { OwnerUrl, OwnerUrlsQuery, UpdateOwnedUrl } from './dtos/owner-url.dto.js';
import { Short } from './dtos/short.dto.js';
import type { ShortenedUrlData } from './interfaces/shortened-url.interface.js';
import type { Base64 } from './interfaces/urls.interface.js';
import type { VisitUrlData } from './interfaces/visit-url-data.interface.js';

type ShortenUrlOptions = {
	customAlias?: string;
	expiresAt?: Date;
	ownerKeyHash?: string;
	ownerPrincipalId?: string;
};

@Injectable()
export class UrlsService {
	/** Maximum number of attempts to generate a unique ID. */
	private static readonly MAX_SHORT_ID_GENERATION_ATTEMPTS = 10;

	static toBase64(value: string): Base64 {
		return Buffer.from(value).toString('base64') as Base64;
	}

	static fromBase64(value: string): string {
		return Buffer.from(value, 'base64').toString();
	}

	constructor(
		@Inject(BlockedUrlsService) private readonly blockedUrlsService: BlockedUrlsService,
		@Inject(ConfigService) private readonly configService: ConfigService,
		@Inject(DB_PROVIDER) private readonly db: Db,
	) {}

	/**
	 * Retrieve a shortened URL.
	 *
	 * @param id - The ID of the shortened URL to visit
	 *
	 * @returns The long URL and whether it was blocked
	 */
	async retrieveUrl(id: Short): Promise<VisitUrlData | undefined> {
		const encodedId = UrlsService.toBase64(id);

		const [shortenedUrl] = await this.db
			.select({
				url: Schema.urls.url,
				blocked: Schema.urls.blocked,
				deletedAt: Schema.urls.deletedAt,
				expiresAt: Schema.urls.expiresAt,
			})
			.from(Schema.urls)
			.where(eq(Schema.urls.shortBase64, encodedId));

		if (!shortenedUrl) {
			return undefined;
		}

		if (shortenedUrl.deletedAt || (shortenedUrl.expiresAt && shortenedUrl.expiresAt <= new Date())) {
			return undefined;
		}

		if (await this.blockedUrlsService.isUrlBlocked(new URL(shortenedUrl.url))) {
			if (!shortenedUrl.blocked) {
				// The URL hostname is blocked, but the entry in the database isn't
				// So, we should update the entry in the DB to mark it as blocked
				await this.db.update(Schema.urls).set({ blocked: true }).where(eq(Schema.urls.shortBase64, encodedId));
			}

			return {
				longUrl: undefined,
				blocked: true,
			};
		}

		return {
			longUrl: shortenedUrl.url,
			blocked: false,
		};
	}

	/**
	 * Shorten a long URL.
	 *
	 * @param url - The long URL to shorten
	 *
	 * @returns The ID of the shortened URL
	 */
	async shortenUrl(url: string, options: ShortenUrlOptions = {}): Promise<ShortenedUrlData> {
		if (options.expiresAt && options.expiresAt <= new Date()) {
			throw new BadRequestException('expiresAt must be in the future');
		}

		const resolvedExpiresAt = options.expiresAt ?? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

		const urlObject = new URL(url);
		const matches = this.blockedUrlsService.matchesCaptchaPhishHeuristic(urlObject);

		if (await this.blockedUrlsService.isUrlBlocked(urlObject)) {
			if (!matches) {
				throw new UnprocessableEntityException('That URL hostname is blocked');
			}
		}

		let attempts = 0;
		let created = false;
		let id: Short = (options.customAlias ? Short.parse(options.customAlias) : '') as Short;

		if (options.customAlias) {
			id = Short.parse(options.customAlias);
		}

		do {
			if (attempts++ > UrlsService.MAX_SHORT_ID_GENERATION_ATTEMPTS) {
				throw new InternalServerErrorException(
					'Unable to generate a unique short ID within the max number of attempts',
				);
			}

			if (!options.customAlias) {
				id = this.generateShortId();
			}

			const shortBase64 = UrlsService.toBase64(id);

			try {
				if (options.ownerPrincipalId) {
					try {
						if (options.ownerKeyHash) {
							await this.db.execute(sql`
								insert into urls (blocked, created_at, expires_at, owner_key_hash, owner_principal_id, short_base64, url)
								values (${matches}, ${new Date()}, ${resolvedExpiresAt}, ${options.ownerKeyHash}, ${options.ownerPrincipalId}, ${shortBase64}, ${url})
							`);
						} else {
							await this.db.execute(sql`
								insert into urls (blocked, created_at, expires_at, owner_principal_id, short_base64, url)
								values (${matches}, ${new Date()}, ${resolvedExpiresAt}, ${options.ownerPrincipalId}, ${shortBase64}, ${url})
							`);
						}
						created = true;
						continue;
					} catch (ownerInsertError) {
						const ownerDbError =
							ownerInsertError instanceof DatabaseError ? ownerInsertError : (ownerInsertError as { cause?: unknown })?.cause;
						const ownerMessage = ownerInsertError instanceof Error ? ownerInsertError.message : '';

						// Local compatibility: if owner columns are missing, insert without ownership metadata.
						if (
							(ownerDbError instanceof DatabaseError &&
								ownerDbError.code === '42703' &&
								ownerDbError.message.includes('owner_principal_id')) ||
							ownerMessage.includes('owner_principal_id')
						) {
							await this.db.execute(sql`
								insert into urls (blocked, created_at, expires_at, short_base64, url)
								values (${matches}, ${new Date()}, ${resolvedExpiresAt}, ${shortBase64}, ${url})
							`);
							created = true;
							continue;
						}

						throw ownerInsertError;
					}
				}

				await this.db.execute(sql`
					insert into urls (blocked, created_at, expires_at, short_base64, url)
					values (${matches}, ${new Date()}, ${resolvedExpiresAt}, ${shortBase64}, ${url})
				`);
				created = true;
			} catch (error) {
				const dbError = error instanceof DatabaseError ? error : (error as { cause?: unknown })?.cause;

				if (dbError instanceof DatabaseError && dbError.code === '23505') {
					if (options.customAlias) {
						throw new ConflictException('That custom alias is already taken');
					}

					// Ignore the expected potential duplicate ID errors
				} else {
					throw error;
				}
			}
		} while (!created && !options.customAlias);

		if (!created) {
			throw new InternalServerErrorException('Failed to create shortened URL');
		}

		return {
			short: id,
			url: new URL(id, this.configService.websiteUrl),
		};
	}

	async listOwnedUrls(ownerPrincipalId: string, options: Partial<OwnerUrlsQuery> = {}): Promise<OwnerUrl[]> {
		const conditions = [eq(Schema.urls.ownerPrincipalId, ownerPrincipalId)];

		if (options.includeDeleted) {
			// include both active and deleted rows
		} else {
			conditions.push(isNull(Schema.urls.deletedAt));
		}

		if (options.search) {
			conditions.push(ilike(Schema.urls.url, `%${options.search}%`));
		}

		const rows = await this.db
			.select({
				shortBase64: Schema.urls.shortBase64,
				url: Schema.urls.url,
				createdAt: Schema.urls.createdAt,
				expiresAt: Schema.urls.expiresAt,
				deletedAt: Schema.urls.deletedAt,
				blocked: Schema.urls.blocked,
			})
			.from(Schema.urls)
			.where(and(...conditions))
			.orderBy(desc(Schema.urls.createdAt));

		return rows.map((row) => ({
			short: Short.parse(UrlsService.fromBase64(row.shortBase64)),
			url: row.url.toString(),
			createdAt: row.createdAt.toISOString(),
			expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
			deletedAt: row.deletedAt ? row.deletedAt.toISOString() : null,
			blocked: row.blocked,
		}));
	}

	async updateOwnedUrl(ownerPrincipalId: string, short: Short, updates: UpdateOwnedUrl): Promise<OwnerUrl> {
		const shortBase64 = UrlsService.toBase64(short);

		const [current] = await this.db
			.select({
				shortBase64: Schema.urls.shortBase64,
				url: Schema.urls.url,
				createdAt: Schema.urls.createdAt,
				expiresAt: Schema.urls.expiresAt,
				blocked: Schema.urls.blocked,
			})
			.from(Schema.urls)
			.where(
				and(
					eq(Schema.urls.shortBase64, shortBase64),
					eq(Schema.urls.ownerPrincipalId, ownerPrincipalId),
					isNull(Schema.urls.deletedAt),
				),
			);

		if (!current) {
			throw new NotFoundException('Owned shortened URL not found');
		}

		const nextExpiresAt =
			updates.expiresAt === undefined ? current.expiresAt : updates.expiresAt === null ? null : new Date(updates.expiresAt);

		if (nextExpiresAt && nextExpiresAt <= new Date()) {
			throw new BadRequestException('expiresAt must be in the future');
		}

		const nextUrl = updates.url ?? current.url;
		const urlObject = new URL(nextUrl);
		const matches = this.blockedUrlsService.matchesCaptchaPhishHeuristic(urlObject);

		if (await this.blockedUrlsService.isUrlBlocked(urlObject)) {
			if (!matches) {
				throw new UnprocessableEntityException('That URL hostname is blocked');
			}
		}

		const [updated] = await this.db
			.update(Schema.urls)
			.set({
				url: nextUrl,
				expiresAt: nextExpiresAt,
				blocked: matches,
			})
			.where(
				and(
					eq(Schema.urls.shortBase64, shortBase64),
					eq(Schema.urls.ownerPrincipalId, ownerPrincipalId),
					isNull(Schema.urls.deletedAt),
				),
			)
			.returning({
				shortBase64: Schema.urls.shortBase64,
				url: Schema.urls.url,
				createdAt: Schema.urls.createdAt,
				expiresAt: Schema.urls.expiresAt,
				blocked: Schema.urls.blocked,
			});

		if (!updated) {
			throw new NotFoundException('Owned shortened URL not found');
		}

		return {
			short: Short.parse(UrlsService.fromBase64(updated.shortBase64)),
			url: updated.url.toString(),
			createdAt: updated.createdAt.toISOString(),
			expiresAt: updated.expiresAt ? updated.expiresAt.toISOString() : null,
			deletedAt: null,
			blocked: updated.blocked,
		};
	}

	async deleteOwnedUrl(ownerPrincipalId: string, short: Short): Promise<void> {
		const shortBase64 = UrlsService.toBase64(short);
		const deletedAt = new Date();
		const [deleted] = await this.db
			.update(Schema.urls)
			.set({ deletedAt })
			.where(
				and(
					eq(Schema.urls.shortBase64, shortBase64),
					eq(Schema.urls.ownerPrincipalId, ownerPrincipalId),
					isNull(Schema.urls.deletedAt),
				),
			)
			.returning({
				shortBase64: Schema.urls.shortBase64,
			});

		if (!deleted) {
			throw new NotFoundException('Owned shortened URL not found');
		}
	}

	async restoreOwnedUrl(ownerPrincipalId: string, short: Short): Promise<OwnerUrl> {
		const shortBase64 = UrlsService.toBase64(short);

		const [restored] = await this.db
			.update(Schema.urls)
			.set({ deletedAt: null })
			.where(
				and(
					eq(Schema.urls.shortBase64, shortBase64),
					eq(Schema.urls.ownerPrincipalId, ownerPrincipalId),
					isNotNull(Schema.urls.deletedAt),
				),
			)
			.returning({
				shortBase64: Schema.urls.shortBase64,
				url: Schema.urls.url,
				createdAt: Schema.urls.createdAt,
				expiresAt: Schema.urls.expiresAt,
				deletedAt: Schema.urls.deletedAt,
				blocked: Schema.urls.blocked,
			});

		if (!restored) {
			throw new NotFoundException('Owned deleted URL not found');
		}

		return {
			short: Short.parse(UrlsService.fromBase64(restored.shortBase64)),
			url: restored.url.toString(),
			createdAt: restored.createdAt.toISOString(),
			expiresAt: restored.expiresAt ? restored.expiresAt.toISOString() : null,
			deletedAt: restored.deletedAt ? restored.deletedAt.toISOString() : null,
			blocked: restored.blocked,
		};
	}

	/**
	 * Generate a short ID.
	 * Not guaranteed to be unique.
	 *
	 * @returns A short ID
	 */
	private generateShortId(): Short {
		let shortId = '';

		for (let i = 0; i < this.configService.shortenedLength; i++) {
			shortId += sample(this.configService.characters);
		}

		return shortId as Short;
	}
}
