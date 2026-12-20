import { CampingCategory, NearbyPlaceReportReason, VerificationStatus } from '@prisma/client';
import {
  NEARBY_SERVICE_CATEGORIES,
  type NearbyServiceCategory,
  type TravelMode,
} from '@sl-travel/shared-types';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { LanguageQueryDto } from '@/common/dto/language-query.dto';
import { MAP_CATEGORIES, type MapCategoryFilter } from '@/modules/map/dto/map-preview-query.dto';

export const NEARBY_SOURCE_MODES = ['all', 'curated', 'external'] as const;
export type NearbySourceFilter = (typeof NEARBY_SOURCE_MODES)[number];

export const TRAVEL_MODES: readonly TravelMode[] = ['driving', 'walking', 'cycling'] as const;

export class MapLocationsQueryDto extends LanguageQueryDto {
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || undefined : value,
  )
  @IsString()
  @MaxLength(100)
  public q?: string;

  @IsOptional()
  @IsIn(MAP_CATEGORIES)
  public type?: MapCategoryFilter;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() || undefined : value,
  )
  @IsString()
  @MaxLength(80)
  public categorySlug?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || undefined : value,
  )
  @IsString()
  @MaxLength(100)
  public district?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || undefined : value,
  )
  @IsString()
  @MaxLength(100)
  public province?: string;

  @IsOptional()
  @IsEnum(VerificationStatus)
  public verificationStatus?: VerificationStatus;

  @IsOptional()
  @IsEnum(CampingCategory)
  public campingCategory?: CampingCategory;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || undefined : value,
  )
  @IsString()
  @MaxLength(80)
  public facility?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  public page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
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

function parseCategoryList(value: unknown): NearbyServiceCategory[] | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const rawList = Array.isArray(value) ? value : String(value).split(',');
  const cleaned = rawList
    .map((item) => String(item).trim())
    .filter((item) => item.length > 0) as NearbyServiceCategory[];
  return cleaned.length > 0 ? cleaned : undefined;
}

export class NearbyServicesQueryDto extends LanguageQueryDto {
  @IsOptional()
  @IsUUID()
  public destinationId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(5.0)
  @Max(10.5)
  public lat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(79.0)
  @Max(82.5)
  public lng?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(500)
  @Max(50000)
  public radiusMeters?: number;

  @IsOptional()
  @Transform(({ value }) => parseCategoryList(value))
  @IsArray()
  @ArrayMaxSize(9)
  @IsIn(NEARBY_SERVICE_CATEGORIES, { each: true })
  public categories?: NearbyServiceCategory[];

  @IsOptional()
  @IsIn(NEARBY_SOURCE_MODES)
  public source?: NearbySourceFilter;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || undefined : value,
  )
  @IsString()
  @MaxLength(100)
  public q?: string;
}

export class MapDirectionsQueryDto {
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  public originLat!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  public originLng!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  public destLat!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  public destLng!: number;

  @IsOptional()
  @IsIn(TRAVEL_MODES)
  public mode?: TravelMode;
}

export class AlongRouteNearbyServicesDto extends LanguageQueryDto {
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(200)
  public coordinates!: Array<[number, number]>;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(500)
  @Max(15000)
  public bufferMeters?: number;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(9)
  @IsIn(NEARBY_SERVICE_CATEGORIES, { each: true })
  public categories?: NearbyServiceCategory[];

  @IsOptional()
  @IsIn(NEARBY_SOURCE_MODES)
  public source?: NearbySourceFilter;
}

export class CreateNearbyPlaceReportDto {
  @IsEnum(NearbyPlaceReportReason)
  public reason!: NearbyPlaceReportReason;

  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(10)
  @MaxLength(600)
  public comment!: string;
}
