import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '@sl-travel/shared-types';

export class RegisterDto {
  @ApiProperty({ example: 'kasun@example.lk' })
  @IsEmail()
  @MaxLength(255)
  public email!: string;

  @ApiProperty({ example: 'StrongPass123!', minLength: 8, maxLength: 128 })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  public password!: string;

  @ApiProperty({ example: 'Kasun Perera' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  public fullName!: string;

  @ApiPropertyOptional({ enum: [SUPPORTED_LANGUAGES.EN, SUPPORTED_LANGUAGES.SI], default: 'en' })
  @IsOptional()
  @IsIn([SUPPORTED_LANGUAGES.EN, SUPPORTED_LANGUAGES.SI])
  public preferredLanguage?: SupportedLanguage;
}
