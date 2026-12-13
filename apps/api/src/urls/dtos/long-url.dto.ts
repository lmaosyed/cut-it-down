import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const LongUrl = z.object({ url: z.string().url().max(500) }).meta({ title: 'LongUrl' });
export type LongUrl = z.infer<typeof LongUrl>;

export class LongUrlDto extends createZodDto(LongUrl) {}

export const CustomAlias = z.string().min(1).max(64).regex(/^[^\s/]+$/u);
export type CustomAlias = z.infer<typeof CustomAlias>;

export const CreateShortUrl = LongUrl.extend({
	customAlias: CustomAlias.optional(),
	expiresAt: z.string().datetime().optional(),
}).meta({ title: 'CreateShortUrl' });
export type CreateShortUrl = z.infer<typeof CreateShortUrl>;

export class CreateShortUrlDto extends createZodDto(CreateShortUrl) {}
