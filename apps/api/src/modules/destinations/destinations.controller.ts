import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { DestinationCardDto } from '@sl-travel/shared-types';
import { Public } from '@/common/decorators/public.decorator';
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
}

