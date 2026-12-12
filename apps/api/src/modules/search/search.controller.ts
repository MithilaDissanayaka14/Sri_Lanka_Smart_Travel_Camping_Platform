import { Controller, Get, Query } from '@nestjs/common';
import { ApiBadRequestResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { SearchSuggestionDto } from '@sl-travel/shared-types';
import { Public } from '@/common/decorators/public.decorator';
import { SearchSuggestionsQueryDto } from '@/modules/search/dto/search-suggestions-query.dto';
import { SearchService } from '@/modules/search/search.service';

@ApiTags('Search')
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Public()
  @Get('suggestions')
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  @ApiOperation({
    summary: 'Autocomplete suggestions across approved public destinations and camping sites',
  })
  @ApiOkResponse({ description: 'Bounded search suggestions' })
  @ApiBadRequestResponse({ description: 'Invalid search query parameters' })
  public async getSuggestions(
    @Query() query: SearchSuggestionsQueryDto,
  ): Promise<SearchSuggestionDto[]> {
    return this.searchService.suggest(query);
  }
}
