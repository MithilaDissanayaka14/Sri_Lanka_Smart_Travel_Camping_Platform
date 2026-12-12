import { Type } from 'class-transformer';
import { IsIn, IsInt, IsNumber, IsOptional, Max, Min } from 'class-validator';
import { LanguageQueryDto } from '@/common/dto/language-query.dto';

export const MAP_CATEGORIES = ['all', 'destination', 'camping_site', 'attraction'] as const;
export type MapCategoryFilter = (typeof MAP_CATEGORIES)[number];

export class MapPreviewQueryDto extends LanguageQueryDto {
  @IsOptional()
  @IsIn(MAP_CATEGORIES)
  public category?: MapCategoryFilter;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(15)
  public limit?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  public minLat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  public maxLat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  public minLng?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  public maxLng?: number;
}

