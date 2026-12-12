import { Controller, Get, Query } from '@nestjs/common';
import { ApiBadRequestResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '@/common/decorators/public.decorator';
import { MapPreviewQueryDto } from '@/modules/map/dto/map-preview-query.dto';
import { MapService } from '@/modules/map/map.service';

@ApiTags('Map')
@Controller('map')
export class MapController {
  constructor(private readonly mapService: MapService) {}

  @Public()
  @Get('preview')
  @ApiOperation({
    summary: 'Get bounded public featured markers for the Interactive Sri Lanka Map',
  })
  @ApiOkResponse({ description: 'Bounded public map markers (max 15)' })
  @ApiBadRequestResponse({ description: 'Invalid map bounds or filter parameters' })
  public async getPreview(@Query() query: MapPreviewQueryDto) {
    return this.mapService.getPreview(query);
  }
}
