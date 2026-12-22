import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../auth/current-user.decorator';
import { ReportsService } from './reports.service';

@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  async submitReport(
    @CurrentUser() user: AuthenticatedUser,
    @Body('category') category: string,
    @Body('description') description: string,
    @Body('feature') feature?: string,
  ) {
    return { data: await this.reportsService.submitGenericReport(user.id, category, description, feature) };
  }
}
