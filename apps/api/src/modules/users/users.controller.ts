import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import type { UserSummary } from '@sl-travel/shared-types';
import { type AuthenticatedUser, CurrentUser } from '@/common/decorators/current-user.decorator';
import { Roles } from '@/common/decorators/roles.decorator';
import { UsersService } from '@/modules/users/users.service';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get the currently authenticated user profile' })
  public async getProfile(@CurrentUser() user: AuthenticatedUser): Promise<UserSummary> {
    return this.usersService.findByIdOrThrow(user.id);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List registered users (Admin only)' })
  public async listUsers(): Promise<UserSummary[]> {
    return this.usersService.listUsers();
  }
}
