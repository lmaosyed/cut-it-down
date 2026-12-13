import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const AuthUserSchema = z
	.object({
		id: z.string(),
		name: z.string(),
		email: z.string().email(),
		createdAt: z.string().datetime(),
	})
	.meta({ title: 'AuthUser' });
export type AuthUserSchema = z.infer<typeof AuthUserSchema>;

export class AuthUserDto extends createZodDto(AuthUserSchema) {}

export const AuthSuccessSchema = z
	.object({
		token: z.string(),
		user: AuthUserSchema,
	})
	.meta({ title: 'AuthSuccess' });
export type AuthSuccessSchema = z.infer<typeof AuthSuccessSchema>;

export class AuthSuccessDto extends createZodDto(AuthSuccessSchema) {}

export const SignUpBodySchema = z
	.object({
		name: z.string().trim().min(1).max(80),
		email: z.string().trim().email(),
		password: z.string().min(1).max(256),
	})
	.meta({ title: 'SignUpBody' });
export type SignUpBodySchema = z.infer<typeof SignUpBodySchema>;

export class SignUpBodyDto extends createZodDto(SignUpBodySchema) {}

export const LoginBodySchema = z
	.object({
		email: z.string().trim().email(),
		password: z.string().min(1).max(256),
	})
	.meta({ title: 'LoginBody' });
export type LoginBodySchema = z.infer<typeof LoginBodySchema>;

export class LoginBodyDto extends createZodDto(LoginBodySchema) {}

export const ChangePasswordBodySchema = z
	.object({
		currentPassword: z.string().min(1).max(256),
		newPassword: z.string().min(1).max(256),
	})
	.meta({ title: 'ChangePasswordBody' });
export type ChangePasswordBodySchema = z.infer<typeof ChangePasswordBodySchema>;

export class ChangePasswordBodyDto extends createZodDto(ChangePasswordBodySchema) {}
