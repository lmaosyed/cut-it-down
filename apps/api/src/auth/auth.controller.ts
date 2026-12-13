import { Body, Controller, Delete, Get, Headers, HttpCode, HttpStatus, Inject, Post } from '@nestjs/common';
import { ApiNoContentResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { OpenapiTag } from '../openapi/openapi-tag.enum.js';
import { AuthService } from './auth.service.js';
import {
	AuthSuccessDto,
	AuthUserDto,
	ChangePasswordBodyDto,
	LoginBodyDto,
	SignUpBodyDto,
} from './dtos/auth.dto.js';

@Controller('/auth')
@ApiTags(OpenapiTag.ShortenedUrls)
export class AuthController {
	constructor(@Inject(AuthService) private readonly authService: AuthService) {}

	@Post('/signup')
	@ApiOkResponse({ type: AuthSuccessDto })
	signUp(@Body() body: SignUpBodyDto): Promise<AuthSuccessDto> {
		return this.authService.signUp(body.name, body.email, body.password);
	}

	@Post('/login')
	@ApiOkResponse({ type: AuthSuccessDto })
	login(@Body() body: LoginBodyDto): Promise<AuthSuccessDto> {
		return this.authService.login(body.email, body.password);
	}

	@Get('/me')
	@ApiOkResponse({ type: AuthUserDto })
	me(@Headers('authorization') authorization: string | undefined): Promise<AuthUserDto> {
		return this.authService.authenticateUserSessionOrThrow(authorization);
	}

	@Post('/logout')
	@HttpCode(HttpStatus.NO_CONTENT)
	@ApiNoContentResponse()
	logout(@Headers('authorization') authorization: string | undefined): Promise<void> {
		return this.authService.logout(authorization);
	}

	@Post('/change-password')
	@HttpCode(HttpStatus.NO_CONTENT)
	@ApiNoContentResponse()
	changePassword(
		@Headers('authorization') authorization: string | undefined,
		@Body() body: ChangePasswordBodyDto,
	): Promise<void> {
		return this.authService.changePassword(authorization, body.currentPassword, body.newPassword);
	}

	@Delete('/me')
	@HttpCode(HttpStatus.NO_CONTENT)
	@ApiNoContentResponse()
	deleteMe(@Headers('authorization') authorization: string | undefined): Promise<void> {
		return this.authService.deleteMyAccount(authorization);
	}
}
