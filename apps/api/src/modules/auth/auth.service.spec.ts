import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Language, UserRole } from '@prisma/client';
import * as argon2 from 'argon2';
import type { AppEnv } from '@/config/env.schema';
import type { PrismaService } from '@/database/prisma.service';
import { AuthService } from '@/modules/auth/auth.service';
import type { UsersService } from '@/modules/users/users.service';

describe('AuthService', () => {
  const configValues: Record<string, string> = {
    JWT_ACCESS_SECRET: 'test-access-secret-must-be-at-least-32-chars',
    JWT_REFRESH_SECRET: 'test-refresh-secret-must-be-at-least-32-chars',
    JWT_ACCESS_EXPIRES_IN: '15m',
    JWT_REFRESH_EXPIRES_IN: '7d',
  };

  const configService = {
    get: jest.fn((key: string) => configValues[key]),
  } as unknown as ConfigService<AppEnv, true>;

  const jwtService = new JwtService({});

  const makeMocks = () => {
    const prisma = {
      refreshToken: {
        create: jest.fn().mockResolvedValue({}),
        findUnique: jest.fn(),
        update: jest.fn().mockResolvedValue({}),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
    } as unknown as PrismaService;

    const usersService = {
      findByEmail: jest.fn(),
      findByIdOrThrow: jest.fn(),
      createUser: jest.fn(),
      toUserSummary: jest.fn((u) => ({
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        role: u.role,
        preferredLanguage: u.preferredLanguage === Language.SI ? 'si' : 'en',
        isActive: u.isActive,
        createdAt: u.createdAt.toISOString(),
      })),
    } as unknown as UsersService;

    const service = new AuthService(prisma, usersService, jwtService, configService);
    return { prisma, usersService, service };
  };

  it('registers a new user with hashed password and persisted hashed refresh token', async () => {
    const { prisma, usersService, service } = makeMocks();
    (usersService.findByEmail as jest.Mock).mockResolvedValue(null);
    (usersService.createUser as jest.Mock).mockResolvedValue({
      id: 'user-1',
      email: 'nimal@example.lk',
      fullName: 'Nimal Silva',
      role: 'USER',
      preferredLanguage: 'en',
      isActive: true,
      createdAt: new Date().toISOString(),
    });

    const result = await service.register(
      {
        email: 'nimal@example.lk',
        password: 'StrongPassword123!',
        fullName: 'Nimal Silva',
      },
      { userAgent: 'jest', ipAddress: '127.0.0.1' },
    );

    expect(result.user.email).toBe('nimal@example.lk');
    expect(result.tokens.accessToken).toBeDefined();
    expect(result.refreshToken).toBeDefined();

    const createUserCall = (usersService.createUser as jest.Mock).mock.calls[0][0];
    expect(createUserCall.passwordHash).not.toBe('StrongPassword123!');
    expect(await argon2.verify(createUserCall.passwordHash, 'StrongPassword123!')).toBe(true);

    const tokenCreateCall = (prisma.refreshToken.create as jest.Mock).mock.calls[0][0];
    expect(tokenCreateCall.data.tokenHash).not.toBe(result.refreshToken);
    expect(await argon2.verify(tokenCreateCall.data.tokenHash, result.refreshToken)).toBe(true);
  });

  it('rejects duplicate registration email', async () => {
    const { usersService, service } = makeMocks();
    (usersService.findByEmail as jest.Mock).mockResolvedValue({ id: 'existing' });

    await expect(
      service.register(
        {
          email: 'dup@example.lk',
          password: 'StrongPassword123!',
          fullName: 'Duplicate User',
        },
        {},
      ),
    ).rejects.toThrow(ConflictException);
  });

  it('rejects invalid login password', async () => {
    const { usersService, service } = makeMocks();
    const passwordHash = await argon2.hash('CorrectPassword123!');
    (usersService.findByEmail as jest.Mock).mockResolvedValue({
      id: 'user-1',
      email: 'nimal@example.lk',
      passwordHash,
      fullName: 'Nimal Silva',
      role: UserRole.USER,
      preferredLanguage: Language.EN,
      isActive: true,
      createdAt: new Date(),
    });

    await expect(
      service.login({ email: 'nimal@example.lk', password: 'WrongPassword!' }, {}),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('revokes all sessions if a previously revoked refresh token is reused', async () => {
    const { prisma, service } = makeMocks();
    const rawRefreshToken = await jwtService.signAsync(
      { sub: 'user-1', jti: 'token-1', type: 'refresh' },
      { secret: configValues.JWT_REFRESH_SECRET, expiresIn: 3600 },
    );

    (prisma.refreshToken.findUnique as jest.Mock).mockResolvedValue({
      id: 'token-1',
      userId: 'user-1',
      tokenHash: 'unused',
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: new Date(Date.now() - 10_000),
    });

    await expect(service.refresh(rawRefreshToken, {})).rejects.toThrow(UnauthorizedException);
    expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
      where: { userId: 'user-1', revokedAt: null },
      data: { revokedAt: expect.any(Date) },
    });
  });
});
