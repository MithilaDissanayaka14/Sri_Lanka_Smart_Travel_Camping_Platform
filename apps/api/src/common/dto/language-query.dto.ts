import { Transform } from 'class-transformer';
import { IsIn, IsOptional } from 'class-validator';
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '@sl-travel/shared-types';

export class LanguageQueryDto {
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsIn([SUPPORTED_LANGUAGES.EN, SUPPORTED_LANGUAGES.SI])
  public lang?: SupportedLanguage;
}

