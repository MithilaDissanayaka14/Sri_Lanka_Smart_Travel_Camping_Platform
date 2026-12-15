import { Controller, Get, Param, Query } from '@nestjs/common';
import { CampingCategory } from '@prisma/client';
import { ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { CampingSiteCardDto, PublicMediaSummary } from '@sl-travel/shared-types';
import { Public } from '@/common/decorators/public.decorator';
import { LanguageQueryDto } from '@/common/dto/language-query.dto';
import { CampingService } from '@/modules/camping/camping.service';
import { FeaturedCampingQueryDto } from '@/modules/camping/dto/featured-camping-query.dto';
import { CampingListingService } from './camping-listing.service';
import { ListCampingQueryDto } from './dto/list-camping-query.dto';

@ApiTags('Camping')
@Controller('camping-sites')
export class CampingController {
  constructor(
    private readonly campingService: CampingService,
    private readonly listing: CampingListingService,
  ) {}

  @Public()
  @Get()
  @ApiQuery({ name: 'lang', required: false, enum: ['en', 'si'] })
  @ApiOperation({
    summary: 'Search approved active public camping sites; district/type/status OR, facilities AND',
  })
  @ApiOkResponse({ description: 'ApiSuccessResponse with PaginatedResponse<CampingListingItem>' })
  list(@Query() query: ListCampingQueryDto) {
    return this.listing.list(query);
  }

  @Public()
  @Get('filters')
  @ApiQuery({ name: 'lang', required: false, enum: ['en', 'si'] })
  @ApiOperation({ summary: 'Public camping filter catalogue from approved content' })
  filters(@Query() query: LanguageQueryDto) {
    return this.listing.filters(query.lang ?? 'en');
  }

  @Public()
  @Get('featured')
  @ApiOperation({ summary: 'Get featured public camping sites for the Home Page' })
  @ApiQuery({ name: 'lang', required: false, enum: ['en', 'si'] })
  @ApiQuery({ name: 'category', required: false, enum: CampingCategory })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiOkResponse({ description: 'Featured approved camping sites' })
  public async getFeatured(@Query() query: FeaturedCampingQueryDto): Promise<CampingSiteCardDto[]> {
    return this.campingService.findFeaturedCampingSites(
      query.lang ?? 'en',
      query.category,
      query.limit ?? 4,
    );
  }

  @Public()
  @Get(':slug/media')
  @ApiOperation({ summary: 'Get approved public gallery images for a published camping site' })
  @ApiQuery({ name: 'lang', required: false, enum: ['en', 'si'] })
  @ApiOkResponse({ description: 'Ordered gallery images for detail views' })
  public async getPublicGallery(
    @Param('slug') slug: string,
    @Query() query: LanguageQueryDto,
  ): Promise<PublicMediaSummary[]> {
    return this.campingService.findPublicMediaGalleryBySlug(slug, query.lang ?? 'en');
  }
}
