import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser, type AuthenticatedUser } from '@/common/decorators/current-user.decorator';
import {
  AddPackingItemDto,
  AddStarterItemsDto,
  CreateChecklistDto,
  RenameChecklistDto,
  UpdatePackingItemDto,
} from './packing-checklists.dto';
import { PackingChecklistsService } from './packing-checklists.service';
import { GEAR_GROUPS } from './gear-catalogue';

@ApiTags('Packing checklists')
@ApiBearerAuth()
@Controller('packing-checklists')
export class PackingChecklistsController {
  constructor(private readonly lists: PackingChecklistsService) {}

  @Get()
  @Header('Cache-Control', 'private, no-store')
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.lists.list(user.id);
  }

  @Post()
  @Header('Cache-Control', 'private, no-store')
  create(@CurrentUser() user: AuthenticatedUser, @Body() input: CreateChecklistDto) {
    return this.lists.create(user.id, input);
  }

  @Get(':id')
  @Header('Cache-Control', 'private, no-store')
  get(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.lists.get(user.id, id);
  }

  @Patch(':id')
  @Header('Cache-Control', 'private, no-store')
  rename(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: RenameChecklistDto,
  ) {
    return this.lists.rename(user.id, id, input.name);
  }

  @Delete(':id')
  @Header('Cache-Control', 'private, no-store')
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.lists.remove(user.id, id);
  }

  @Post(':id/items')
  @Header('Cache-Control', 'private, no-store')
  addItem(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: AddPackingItemDto,
  ) {
    return this.lists.addItem(user.id, id, input);
  }

  @Post(':id/starter-items')
  @Header('Cache-Control', 'private, no-store')
  addStarter(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: AddStarterItemsDto,
  ) {
    return this.lists.addStarter(user.id, id, input);
  }

  @Patch(':id/items/:itemId')
  @Header('Cache-Control', 'private, no-store')
  updateItem(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body() input: UpdatePackingItemDto,
  ) {
    return this.lists.updateItem(user.id, id, itemId, input);
  }

  @Delete(':id/items/:itemId')
  @Header('Cache-Control', 'private, no-store')
  deleteItem(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
  ) {
    return this.lists.deleteItem(user.id, id, itemId);
  }

  @Post(':id/reset')
  @Header('Cache-Control', 'private, no-store')
  reset(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.lists.reset(user.id, id);
  }
}

@ApiTags('Packing gear')
@ApiBearerAuth()
@Controller('packing-gear')
export class PackingGearController {
  @Get('templates')
  templates() {
    return GEAR_GROUPS;
  }
}
