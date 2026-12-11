import { Injectable, NotFoundException } from '@nestjs/common';
import { Language, type User, UserRole } from '@prisma/client';
import {
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
  USER_ROLES,
  type UserSummary,
} from '@sl-travel/shared-types';
import { PrismaService } from '@/database/prisma.service';

export interface CreateUserInput {
  email: string;
  passwordHash: string;
  fullName: string;
  preferredLanguage?: SupportedLanguage;
  role?: UserRole;
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  public async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });
  }

  public async findByIdOrThrow(id: string): Promise<UserSummary> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.toUserSummary(user);
  }

  public async createUser(input: CreateUserInput): Promise<UserSummary> {
    const user = await this.prisma.user.create({
      data: {
        email: input.email.toLowerCase().trim(),
        passwordHash: input.passwordHash,
        fullName: input.fullName.trim(),
        role: input.role ?? UserRole.USER,
        preferredLanguage: input.preferredLanguage === 'si' ? Language.SI : Language.EN,
      },
    });

    return this.toUserSummary(user);
  }

  public async listUsers(): Promise<UserSummary[]> {
    const users = await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return users.map((user) => this.toUserSummary(user));
  }

  public toUserSummary(user: User): UserSummary {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role === UserRole.ADMIN ? USER_ROLES.ADMIN : USER_ROLES.USER,
      preferredLanguage:
        user.preferredLanguage === Language.SI ? SUPPORTED_LANGUAGES.SI : SUPPORTED_LANGUAGES.EN,
      isActive: user.isActive,
      createdAt: user.createdAt.toISOString(),
    };
  }
}
