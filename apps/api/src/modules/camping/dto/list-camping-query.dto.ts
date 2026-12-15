import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { CampingCategory, VerificationStatus } from '@prisma/client';
import { LanguageQueryDto } from '@/common/dto/language-query.dto';
import type { CampingSort } from '@sl-travel/shared-types';

const arrayValue = ({ value }: { value: unknown }) => (Array.isArray(value) ? value : [value]);
export class ListCampingQueryDto extends LanguageQueryDto {
  @ApiPropertyOptional({ maxLength: 120 })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().normalize('NFC') : value,
  )
  @IsString()
  @MaxLength(120)
  q?: string;

  @ApiPropertyOptional({
    type: [String],
    description: 'Exact public district catalogue values; OR',
  })
  @IsOptional()
  @Transform(arrayValue)
  @IsArray()
  @ArrayMaxSize(25)
  @ArrayUnique()
  @IsString({ each: true })
  @MaxLength(100, { each: true })
  district?: string[];

  @ApiPropertyOptional({ enum: CampingCategory, isArray: true })
  @IsOptional()
  @Transform(arrayValue)
  @IsArray()
  @ArrayMaxSize(4)
  @ArrayUnique()
  @IsEnum(CampingCategory, { each: true })
  type?: CampingCategory[];

  @ApiPropertyOptional({
    type: [String],
    description: 'Exact public facility values; all required (AND)',
  })
  @IsOptional()
  @Transform(arrayValue)
  @IsArray()
  @ArrayMaxSize(20)
  @ArrayUnique()
  @IsString({ each: true })
  @MaxLength(200, { each: true })
  facility?: string[];

  @ApiPropertyOptional({ enum: VerificationStatus, isArray: true })
  @IsOptional()
  @Transform(arrayValue)
  @IsArray()
  @ArrayMaxSize(5)
  @ArrayUnique()
  @IsEnum(VerificationStatus, { each: true })
  status?: VerificationStatus[];

  @ApiPropertyOptional({ enum: ['name-asc', 'name-desc', 'updated'], default: 'name-asc' })
  @IsOptional()
  @IsIn(['name-asc', 'name-desc', 'updated'])
  sort?: CampingSort;
  @ApiPropertyOptional({ default: 1, minimum: 1, maximum: 500 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  page?: number;
  @ApiPropertyOptional({ default: 12, minimum: 1, maximum: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;
}
