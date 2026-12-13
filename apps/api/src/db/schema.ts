import { boolean, index, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const blockedHostnames = pgTable('blocked_hostnames', {
	hostname: text('hostname').primaryKey().notNull(),
	createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// As of writing, Drizzle doesn't honor the `.using()` method for indexes (https://github.com/drizzle-team/drizzle-orm/issues/1349)
// It will just ignore it and use the default (BTREE) every time
// At some point they will fix this, and trying to create a migration will suddenly include those index changes

export const urls = pgTable('urls', {
	blocked: boolean('blocked').default(false).notNull(),
	createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
	deletedAt: timestamp('deleted_at', { withTimezone: true }),
	expiresAt: timestamp('expires_at', { withTimezone: true }),
	ownerKeyHash: text('owner_key_hash'),
	ownerPrincipalId: text('owner_principal_id'),
	shortBase64: text('short_base64').notNull().primaryKey(),
	url: text('url').notNull(),
});

export const apiKeys = pgTable(
	'api_keys',
	{
		keyHash: text('key_hash').primaryKey().notNull(),
		principalId: text('principal_id').notNull(),
		name: text('name').default('default').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		lastUsedAt: timestamp('last_used_at', { withTimezone: true }),
		revokedAt: timestamp('revoked_at', { withTimezone: true }),
	},
	(table) => ({
		principalIdIdx: index().on(table.principalId),
	}),
);

export const users = pgTable(
	'users',
	{
		id: text('id').primaryKey().notNull(),
		name: text('name').notNull(),
		email: text('email').notNull().unique(),
		passwordHash: text('password_hash').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		deletedAt: timestamp('deleted_at', { withTimezone: true }),
	},
	(table) => ({
		emailIdx: index().on(table.email),
	}),
);

export const userSessions = pgTable(
	'user_sessions',
	{
		tokenHash: text('token_hash').primaryKey().notNull(),
		userId: text('user_id')
			.references(() => users.id, { onDelete: 'cascade', onUpdate: 'cascade' })
			.notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
		revokedAt: timestamp('revoked_at', { withTimezone: true }),
	},
	(table) => ({
		userIdIdx: index().on(table.userId),
	}),
);

export const visits = pgTable(
	'visits',
	{
		id: serial('id').primaryKey().notNull(),
		timestamp: timestamp('timestamp', { withTimezone: true }).defaultNow().notNull(),
		urlShortBase64: text('url_short_base64')
			.references(() => urls.shortBase64, { onDelete: 'cascade', onUpdate: 'cascade' })
			.notNull(),
	},
	(visits) => ({
		// prettier-ignore
		urlShortBase64Idx: index().using('hash', visits.urlShortBase64),
		timestampIdx: index().on(visits.timestamp),
	}),
);
