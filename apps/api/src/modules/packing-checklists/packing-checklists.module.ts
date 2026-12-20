import { Module } from '@nestjs/common';
import {
  PackingChecklistsController,
  PackingGearController,
} from './packing-checklists.controller';
import { PackingChecklistsService } from './packing-checklists.service';

@Module({
  controllers: [PackingChecklistsController, PackingGearController],
  providers: [PackingChecklistsService],
})
export class PackingChecklistsModule {}
