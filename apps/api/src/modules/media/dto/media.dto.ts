import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MediaEntityType, MediaResourceKind, ModerationStatus } from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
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

export const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const ALLOWED_IMAGE_FORMATS = ['jpg', 'jpeg', 'png', 'webp'] as const;
export const MAX_UPLOAD_BYTES_UPPER_BOUND = 25 * 1024 * 1024; // Configurable cap upper bound (runtime enforces env limit default 10MB)

export class SignMediaUploadDto {
  @ApiProperty({ enum: [MediaEntityType.DESTINATION, MediaEntityType.CAMPING_SITE] })
  @IsIn([MediaEntityType.DESTINATION, MediaEntityType.CAMPING_SITE])
  public entityType!: MediaEntityType;

  @ApiProperty({ example: 'sigiriya' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'entitySlug must be a valid URL slug',
  })
  public entitySlug!: string;

  @ApiProperty({ enum: ALLOWED_IMAGE_MIMES, example: 'image/jpeg' })
  @IsIn(ALLOWED_IMAGE_MIMES)
  public mimeType!: string;

  @ApiProperty({ example: 1548000, maximum: MAX_UPLOAD_BYTES_UPPER_BOUND })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_UPLOAD_BYTES_UPPER_BOUND)
  public fileSizeBytes!: number;

  @ApiPropertyOptional({ default: 1, minimum: 1, maximum: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  public batchCount?: number;

  @ApiPropertyOptional({ enum: [MediaResourceKind.IMAGE], default: MediaResourceKind.IMAGE })
  @IsOptional()
  @IsIn([MediaResourceKind.IMAGE])
  public resourceType?: MediaResourceKind;
}

export class AssociateMediaDto {
  @ApiPropertyOptional({ description: 'Cloudinary asset_id from the upload response' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  public assetId?: string;

  @ApiPropertyOptional({ enum: ['image'] })
  @IsOptional()
  @IsIn(['image'])
  public resourceType?: 'image';

  @ApiProperty({ enum: [MediaEntityType.DESTINATION, MediaEntityType.CAMPING_SITE] })
  @IsIn([MediaEntityType.DESTINATION, MediaEntityType.CAMPING_SITE])
  public entityType!: MediaEntityType;

  @ApiProperty({ example: 'sigiriya' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  public entitySlug!: string;

  @ApiProperty({ example: 'sl-travel/destinations/sigiriya/sigiriya-main' })
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  @Matches(/^[a-zA-Z0-9/_-]+$/, {
    message: 'publicId may only contain letters, numbers, slashes, underscores, and hyphens',
  })
  public publicId!: string;

  @ApiProperty({
    example:
      'https://res.cloudinary.com/demo-cloud/image/upload/v1/sl-travel/destinations/sigiriya/sigiriya-main.jpg',
  })
  @IsUrl({ protocols: ['https'], require_protocol: true })
  @MaxLength(600)
  @Matches(/^https:\/\/res\.cloudinary\.com\//, {
    message: 'secureUrl must be an HTTPS Cloudinary delivery URL (https://res.cloudinary.com/...)',
  })
  public secureUrl!: string;

  @ApiPropertyOptional({ enum: ALLOWED_IMAGE_FORMATS, example: 'jpg' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsIn(ALLOWED_IMAGE_FORMATS)
  public format?: string;

  @ApiPropertyOptional({ example: 1600 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(50)
  @Max(10000)
  public width?: number;

  @ApiPropertyOptional({ example: 1200 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(50)
  @Max(10000)
  public height?: number;

  @ApiPropertyOptional({ example: 420000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_UPLOAD_BYTES_UPPER_BOUND)
  public bytes?: number;

  @ApiProperty({ example: 'Sigiriya rock fortress and water gardens at sunrise' })
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(4)
  @MaxLength(240)
  public altTextEn!: string;

  @ApiPropertyOptional({ example: 'සීගිරිය පර්වත බලකොටුව සහ ජල උද්‍යාන' })
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsOptional()
  @IsString()
  @MaxLength(240)
  public altTextSi?: string | null;

  @ApiPropertyOptional({ example: 'Morning sunlight across the western gardens' })
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsOptional()
  @IsString()
  @MaxLength(280)
  public captionEn?: string | null;

  @ApiPropertyOptional({ example: 'උදෑසන හිරු එළියේ සීගිරිය' })
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsOptional()
  @IsString()
  @MaxLength(280)
  public captionSi?: string | null;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  public isPrimary?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  public sortOrder?: number;
}

export class MediaEntityQueryDto {
  @IsIn([MediaEntityType.DESTINATION, MediaEntityType.CAMPING_SITE])
  public entityType!: MediaEntityType;

  @IsOptional()
  @IsUUID()
  public entityId?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  public entitySlug?: string;
}

export class UpdateMediaMetadataDto {
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(4)
  @MaxLength(240)
  public altTextEn?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(240)
  public altTextSi?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(280)
  public captionEn?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(280)
  public captionSi?: string | null;

  @IsOptional()
  @IsEnum(ModerationStatus)
  public moderationStatus?: ModerationStatus;
}

export class ReorderMediaDto {
  @IsIn([MediaEntityType.DESTINATION, MediaEntityType.CAMPING_SITE])
  public entityType!: MediaEntityType;

  @IsUUID()
  public entityId!: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @IsUUID('4', { each: true })
  public orderedIds!: string[];
}

export class DeleteMediaQueryDto {
  @IsOptional()
  @IsIn([MediaEntityType.DESTINATION, MediaEntityType.CAMPING_SITE])
  public entityType?: MediaEntityType;

  @IsOptional()
  @IsUUID()
  public entityId?: string;

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  public confirmPrimaryDelete?: boolean;
}

export class CleanupOrphanMediaDto {
  @IsIn([MediaEntityType.DESTINATION, MediaEntityType.CAMPING_SITE])
  public entityType!: MediaEntityType;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  public entitySlug!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(255)
  @Matches(/^[a-zA-Z0-9/_-]+$/)
  public publicId!: string;
}
