import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { Short } from './short.dto.js';

export const OwnerUrl = z
	.object({
		short: Short,
		url: z.string().url(),
		createdAt: z.string().datetime(),
		expiresAt: z.string().datetime().nullable(),
		deletedAt: z.string().datetime().nullable(),
		blocked: z.boolean(),
	})
	.meta({ title: 'OwnerUrl' });
export type OwnerUrl = z.infer<typeof OwnerUrl>;

export class OwnerUrlDto extends createZodDto(OwnerUrl) {}

export const OwnerUrls = z.array(OwnerUrl).meta({ title: 'OwnerUrls' });
export type OwnerUrls = z.infer<typeof OwnerUrls>;

export class OwnerUrlsDto extends createZodDto(OwnerUrls) {}

export const UpdateOwnedUrl = z
	.object({
		url: z.string().url().max(500).optional(),
		expiresAt: z.string().datetime().nullable().optional(),
	})
	.refine((value) => value.url !== undefined || value.expiresAt !== undefined, {
		message: 'At least one field must be provided',
	})
	.meta({ title: 'UpdateOwnedUrl' });
export type UpdateOwnedUrl = z.infer<typeof UpdateOwnedUrl>;

export class UpdateOwnedUrlDto extends createZodDto(UpdateOwnedUrl) {}

export const OwnerUrlsQuery = z
	.object({
		search: z.string().trim().min(1).optional(),
		includeDeleted: z.stringbool().optional().default(false),
	})
	.meta({ title: 'OwnerUrlsQuery' });
export type OwnerUrlsQuery = z.infer<typeof OwnerUrlsQuery>;

export class OwnerUrlsQueryDto extends createZodDto(OwnerUrlsQuery) {}
