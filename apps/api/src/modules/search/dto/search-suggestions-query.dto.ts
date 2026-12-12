import { Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { LanguageQueryDto } from '@/common/dto/language-query.dto';

export const SEARCH_TYPES = ['all', 'destination', 'camping_site', 'attraction'] as const;
export type SearchEntityFilter = (typeof SEARCH_TYPES)[number];

export class SearchSuggestionsQueryDto extends LanguageQueryDto {
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(100)
  public q?: string;

  @IsOptional()
  @IsIn(SEARCH_TYPES)
  public type?: SearchEntityFilter;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  public limit?: number;
}

