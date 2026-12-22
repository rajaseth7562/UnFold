import { Controller, Get, Param, Patch, Query, UseGuards, Body } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AdminModerationService } from './admin-moderation.service';
import { CurrentUser, AuthenticatedUser } from '../auth/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('admin/moderation')
export class AdminModerationController {
  constructor(private readonly moderationService: AdminModerationService) {}

  @Get('reports')
  async listReports(@Query('status') status?: string) {
    return { data: await this.moderationService.listReports(status) };
  }

  @Patch('reports/:id/resolve')
  async resolveReport(
    @Param('id') id: string,
    @Body('resolutionNote') resolutionNote: string,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    return {
      data: await this.moderationService.updateReportStatus(
        id,
        'RESOLVED',
        admin.id,
        resolutionNote,
      ),
    };
  }

  @Patch('reports/:id/dismiss')
  async dismissReport(
    @Param('id') id: string,
    @Body('resolutionNote') resolutionNote: string,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    return {
      data: await this.moderationService.updateReportStatus(
        id,
        'DISMISSED',
        admin.id,
        resolutionNote,
      ),
    };
  }

  @Get('audit-logs')
  async listAuditLogs(@Query('action') action?: string, @Query('adminId') adminId?: string) {
    return { data: await this.moderationService.listAuditLogs({ action, adminId }) };
  }
}
