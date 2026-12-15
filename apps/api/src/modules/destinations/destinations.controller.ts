import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type {
  DestinationCardDto,
  DestinationDetailsDto,
  PublicMediaSummary,
} from '@sl-travel/shared-types';
import { Public } from '@/common/decorators/public.decorator';
import { LanguageQueryDto } from '@/common/dto/language-query.dto';
import { DestinationsService } from '@/modules/destinations/destinations.service';
import { PopularDestinationsQueryDto } from '@/modules/destinations/dto/popular-destinations-query.dto';

@ApiTags('Destinations')
@Controller('destinations')
export class DestinationsController {
  constructor(private readonly destinationsService: DestinationsService) {}

  @Public()
  @Get('popular')
  @ApiOperation({ summary: 'Get curated public featured destinations for the Home Page' })
  @ApiQuery({ name: 'lang', required: false, enum: ['en', 'si'] })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiOkResponse({ description: 'Featured approved destinations' })
  public async getPopular(
    @Query() query: PopularDestinationsQueryDto,
  ): Promise<DestinationCardDto[]> {
    return this.destinationsService.findPopularDestinations(query.lang ?? 'en', query.limit ?? 4);
  }

  @Public()
  @Get(':slug/media')
  @ApiOperation({ summary: 'Get approved public gallery images for a published destination' })
  @ApiQuery({ name: 'lang', required: false, enum: ['en', 'si'] })
  @ApiOkResponse({ description: 'Ordered gallery images for detail views' })
  public async getPublicGallery(
    @Param('slug') slug: string,
    @Query() query: LanguageQueryDto,
  ): Promise<PublicMediaSummary[]> {
    return this.destinationsService.findPublicMediaGalleryBySlug(slug, query.lang ?? 'en');
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'Get an approved active public destination profile; no coordinates' })
  @ApiQuery({ name: 'lang', required: false, enum: ['en', 'si'] })
  @ApiOkResponse({
    description: 'ApiSuccessResponse<DestinationDetailsDto>; generic 404 for hidden/missing slugs',
  })
  public getDetails(
    @Param('slug') slug: string,
    @Query() query: LanguageQueryDto,
  ): Promise<DestinationDetailsDto> {
    return this.destinationsService.findPublicDetails(slug, query.lang ?? 'en');
  }
}
