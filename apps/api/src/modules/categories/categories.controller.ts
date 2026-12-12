import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { CategoryItemDto } from '@sl-travel/shared-types';
import { Public } from '@/common/decorators/public.decorator';
import { LanguageQueryDto } from '@/common/dto/language-query.dto';
import { CategoriesService } from '@/modules/categories/categories.service';

@ApiTags('Categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: 'List active Home Page discovery categories with published item counts',
  })
  @ApiQuery({ name: 'lang', required: false, enum: ['en', 'si'] })
  @ApiOkResponse({ description: 'Active categories list' })
  public async listCategories(@Query() query: LanguageQueryDto): Promise<CategoryItemDto[]> {
    return this.categoriesService.findActiveCategories(query.lang ?? 'en');
  }
}
