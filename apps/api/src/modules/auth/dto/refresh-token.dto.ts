import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class RefreshTokenDto {
  @ApiPropertyOptional({
    description: 'Optional fallback when refresh token is not sent via HttpOnly cookie',
  })
  @IsOptional()
  @IsString()
  public refreshToken?: string;
}
