import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { LanguageQueryDto } from '@/common/dto/language-query.dto';

export class PopularDestinationsQueryDto extends LanguageQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  public limit?: number;
}

