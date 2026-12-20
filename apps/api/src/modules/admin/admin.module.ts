import { Module } from '@nestjs/common';
import { AdminCampingService } from '@/modules/admin/admin-camping.service';
import { AdminDestinationsService } from '@/modules/admin/admin-destinations.service';
import { AdminGovernanceService } from '@/modules/admin/admin-governance.service';
import { AdminNearbyPlacesService } from '@/modules/admin/admin-nearby-places.service';
import { AdminOverviewService } from '@/modules/admin/admin-overview.service';
import { AdminSubmissionsService } from '@/modules/admin/admin-submissions.service';
import { AuditService } from '@/modules/admin/audit.service';
import { AdminCampingController } from '@/modules/admin/controllers/admin-camping.controller';
import { AdminDestinationsController } from '@/modules/admin/controllers/admin-destinations.controller';
import { AdminGovernanceController } from '@/modules/admin/controllers/admin-governance.controller';
import { AdminNearbyPlacesController } from '@/modules/admin/controllers/admin-nearby-places.controller';
import { AdminOverviewController } from '@/modules/admin/controllers/admin-overview.controller';
import { AdminSubmissionsController } from '@/modules/admin/controllers/admin-submissions.controller';

@Module({
  controllers: [
    AdminOverviewController,
    AdminDestinationsController,
    AdminCampingController,
    AdminSubmissionsController,
    AdminGovernanceController,
    AdminNearbyPlacesController,
  ],
  providers: [
    AuditService,
    AdminOverviewService,
    AdminDestinationsService,
    AdminCampingService,
    AdminSubmissionsService,
    AdminGovernanceService,
    AdminNearbyPlacesService,
  ],
  exports: [AuditService],
})
export class AdminModule {}
