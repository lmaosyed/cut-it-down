import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { Inject, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { Schema } from '../db/index.js';
import type { Db } from '../db/interfaces/db.interface.js';
import { DB_PROVIDER } from '../db/providers.js';

export type AuthUser = {
	id: string;
	name: string;
	email: string;
	createdAt: string;
};

type StoredPassword = {
	salt: string;
	hash: string;
};

@Injectable()
export class AuthService {
	private static readonly USER_SESSION_TTL_DAYS = 30;

	constructor(@Inject(DB_PROVIDER) private readonly db: Db) {}

	private toAuthUser(user: typeof Schema.users.$inferSelect): AuthUser {
		return {
			id: user.id,
			name: user.name,
			email: user.email,
			createdAt: user.createdAt.toISOString(),
		};
	}

	private generateId(prefix: string): string {
		return `${prefix}_${randomBytes(16).toString('hex')}`;
	}

	private serializePassword(password: string): string {
		const salt = randomBytes(16).toString('hex');
		const hash = scryptSync(password, salt, 64).toString('hex');
		return JSON.stringify({ salt, hash } satisfies StoredPassword);
	}

	private validatePassword(password: string, stored: string): boolean {
		try {
			const parsed = JSON.parse(stored) as StoredPassword;
			const currentHash = scryptSync(password, parsed.salt, 64).toString('hex');
			return timingSafeEqual(Buffer.from(currentHash, 'hex'), Buffer.from(parsed.hash, 'hex'));
		} catch {
			return false;
		}
	}

	private issueSessionToken(): string {
		return `ctd_session_${randomBytes(32).toString('base64url')}`;
	}

	private hashSessionToken(token: string): string {
		return createHash('sha256').update(token).digest('hex');
	}

	private parseBearerToken(header: string | undefined): string | undefined {
		if (!header) {
			return undefined;
		}
		const [scheme, value] = header.split(' ');
		if (!scheme || !value || scheme.toLowerCase() !== 'bearer') {
			return undefined;
		}
		return value.trim();
	}

	async signUp(name: string, email: string, password: string): Promise<{ token: string; user: AuthUser }> {
		const normalizedEmail = email.trim().toLowerCase();
		const trimmedName = name.trim();
		const trimmedPassword = password.trim();

		if (!trimmedName || !normalizedEmail || !trimmedPassword) {
			throw new UnauthorizedException('Name, email, and password are required');
		}

		const [existing] = await this.db
			.select()
			.from(Schema.users)
			.where(and(eq(Schema.users.email, normalizedEmail), isNull(Schema.users.deletedAt)));

		if (existing) {
			throw new UnauthorizedException('An account with this email already exists');
		}

		const id = this.generateId('user');
		const passwordHash = this.serializePassword(trimmedPassword);
		const now = new Date();
		const expiresAt = new Date(now.getTime() + AuthService.USER_SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
		const rawToken = this.issueSessionToken();
		const tokenHash = this.hashSessionToken(rawToken);

		await this.db.transaction(async (tx) => {
			await tx.insert(Schema.users).values({
				id,
				name: trimmedName,
				email: normalizedEmail,
				passwordHash,
				createdAt: now,
			});

			await tx.insert(Schema.userSessions).values({
				tokenHash,
				userId: id,
				createdAt: now,
				expiresAt,
			});
		});

		const [created] = await this.db.select().from(Schema.users).where(eq(Schema.users.id, id));
		if (!created) {
			throw new NotFoundException('Created user not found');
		}

		return {
			token: rawToken,
			user: this.toAuthUser(created),
		};
	}

	async login(email: string, password: string): Promise<{ token: string; user: AuthUser }> {
		const normalizedEmail = email.trim().toLowerCase();
		const [user] = await this.db
			.select()
			.from(Schema.users)
			.where(and(eq(Schema.users.email, normalizedEmail), isNull(Schema.users.deletedAt)));

		if (!user || !this.validatePassword(password, user.passwordHash)) {
			throw new UnauthorizedException('Wrong email or password');
		}

		const now = new Date();
		const expiresAt = new Date(now.getTime() + AuthService.USER_SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
		const rawToken = this.issueSessionToken();
		const tokenHash = this.hashSessionToken(rawToken);

		await this.db.insert(Schema.userSessions).values({
			tokenHash,
			userId: user.id,
			createdAt: now,
			expiresAt,
		});

		return {
			token: rawToken,
			user: this.toAuthUser(user),
		};
	}

	async authenticateUserSessionOrThrow(authorizationHeader: string | undefined): Promise<AuthUser> {
		const rawToken = this.parseBearerToken(authorizationHeader);
		if (!rawToken) {
			throw new UnauthorizedException('Login required');
		}

		const tokenHash = this.hashSessionToken(rawToken);
		const [session] = await this.db
			.select()
			.from(Schema.userSessions)
			.where(
				and(
					eq(Schema.userSessions.tokenHash, tokenHash),
					isNull(Schema.userSessions.revokedAt),
					gt(Schema.userSessions.expiresAt, new Date()),
				),
			);

		if (!session) {
			throw new UnauthorizedException('Session expired. Please log in again');
		}

		const [user] = await this.db
			.select()
			.from(Schema.users)
			.where(and(eq(Schema.users.id, session.userId), isNull(Schema.users.deletedAt)));

		if (!user) {
			throw new UnauthorizedException('User account no longer exists');
		}

		return this.toAuthUser(user);
	}

	async logout(authorizationHeader: string | undefined): Promise<void> {
		const rawToken = this.parseBearerToken(authorizationHeader);
		if (!rawToken) {
			return;
		}
		const tokenHash = this.hashSessionToken(rawToken);
		await this.db
			.update(Schema.userSessions)
			.set({ revokedAt: new Date() })
			.where(eq(Schema.userSessions.tokenHash, tokenHash));
	}

	async changePassword(authorizationHeader: string | undefined, currentPassword: string, newPassword: string): Promise<void> {
		const user = await this.authenticateUserSessionOrThrow(authorizationHeader);
		const [dbUser] = await this.db.select().from(Schema.users).where(eq(Schema.users.id, user.id));
		if (!dbUser) {
			throw new UnauthorizedException('User not found');
		}
		if (!this.validatePassword(currentPassword, dbUser.passwordHash)) {
			throw new UnauthorizedException('Current password is incorrect');
		}
		await this.db
			.update(Schema.users)
			.set({ passwordHash: this.serializePassword(newPassword.trim()) })
			.where(eq(Schema.users.id, user.id));
	}

	async deleteMyAccount(authorizationHeader: string | undefined): Promise<void> {
		const user = await this.authenticateUserSessionOrThrow(authorizationHeader);
		const now = new Date();
		await this.db.transaction(async (tx) => {
			await tx.update(Schema.users).set({ deletedAt: now }).where(eq(Schema.users.id, user.id));
			await tx
				.update(Schema.userSessions)
				.set({ revokedAt: now })
				.where(and(eq(Schema.userSessions.userId, user.id), isNull(Schema.userSessions.revokedAt)));
		});
	}
}
