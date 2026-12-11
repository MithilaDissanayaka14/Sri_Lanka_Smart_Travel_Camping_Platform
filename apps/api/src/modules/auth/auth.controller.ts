import { Body, Controller, HttpCode, HttpStatus, Post, Req, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { AuthTokens, UserSummary } from '@sl-travel/shared-types';
import type { Request, Response } from 'express';
import { type AuthenticatedUser, CurrentUser } from '@/common/decorators/current-user.decorator';
import { Public } from '@/common/decorators/public.decorator';
import type { AppEnv } from '@/config/env.schema';
import { AuthService, type SessionMetadata } from '@/modules/auth/auth.service';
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
  @ApiOperation({ summary: 'Register a new user account' })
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
  @ApiOperation({ summary: 'Authenticate with email and password' })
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
  @ApiOperation({ summary: 'Rotate refresh token and issue a fresh access token' })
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
