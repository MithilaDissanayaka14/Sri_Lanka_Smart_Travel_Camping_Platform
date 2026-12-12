import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { TravelIntelligenceSummaryDto } from '@sl-travel/shared-types';
import { Public } from '@/common/decorators/public.decorator';
import { LanguageQueryDto } from '@/common/dto/language-query.dto';
import { TravelIntelligenceService } from '@/modules/travel-intelligence/travel-intelligence.service';

@ApiTags('Travel Intelligence')
@Controller('travel-intelligence')
export class TravelIntelligenceController {
  constructor(private readonly intelligenceService: TravelIntelligenceService) {}

  @Public()
  @Get('summary')
  @ApiOperation({
    summary: 'Get real travel intelligence summaries or explicit unavailable states',
  })
  @ApiQuery({ name: 'lang', required: false, enum: ['en', 'si'] })
  @ApiOkResponse({ description: 'Travel intelligence summary' })
  public async getSummary(@Query() query: LanguageQueryDto): Promise<TravelIntelligenceSummaryDto> {
    return this.intelligenceService.getSummary(query.lang ?? 'en');
  }
}
