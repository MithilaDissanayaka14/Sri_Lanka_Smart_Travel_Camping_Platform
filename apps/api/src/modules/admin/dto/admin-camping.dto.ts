import { ApiProperty } from '@nestjs/swagger';
import {
  CampingCategory,
  CoordinatePrecision,
  ModerationStatus,
  OperationalStatus,
  VerificationStatus,
  VisibilityStatus,
} from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { SLUG_PATTERN } from '@/modules/admin/dto/admin-destination.dto';
import { AdminPaginationQueryDto } from '@/modules/admin/dto/admin-pagination-query.dto';

export const CAMPING_SORT_FIELDS = ['updatedAt', 'createdAt', 'nameEn', 'featuredOrder'] as const;

export class AdminCampingQueryDto extends AdminPaginationQueryDto {
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(100)
  public district?: string;

  @IsOptional()
  @IsEnum(CampingCategory)
  public campingCategory?: CampingCategory;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value as unknown;
  })
  public permitRequired?: boolean;

  @IsOptional()
  @IsEnum(ModerationStatus)
  public moderationStatus?: ModerationStatus;

  @IsOptional()
  @IsEnum(OperationalStatus)
  public operationalStatus?: OperationalStatus;

  @IsOptional()
  @IsEnum(VisibilityStatus)
  public visibility?: VisibilityStatus;

  @IsOptional()
  @IsEnum(VerificationStatus)
  public verificationStatus?: VerificationStatus;

  @IsOptional()
  @IsIn(CAMPING_SORT_FIELDS)
  public sortBy?: (typeof CAMPING_SORT_FIELDS)[number];

  @IsOptional()
  @IsIn(['asc', 'desc'])
  public sortOrder?: 'asc' | 'desc';
}

export class CreateAdminCampingDto {
  @ApiProperty({ example: 'kanneliya-conservation-camp' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  @Matches(SLUG_PATTERN, {
    message: 'Slug must use lowercase letters, numbers, and single hyphens only',
  })
  public slug!: string;

  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  public nameEn!: string;

  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  public nameSi!: string;

  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  public areaEn!: string;

  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  public areaSi!: string;

  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  public districtEn!: string;

  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  public districtSi!: string;

  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(10)
  @MaxLength(360)
  public shortDescEn!: string;

  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(10)
  @MaxLength(360)
  public shortDescSi!: string;

  @IsEnum(CampingCategory)
  public campingCategory!: CampingCategory;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(180)
  public authorityName?: string | null;

  @IsBoolean()
  public permitRequired!: boolean;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(280)
  public permitSummaryEn?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(280)
  public permitSummarySi?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(5000000)
  public priceAmount?: number | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(10)
  public priceCurrency?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(200)
  public priceNoteEn?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(200)
  public priceNoteSi?: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(60, { each: true })
  public facilities?: string[];

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 7 })
  @Min(5.5)
  @Max(10.2)
  public latitude?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 7 })
  @Min(79.2)
  @Max(82.2)
  public longitude?: number | null;

  @IsOptional()
  @IsBoolean()
  public suppressExactCoords?: boolean;

  @IsOptional()
  @IsEnum(CoordinatePrecision)
  public coordinatePrecision?: CoordinatePrecision;

  @IsOptional()
  @IsEnum(ModerationStatus)
  public moderationStatus?: ModerationStatus;

  @IsOptional()
  @IsEnum(OperationalStatus)
  public operationalStatus?: OperationalStatus;

  @IsOptional()
  @IsEnum(VisibilityStatus)
  public visibility?: VisibilityStatus;

  @IsOptional()
  @IsEnum(VerificationStatus)
  public verificationStatus?: VerificationStatus;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(180)
  public sourceName?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (value === '' ? null : value))
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(500)
  public sourceUrl?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(600)
  public provenanceNotes?: string | null;

  @IsOptional()
  @IsBoolean()
  public isFeatured?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(999)
  public featuredOrder?: number;

  @IsOptional()
  @IsBoolean()
  public isMapFeatured?: boolean;
}

export class UpdateAdminCampingDto {
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  @Matches(SLUG_PATTERN)
  public slug?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  public nameEn?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  public nameSi?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  public areaEn?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  public areaSi?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  public districtEn?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  public districtSi?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(10)
  @MaxLength(360)
  public shortDescEn?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(10)
  @MaxLength(360)
  public shortDescSi?: string;

  @IsOptional()
  @IsEnum(CampingCategory)
  public campingCategory?: CampingCategory;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(180)
  public authorityName?: string | null;

  @IsOptional()
  @IsBoolean()
  public permitRequired?: boolean;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(280)
  public permitSummaryEn?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(280)
  public permitSummarySi?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(5000000)
  public priceAmount?: number | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(10)
  public priceCurrency?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(200)
  public priceNoteEn?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(200)
  public priceNoteSi?: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(60, { each: true })
  public facilities?: string[];

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 7 })
  @Min(5.5)
  @Max(10.2)
  public latitude?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 7 })
  @Min(79.2)
  @Max(82.2)
  public longitude?: number | null;

  @IsOptional()
  @IsBoolean()
  public suppressExactCoords?: boolean;

  @IsOptional()
  @IsEnum(CoordinatePrecision)
  public coordinatePrecision?: CoordinatePrecision;

  @IsOptional()
  @IsEnum(ModerationStatus)
  public moderationStatus?: ModerationStatus;

  @IsOptional()
  @IsEnum(OperationalStatus)
  public operationalStatus?: OperationalStatus;

  @IsOptional()
  @IsEnum(VisibilityStatus)
  public visibility?: VisibilityStatus;

  @IsOptional()
  @IsEnum(VerificationStatus)
  public verificationStatus?: VerificationStatus;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(180)
  public sourceName?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (value === '' ? null : value))
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(500)
  public sourceUrl?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(600)
  public provenanceNotes?: string | null;

  @IsOptional()
  @IsBoolean()
  public isFeatured?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(999)
  public featuredOrder?: number;

  @IsOptional()
  @IsBoolean()
  public isMapFeatured?: boolean;
}
