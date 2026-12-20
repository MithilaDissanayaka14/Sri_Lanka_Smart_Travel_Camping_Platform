import { ApiProperty } from '@nestjs/swagger';
import {
  ModerationStatus,
  NearbyPlaceSourceType,
  NearbyServiceCategory,
  OperationalStatus,
  ReviewModerationState,
  VerificationStatus,
  VisibilityStatus,
} from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsIn,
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
import { SLUG_PATTERN } from '@/modules/admin/dto/admin-destination.dto';
import { AdminPaginationQueryDto } from '@/modules/admin/dto/admin-pagination-query.dto';

export class AdminNearbyPlaceQueryDto extends AdminPaginationQueryDto {
  @IsOptional()
  @IsEnum(NearbyServiceCategory)
  public category?: NearbyServiceCategory;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(100)
  public district?: string;

  @IsOptional()
  @IsEnum(NearbyPlaceSourceType)
  public sourceType?: NearbyPlaceSourceType;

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
  @IsUUID()
  public destinationId?: string;
}

export class CreateAdminNearbyPlaceDto {
  @ApiProperty({ example: 'kandy-ceypetco-fuel-station' })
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

  @IsEnum(NearbyServiceCategory)
  public category!: NearbyServiceCategory;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(360)
  public shortDescEn?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(360)
  public shortDescSi?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(240)
  public addressEn?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(240)
  public addressSi?: string | null;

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

  @Type(() => Number)
  @IsNumber()
  @Min(5.5)
  @Max(10.2)
  public latitude!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(79.2)
  @Max(82.2)
  public longitude!: number;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(40)
  @Matches(/^[+0-9()\-\s]{6,40}$/, { message: 'Invalid phone number format' })
  public publicPhone?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(500)
  public websiteUrl?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(240)
  public openingHoursText?: string | null;

  @IsOptional()
  @IsEnum(NearbyPlaceSourceType)
  public sourceType?: NearbyPlaceSourceType;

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
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(180)
  public sourceName?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(500)
  public sourceUrl?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(600)
  public provenanceNotes?: string | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(25)
  @IsUUID('4', { each: true })
  public destinationIds?: string[];
}

export class UpdateAdminNearbyPlaceDto {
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
  @IsEnum(NearbyServiceCategory)
  public category?: NearbyServiceCategory;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(360)
  public shortDescEn?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(360)
  public shortDescSi?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(240)
  public addressEn?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(240)
  public addressSi?: string | null;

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
  @Type(() => Number)
  @IsNumber()
  @Min(5.5)
  @Max(10.2)
  public latitude?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(79.2)
  @Max(82.2)
  public longitude?: number;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(40)
  @Matches(/^[+0-9()\-\s]{6,40}$/)
  public publicPhone?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(500)
  public websiteUrl?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(240)
  public openingHoursText?: string | null;

  @IsOptional()
  @IsEnum(NearbyPlaceSourceType)
  public sourceType?: NearbyPlaceSourceType;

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
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(180)
  public sourceName?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(500)
  public sourceUrl?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(600)
  public provenanceNotes?: string | null;
}

export class LinkNearbyDestinationDto {
  @IsUUID()
  public destinationId!: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(280)
  public notes?: string | null;
}

export class AdminNearbyPlaceReportsQueryDto extends AdminPaginationQueryDto {
  @IsOptional()
  @IsEnum(ReviewModerationState)
  public moderationState?: ReviewModerationState;

  @IsOptional()
  @IsUUID()
  public nearbyPlaceId?: string;
}

export class ModerateNearbyPlaceReportDto {
  @IsIn([
    ReviewModerationState.APPROVED,
    ReviewModerationState.REJECTED,
    ReviewModerationState.HIDDEN,
  ])
  public moderationState!: ReviewModerationState;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(500)
  public decisionReason?: string | null;
}
