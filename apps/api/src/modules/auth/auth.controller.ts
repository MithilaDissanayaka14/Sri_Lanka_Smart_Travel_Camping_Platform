import { Body, Controller, HttpCode, HttpStatus, Patch, Post, Req, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { AuthTokens, UserSummary } from '@sl-travel/shared-types';
import type { Request, Response } from 'express';
import { type AuthenticatedUser, CurrentUser } from '@/common/decorators/current-user.decorator';
import { Public } from '@/common/decorators/public.decorator';
import type { AppEnv } from '@/config/env.schema';
import { AuthService, type SessionMetadata } from '@/modules/auth/auth.service';
import { ChangePasswordDto } from '@/modules/auth/dto/change-password.dto';
import { LoginDto } from '@/modules/auth/dto/login.dto';
import { RefreshTokenDto } from '@/modules/auth/dto/refresh-token.dto';
import { RegisterDto } from '@/modules/auth/dto/register.dto';

const REFRESH_COOKIE_NAME = 'sl_travel_refresh_token';

interface AuthResponsePayload {
  user: UserSummary;
  tokens: AuthTokens;
}

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService<AppEnv, true>,
  ) {}

  @Public()
  @Post('register')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: 'Register a new user account (role always USER)' })
  @ApiCreatedResponse({ description: 'Account created and session issued' })
  @ApiConflictResponse({ description: 'Email is already registered' })
  @ApiTooManyRequestsResponse({ description: 'Too many registration attempts' })
  public async register(
    @Body() dto: RegisterDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponsePayload> {
    const session = await this.authService.register(dto, this.extractMetadata(req));
    this.setRefreshCookie(res, session.refreshToken, session.refreshTokenMaxAgeMs);
    return { user: session.user, tokens: session.tokens };
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @ApiOperation({ summary: 'Authenticate with email and password' })
  @ApiOkResponse({ description: 'Authenticated and session issued' })
  @ApiUnauthorizedResponse({ description: 'Invalid email or password' })
  @ApiTooManyRequestsResponse({ description: 'Too many login attempts' })
  public async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponsePayload> {
    const session = await this.authService.login(dto, this.extractMetadata(req));
    this.setRefreshCookie(res, session.refreshToken, session.refreshTokenMaxAgeMs);
    return { user: session.user, tokens: session.tokens };
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @ApiOperation({ summary: 'Rotate refresh token and issue a fresh access token' })
  @ApiOkResponse({ description: 'Refresh token rotated and new access token issued' })
  @ApiUnauthorizedResponse({ description: 'Invalid, expired, or revoked refresh token' })
  @ApiTooManyRequestsResponse({ description: 'Too many refresh requests' })
  public async refresh(
    @Body() dto: RefreshTokenDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponsePayload> {
    const rawToken = this.extractRefreshToken(req, dto.refreshToken);
    const session = await this.authService.refresh(rawToken, this.extractMetadata(req));
    this.setRefreshCookie(res, session.refreshToken, session.refreshTokenMaxAgeMs);
    return { user: session.user, tokens: session.tokens };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout and revoke refresh token session' })
  @ApiOkResponse({ description: 'Session revoked and refresh cookie cleared' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid access token' })
  public async logout(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RefreshTokenDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ loggedOut: true }> {
    const rawToken = this.extractRefreshToken(req, dto.refreshToken);
    await this.authService.logout(user.id, rawToken);
    this.clearRefreshCookie(res);
    return { loggedOut: true };
  }

  @Patch('password')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Rotate password for the authenticated user and refresh session' })
  @ApiOkResponse({ description: 'Password updated and fresh session issued' })
  @ApiUnauthorizedResponse({ description: 'Incorrect current password or invalid token' })
  public async changePassword(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ChangePasswordDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponsePayload> {
    const session = await this.authService.changePassword(user.id, dto, this.extractMetadata(req));
    this.setRefreshCookie(res, session.refreshToken, session.refreshTokenMaxAgeMs);
    return { user: session.user, tokens: session.tokens };
  }

  private extractMetadata(req: Request): SessionMetadata {
    return {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    };
  }

  private extractRefreshToken(req: Request, bodyToken?: string): string | undefined {
    const cookies = req.cookies as Record<string, string | undefined> | undefined;
    return cookies?.[REFRESH_COOKIE_NAME] ?? bodyToken;
  }

  private setRefreshCookie(res: Response, token: string, maxAgeMs: number): void {
    const isProd = this.configService.get('NODE_ENV', { infer: true }) === 'production';
    res.cookie(REFRESH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProd,
      path: '/api/v1/auth',
      maxAge: maxAgeMs,
    });
  }

  private clearRefreshCookie(res: Response): void {
    const isProd = this.configService.get('NODE_ENV', { infer: true }) === 'production';
    res.clearCookie(REFRESH_COOKIE_NAME, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProd,
      path: '/api/v1/auth',
    });
  }
}
