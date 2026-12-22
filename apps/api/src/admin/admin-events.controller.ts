import { Controller, Get, Param, Patch, Query, UseGuards, Delete } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AdminEventsService } from './admin-events.service';
import { CurrentUser, AuthenticatedUser } from '../auth/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('admin/events')
export class AdminEventsController {
  constructor(private readonly eventsService: AdminEventsService) {}

  @Get()
  async listEvents(
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('collegeId') collegeId?: string,
  ) {
    return {
      data: await this.eventsService.listEvents({ search, status, collegeId }),
    };
  }

  @Get(':id')
  async getEvent(@Param('id') id: string) {
    return { data: await this.eventsService.getEvent(id) };
  }

  @Patch(':id/status')
  async updateEventStatus(
    @Param('id') id: string,
    @Query('status') status: string,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    return { data: await this.eventsService.updateEventStatus(id, status, admin.id) };
  }

  @Delete(':id')
  async deleteEvent(@Param('id') id: string, @CurrentUser() admin: AuthenticatedUser) {
    return { data: await this.eventsService.deleteEvent(id, admin.id) };
  }
}
