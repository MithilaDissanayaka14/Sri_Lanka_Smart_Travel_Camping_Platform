import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { PASSWORD_POLICY_REGEX } from '@/modules/auth/dto/register.dto';

export class ChangePasswordDto {
  @ApiProperty({ minLength: 8, maxLength: 128 })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  public currentPassword!: string;

  @ApiProperty({
    minLength: 8,
    maxLength: 128,
    description: '8-128 characters, including at least one letter and one number',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  @Matches(PASSWORD_POLICY_REGEX, {
    message: 'New password must be 8-128 characters and include at least one letter and one number',
  })
  public newPassword!: string;
}
