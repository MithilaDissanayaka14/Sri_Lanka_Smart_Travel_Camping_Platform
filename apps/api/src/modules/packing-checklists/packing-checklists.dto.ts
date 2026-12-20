import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import {
  PACKING_CATEGORIES,
  PACKING_LIMITS,
  type PackingCategory,
  type SupportedLanguage,
} from '@sl-travel/shared-types';

const raw = () => Transform(({ obj, key }) => obj[key]);
const trimmed = () =>
  Transform(({ obj, key }) => (typeof obj[key] === 'string' ? obj[key].trim() : obj[key]));
const whenPresent = () => ValidateIf((_, value) => value !== undefined);
const nullable = () => ValidateIf((_, value) => value !== undefined && value !== null);

export class RenameChecklistDto {
  @ApiProperty({ minLength: 1, maxLength: PACKING_LIMITS.name })
  @trimmed()
  @IsString()
  @IsNotEmpty()
  @MaxLength(PACKING_LIMITS.name)
  name!: string;
}

export class CreateChecklistDto extends RenameChecklistDto {
  @ApiPropertyOptional({ type: [String], maxItems: PACKING_LIMITS.starterItems, uniqueItems: true })
  @whenPresent()
  @raw()
  @IsArray()
  @ArrayUnique()
  @ArrayMaxSize(PACKING_LIMITS.starterItems)
  @IsString({ each: true })
  @MaxLength(32, { each: true })
  starterKeys?: string[];
  @ApiPropertyOptional({ enum: ['en', 'si'], default: 'en' })
  @whenPresent()
  @raw()
  @IsIn(['en', 'si'])
  language?: SupportedLanguage;
}

export class AddStarterItemsDto {
  @ApiProperty({
    type: [String],
    minItems: 1,
    maxItems: PACKING_LIMITS.starterItems,
    uniqueItems: true,
  })
  @raw()
  @IsArray()
  @ArrayUnique()
  @ArrayMinSize(1)
  @ArrayMaxSize(PACKING_LIMITS.starterItems)
  @IsString({ each: true })
  @MaxLength(32, { each: true })
  starterKeys!: string[];
  @ApiProperty({ enum: ['en', 'si'] })
  @raw()
  @IsIn(['en', 'si'])
  language!: SupportedLanguage;
}

class OptionalItemFields {
  @ApiPropertyOptional({
    type: 'integer',
    nullable: true,
    minimum: 1,
    maximum: PACKING_LIMITS.quantity,
  })
  @nullable()
  @raw()
  @IsInt()
  @Min(1)
  @Max(PACKING_LIMITS.quantity)
  quantity?: number | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: PACKING_LIMITS.notes })
  @nullable()
  @trimmed()
  @IsString()
  @MaxLength(PACKING_LIMITS.notes)
  notes?: string | null;
}

export class AddPackingItemDto extends OptionalItemFields {
  @ApiProperty({ minLength: 1, maxLength: PACKING_LIMITS.name })
  @trimmed()
  @IsString()
  @IsNotEmpty()
  @MaxLength(PACKING_LIMITS.name)
  name!: string;
  @ApiProperty({ enum: PACKING_CATEGORIES })
  @raw()
  @IsIn(PACKING_CATEGORIES)
  category!: PackingCategory;
}

export class UpdatePackingItemDto extends OptionalItemFields {
  @ApiPropertyOptional({ minLength: 1, maxLength: PACKING_LIMITS.name })
  @whenPresent()
  @trimmed()
  @IsString()
  @IsNotEmpty()
  @MaxLength(PACKING_LIMITS.name)
  name?: string;
  @ApiPropertyOptional({ enum: PACKING_CATEGORIES })
  @whenPresent()
  @raw()
  @IsIn(PACKING_CATEGORIES)
  category?: PackingCategory;
  @ApiPropertyOptional({ type: Boolean })
  @whenPresent()
  @raw()
  @IsBoolean()
  isPacked?: boolean;
}
