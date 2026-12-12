import { CampingCategory } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { LanguageQueryDto } from '@/common/dto/language-query.dto';

export class FeaturedCampingQueryDto extends LanguageQueryDto {
  @IsOptional()
  @IsEnum(CampingCategory)
  public category?: CampingCategory;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  public limit?: number;
}

