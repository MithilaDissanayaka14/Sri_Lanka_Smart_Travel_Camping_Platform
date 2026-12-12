import { ApiProperty } from '@nestjs/swagger';
import {
  CoordinatePrecision,
  DestinationKind,
  ModerationStatus,
  OperationalStatus,
  VerificationStatus,
  VisibilityStatus,
} from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { AdminPaginationQueryDto } from '@/modules/admin/dto/admin-pagination-query.dto';

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const DESTINATION_SORT_FIELDS = [
  'updatedAt',
  'createdAt',
  'nameEn',
  'featuredOrder',
] as const;

export class AdminDestinationQueryDto extends AdminPaginationQueryDto {
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(100)
  public district?: string;

  @IsOptional()
  @IsUUID()
  public categoryId?: string;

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
  @IsIn(DESTINATION_SORT_FIELDS)
  public sortBy?: (typeof DESTINATION_SORT_FIELDS)[number];

  @IsOptional()
  @IsIn(['asc', 'desc'])
  public sortOrder?: 'asc' | 'desc';
}

export class CreateAdminDestinationDto {
  @ApiProperty({ example: 'pidurangala-rock' })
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

  @ApiProperty({ example: 'Pidurangala Rock' })
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  public nameEn!: string;

  @ApiProperty({ example: 'පිදුරංගල පර්වතය' })
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  public nameSi!: string;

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

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(100)
  public provinceEn?: string | null;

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

  @IsEnum(DestinationKind)
  public kind!: DestinationKind;

  @IsOptional()
  @IsUUID()
  public categoryId?: string | null;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 7 })
  @Min(5.5)
  @Max(10.2)
  public latitude!: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 7 })
  @Min(79.2)
  @Max(82.2)
  public longitude!: number;

  @IsOptional()
  @IsEnum(CoordinatePrecision)
  public coordinatePrecision?: CoordinatePrecision;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(280)
  public visitingGuidanceEn?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(280)
  public visitingGuidanceSi?: string | null;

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

export class UpdateAdminDestinationDto {
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  @Matches(SLUG_PATTERN, {
    message: 'Slug must use lowercase letters, numbers, and single hyphens only',
  })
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
  @MaxLength(100)
  public provinceEn?: string | null;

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
  @IsEnum(DestinationKind)
  public kind?: DestinationKind;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (value === '' ? null : value))
  @IsUUID()
  public categoryId?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 7 })
  @Min(5.5)
  @Max(10.2)
  public latitude?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 7 })
  @Min(79.2)
  @Max(82.2)
  public longitude?: number;

  @IsOptional()
  @IsEnum(CoordinatePrecision)
  public coordinatePrecision?: CoordinatePrecision;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(280)
  public visitingGuidanceEn?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(280)
  public visitingGuidanceSi?: string | null;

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

export class ApproveModerationDto {
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(500)
  public note?: string;
}

export class RejectModerationDto {
  @ApiProperty({ example: 'Source link is broken and coordinates fall outside Sri Lanka.' })
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(5)
  @MaxLength(500)
  public reason!: string;
}
