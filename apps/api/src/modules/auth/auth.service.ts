import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@prisma/client';
import type { AuthTokens, UserSummary } from '@sl-travel/shared-types';
import * as argon2 from 'argon2';
import { parseDurationToSeconds } from '@/common/utils/duration.util';
import type { AppEnv } from '@/config/env.schema';
import { PrismaService } from '@/database/prisma.service';
import type { ChangePasswordDto } from '@/modules/auth/dto/change-password.dto';
import type { LoginDto } from '@/modules/auth/dto/login.dto';
import type { RegisterDto } from '@/modules/auth/dto/register.dto';
import type { AccessTokenPayload } from '@/modules/auth/strategies/jwt.strategy';
import { UsersService } from '@/modules/users/users.service';

export interface RefreshTokenPayload {
  sub: string;
  jti: string;
  type: 'refresh';
}

export interface SessionMetadata {
  userAgent?: string;
  ipAddress?: string;
}

export interface AuthSessionResult {
  user: UserSummary;
  tokens: AuthTokens;
  refreshToken: string;
  refreshTokenMaxAgeMs: number;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService<AppEnv, true>,
  ) {}

  public async register(dto: RegisterDto, metadata: SessionMetadata): Promise<AuthSessionResult> {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await argon2.hash(dto.password, { type: argon2.argon2id });
    const user = await this.usersService.createUser({
      email: dto.email,
      passwordHash,
      fullName: dto.fullName,
      preferredLanguage: dto.preferredLanguage,
    });

    return this.issueSessionTokens(user, metadata);
  }

  public async login(dto: LoginDto, metadata: SessionMetadata): Promise<AuthSessionResult> {
    const userRecord = await this.usersService.findByEmail(dto.email);
    if (!userRecord) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!userRecord.isActive) {
      throw new ForbiddenException('Account is deactivated');
    }

    const passwordValid = await argon2.verify(userRecord.passwordHash, dto.password);
    if (!passwordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const user = this.usersService.toUserSummary(userRecord);
    return this.issueSessionTokens(user, metadata);
  }

  public async refresh(
    rawRefreshToken: string | undefined,
    metadata: SessionMetadata,
  ): Promise<AuthSessionResult> {
    if (!rawRefreshToken) {
      throw new UnauthorizedException('Refresh token is required');
    }

    const payload = await this.verifyRefreshJwt(rawRefreshToken);
    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { id: payload.jti },
    });

    if (!storedToken || storedToken.userId !== payload.sub) {
      throw new UnauthorizedException('Invalid refresh session');
    }

    if (storedToken.revokedAt !== null) {
      // Reuse of a rotated token revokes all active sessions for safety.
      await this.revokeAllUserTokens(storedToken.userId);
      throw new UnauthorizedException('Refresh token has already been revoked');
    }

    if (storedToken.expiresAt.getTime() <= Date.now()) {
      throw new UnauthorizedException('Refresh token has expired');
    }

    const tokenMatches = await argon2.verify(storedToken.tokenHash, rawRefreshToken);
    if (!tokenMatches) {
      throw new UnauthorizedException('Invalid refresh token signature');
    }

    // Atomic compare-and-revoke prevents concurrent refresh requests from minting duplicate sessions.
    const revoked = await this.prisma.refreshToken.updateMany({
      where: { id: storedToken.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    if (revoked.count !== 1) {
      await this.revokeAllUserTokens(storedToken.userId);
      throw new UnauthorizedException('Refresh token has already been revoked');
    }

    const user = await this.usersService.findByIdOrThrow(storedToken.userId);
    if (!user.isActive) {
      throw new ForbiddenException('Account is deactivated');
    }

    return this.issueSessionTokens(user, metadata);
  }

  public async logout(userId: string, rawRefreshToken?: string): Promise<void> {
    if (rawRefreshToken) {
      try {
        const payload = await this.verifyRefreshJwt(rawRefreshToken);
        if (payload.sub === userId) {
          await this.prisma.refreshToken.updateMany({
            where: { id: payload.jti, userId, revokedAt: null },
            data: { revokedAt: new Date() },
          });
          return;
        }
      } catch {
        // Fall through to revoke all user tokens if cookie was malformed/expired
      }
    }

    await this.revokeAllUserTokens(userId);
  }

  public async revokeAllUserTokens(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  public async changePassword(
    userId: string,
    dto: ChangePasswordDto,
    metadata: SessionMetadata,
  ): Promise<AuthSessionResult> {
    const userRecord = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!userRecord || !userRecord.isActive) {
      throw new UnauthorizedException('Account is deactivated or unavailable');
    }

    const matches = await argon2.verify(userRecord.passwordHash, dto.currentPassword);
    if (!matches) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException('New password must be different from the current password');
    }

    const newPasswordHash = await argon2.hash(dto.newPassword, { type: argon2.argon2id });

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { passwordHash: newPasswordHash },
      });

      await tx.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });

      if (userRecord.role === UserRole.ADMIN) {
        await tx.adminAuditLog.create({
          data: {
            id: randomUUID(),
            actorUserId: userRecord.id,
            actorEmail: userRecord.email,
            action: 'ADMIN_PASSWORD_CHANGED',
            entityType: 'USER',
            entityId: userRecord.id,
            summary: 'Administrator rotated account password and revoked prior refresh sessions',
            requestIp: metadata.ipAddress?.slice(0, 64),
            userAgent: metadata.userAgent?.slice(0, 255),
          },
        });
      }
    });

    const user = this.usersService.toUserSummary(userRecord);
    return this.issueSessionTokens(user, metadata);
  }

  private async issueSessionTokens(
    user: UserSummary,
    metadata: SessionMetadata,
  ): Promise<AuthSessionResult> {
    const accessSecret = this.configService.get('JWT_ACCESS_SECRET', { infer: true });
    const refreshSecret = this.configService.get('JWT_REFRESH_SECRET', { infer: true });
    const accessTtlSeconds = parseDurationToSeconds(
      this.configService.get('JWT_ACCESS_EXPIRES_IN', { infer: true }),
    );
    const refreshTtlSeconds = parseDurationToSeconds(
      this.configService.get('JWT_REFRESH_EXPIRES_IN', { infer: true }),
    );

    const tokenId = randomUUID();
    const accessPayload: AccessTokenPayload = {
      sub: user.id,
      email: user.email,
      role: user.role as UserRole,
      type: 'access',
    };
    const refreshPayload: RefreshTokenPayload = {
      sub: user.id,
      jti: tokenId,
      type: 'refresh',
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, {
        secret: accessSecret,
        expiresIn: accessTtlSeconds,
      }),
      this.jwtService.signAsync(refreshPayload, {
        secret: refreshSecret,
        expiresIn: refreshTtlSeconds,
      }),
    ]);

    const tokenHash = await argon2.hash(refreshToken, { type: argon2.argon2id });
    const expiresAt = new Date(Date.now() + refreshTtlSeconds * 1000);

    await this.prisma.refreshToken.create({
      data: {
        id: tokenId,
        userId: user.id,
        tokenHash,
        expiresAt,
        userAgent: metadata.userAgent?.slice(0, 512),
        ipAddress: metadata.ipAddress?.slice(0, 64),
      },
    });

    return {
      user,
      tokens: {
        accessToken,
        expiresInSeconds: accessTtlSeconds,
      },
      refreshToken,
      refreshTokenMaxAgeMs: refreshTtlSeconds * 1000,
    };
  }

  private async verifyRefreshJwt(token: string): Promise<RefreshTokenPayload> {
    try {
      const payload = await this.jwtService.verifyAsync<RefreshTokenPayload>(token, {
        secret: this.configService.get('JWT_REFRESH_SECRET', { infer: true }),
      });
      if (payload.type !== 'refresh' || !payload.jti || !payload.sub) {
        throw new UnauthorizedException('Invalid refresh token payload');
      }
      return payload;
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }
}
