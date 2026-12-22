import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

import { AdminDashboardController } from './admin-dashboard.controller';
import { AdminDashboardService } from './admin-dashboard.service';
import { AdminUsersController } from './admin-users.controller';
import { AdminUsersService } from './admin-users.service';
import { AdminModerationController } from './admin-moderation.controller';
import { AdminModerationService } from './admin-moderation.service';
import { AdminEventsController } from './admin-events.controller';
import { AdminEventsService } from './admin-events.service';
import { AdminClubsController } from './admin-clubs.controller';
import { AdminClubsService } from './admin-clubs.service';

@Module({
  controllers: [
    AdminController,
    AdminDashboardController,
    AdminUsersController,
    AdminModerationController,
    AdminEventsController,
    AdminClubsController,
  ],
  providers: [
    AdminService,
    AdminDashboardService,
    AdminUsersService,
    AdminModerationService,
    AdminEventsService,
    AdminClubsService,
  ],
})
export class AdminModule {}
