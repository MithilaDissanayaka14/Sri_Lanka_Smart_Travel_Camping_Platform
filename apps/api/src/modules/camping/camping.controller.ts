import { Controller, Get, Query } from '@nestjs/common';
import { CampingCategory } from '@prisma/client';
import { ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { CampingSiteCardDto } from '@sl-travel/shared-types';
import { Public } from '@/common/decorators/public.decorator';
import { CampingService } from '@/modules/camping/camping.service';
import { FeaturedCampingQueryDto } from '@/modules/camping/dto/featured-camping-query.dto';

@ApiTags('Camping')
@Controller('camping-sites')
export class CampingController {
  constructor(private readonly campingService: CampingService) {}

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
}
