import { Inject, Injectable } from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import type { Db } from '../db/interfaces/db.interface.js';
import { DB_PROVIDER } from '../db/providers.js';
import type { InstanceStats } from './dtos/stats.dto.js';

@Injectable()
export class StatsService {
	constructor(@Inject(DB_PROVIDER) private readonly db: Db) {}

	private static sanitizeEstimate(value: unknown): number {
		if (typeof value !== 'number' || !Number.isFinite(value)) {
			return 0;
		}

		return Math.max(0, Math.round(value));
	}

	async getInstanceStats(): Promise<InstanceStats> {
		const [[urls], [visits]] = await Promise.all([
			this.db
				.select({
					estimate: sql`reltuples`,
				})
				.from(sql`pg_class`)
				.where(eq(sql`relname`, 'urls')),
			this.db
				.select({
					estimate: sql`reltuples`,
				})
				.from(sql`pg_class`)
				.where(eq(sql`relname`, 'visits')),
		]);

		return {
			urls: StatsService.sanitizeEstimate(urls?.estimate),
			visits: StatsService.sanitizeEstimate(visits?.estimate),
		};
	}
}
