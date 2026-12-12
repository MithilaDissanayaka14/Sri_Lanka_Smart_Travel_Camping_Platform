import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MediaEntityType, MediaResourceKind } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] as const;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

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
  public entitySlug!: string;

  @ApiProperty({ enum: ALLOWED_IMAGE_MIMES, example: 'image/jpeg' })
  @IsIn(ALLOWED_IMAGE_MIMES)
  public mimeType!: string;

  @ApiProperty({ example: 1548000, maximum: MAX_UPLOAD_BYTES })
  @IsInt()
  @Min(1)
  @Max(MAX_UPLOAD_BYTES)
  public fileSizeBytes!: number;

  @ApiPropertyOptional({ enum: MediaResourceKind, default: MediaResourceKind.IMAGE })
  @IsOptional()
  @IsEnum(MediaResourceKind)
  public resourceType?: MediaResourceKind;
}

export class AssociateMediaDto {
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

  @ApiPropertyOptional({ example: 'jpg' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  public format?: string;

  @ApiPropertyOptional({ example: 1600 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20000)
  public width?: number;

  @ApiPropertyOptional({ example: 1200 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20000)
  public height?: number;

  @ApiPropertyOptional({ example: 420000 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_UPLOAD_BYTES)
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
  public altTextSi?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  public isPrimary?: boolean;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  public sortOrder?: number;
}

