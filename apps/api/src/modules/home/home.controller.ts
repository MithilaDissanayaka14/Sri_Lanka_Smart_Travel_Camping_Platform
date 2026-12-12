import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { HomePagePayloadDto } from '@sl-travel/shared-types';
import { Public } from '@/common/decorators/public.decorator';
import { LanguageQueryDto } from '@/common/dto/language-query.dto';
import { HomeService } from '@/modules/home/home.service';

@ApiTags('Home')
@Controller('home')
export class HomeController {
  constructor(private readonly homeService: HomeService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get aggregated Home Page payload backed by PostgreSQL' })
  @ApiQuery({ name: 'lang', required: false, enum: ['en', 'si'] })
  @ApiOkResponse({ description: 'Aggregated Home Page response' })
  public async getHome(@Query() query: LanguageQueryDto): Promise<HomePagePayloadDto> {
    return this.homeService.getHomePagePayload(query.lang ?? 'en');
  }
}

