import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Public } from '@/common/decorators/public.decorator';
import { MapPreviewQueryDto } from '@/modules/map/dto/map-preview-query.dto';
import {
  AlongRouteNearbyServicesDto,
  CreateNearbyPlaceReportDto,
  MapDirectionsQueryDto,
  MapLocationsQueryDto,
  NearbyServicesQueryDto,
} from '@/modules/map/dto/map-screen.dto';
import { MapNearbyService } from '@/modules/map/map-nearby.service';
import { MapService } from '@/modules/map/map.service';

@ApiTags('Map')
@Controller('map')
export class MapController {
  constructor(
    private readonly mapService: MapService,
    private readonly mapNearbyService: MapNearbyService,
  ) {}

  @Public()
  @Get('preview')
  @ApiOperation({
    summary: 'Get bounded public featured markers for the Home Page Interactive Sri Lanka Map',
  })
  @ApiOkResponse({ description: 'Bounded public map markers (max 15)' })
  @ApiBadRequestResponse({ description: 'Invalid map bounds or filter parameters' })
  public async getPreview(@Query() query: MapPreviewQueryDto) {
    return this.mapService.getPreview(query);
  }

  @Public()
  @Get('locations')
  @ApiOperation({
    summary: 'Search and filter bounded public destinations and camping markers for Screen 04',
  })
  @ApiOkResponse({ description: 'Paginated public map locations with filter metadata' })
  @ApiBadRequestResponse({ description: 'Invalid map bounds or filter parameters' })
  public async getLocations(@Query() query: MapLocationsQueryDto) {
    return this.mapService.searchLocations(query);
  }

  @Public()
  @Get('nearby-services')
  @Throttle({ default: { limit: 40, ttl: 60000 } })
  @ApiOperation({
    summary:
      'Discover nearby traveller-support services combining approved curated places and external OSM listings',
  })
  @ApiOkResponse({
    description: 'Deduplicated nearby services with source and verification labels',
  })
  @ApiBadRequestResponse({ description: 'Invalid radius, category, or coordinates' })
  public async getNearbyServices(@Query() query: NearbyServicesQueryDto) {
    return this.mapNearbyService.findNearbyServices(query);
  }

  @Public()
  @Post('nearby-services/along-route')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 25, ttl: 60000 } })
  @ApiOperation({
    summary: 'Discover curated and external services along an active route corridor',
  })
  @ApiOkResponse({ description: 'Corridor nearby services with straight-line distance to route' })
  public async getNearbyServicesAlongRoute(@Body() dto: AlongRouteNearbyServicesDto) {
    return this.mapNearbyService.findAlongRoute(dto);
  }

  @Public()
  @Get('routes')
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @ApiOperation({
    summary:
      'Calculate route geometry, distance, duration, and steps via configured OpenRouteService provider',
  })
  @ApiOkResponse({ description: 'Route geometry and turn-by-turn steps' })
  @ApiServiceUnavailableResponse({
    description: 'Routing provider unavailable or OPENROUTESERVICE_API_KEY not configured',
  })
  public async getRoutes(@Query() query: MapDirectionsQueryDto) {
    return this.mapService.getDirections(query);
  }

  @Public()
  @Post('nearby-places/:id/reports')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({
    summary: 'Submit an accuracy or closure report on a public curated nearby service record',
  })
  @ApiNotFoundResponse({ description: 'Public nearby place not found' })
  public async reportNearbyPlace(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateNearbyPlaceReportDto,
  ) {
    return this.mapNearbyService.createReport(id, dto);
  }
}
