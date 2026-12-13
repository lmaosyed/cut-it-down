import { Inject, Injectable } from '@nestjs/common';
import type { RedisClientType } from 'redis';
import { REDIS_PROVIDER } from '../redis/providers.js';

type RateLimitResult = {
	allowed: boolean;
	remaining: number;
	resetInSeconds: number;
};

@Injectable()
export class RateLimitService {
	constructor(@Inject(REDIS_PROVIDER) private readonly redis: RedisClientType) {}

	async consume(key: string, limit: number, windowSeconds: number): Promise<RateLimitResult> {
		const namespacedKey = `rate-limit:${key}`;
		const current = await this.redis.incr(namespacedKey);

		if (current === 1) {
			await this.redis.expire(namespacedKey, windowSeconds);
		}

		const ttl = await this.redis.ttl(namespacedKey);
		const resetInSeconds = ttl > 0 ? ttl : windowSeconds;

		return {
			allowed: current <= limit,
			remaining: Math.max(0, limit - current),
			resetInSeconds,
		};
	}
}
