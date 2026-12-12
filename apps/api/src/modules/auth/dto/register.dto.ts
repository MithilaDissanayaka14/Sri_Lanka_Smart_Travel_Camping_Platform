import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '@sl-travel/shared-types';

export const PASSWORD_POLICY_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,128}$/;

export class RegisterDto {
  @ApiProperty({ example: 'kasun@example.lk' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  @MaxLength(255)
  public email!: string;

  @ApiProperty({
    example: 'StrongPass123!',
    minLength: 8,
    maxLength: 128,
    description: '8-128 characters, including at least one letter and one number',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  @Matches(PASSWORD_POLICY_REGEX, {
    message: 'Password must be 8-128 characters and include at least one letter and one number',
  })
  public password!: string;

  @ApiProperty({ example: 'Kasun Perera', minLength: 2, maxLength: 120 })
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  public fullName!: string;

  @ApiPropertyOptional({ enum: [SUPPORTED_LANGUAGES.EN, SUPPORTED_LANGUAGES.SI], default: 'en' })
  @IsOptional()
  @IsIn([SUPPORTED_LANGUAGES.EN, SUPPORTED_LANGUAGES.SI])
  public preferredLanguage?: SupportedLanguage;
}
