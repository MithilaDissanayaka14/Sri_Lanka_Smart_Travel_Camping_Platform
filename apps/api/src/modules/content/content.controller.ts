import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { ResponsibleTourismTipDto } from '@sl-travel/shared-types';
import { Public } from '@/common/decorators/public.decorator';
import { LanguageQueryDto } from '@/common/dto/language-query.dto';
import { ContentService } from '@/modules/content/content.service';

@ApiTags('Responsible Tourism')
@Controller('responsible-tourism')
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Public()
  @Get('tips')
  @ApiOperation({ summary: 'Get active responsible tourism guidance cards' })
  @ApiQuery({ name: 'lang', required: false, enum: ['en', 'si'] })
  @ApiOkResponse({ description: 'Active responsible tourism tips' })
  public async getTips(@Query() query: LanguageQueryDto): Promise<ResponsibleTourismTipDto[]> {
    return this.contentService.findActiveTips(query.lang ?? 'en');
  }
}

