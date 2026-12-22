import { Controller, Get, Param, Patch, Query, UseGuards, Delete } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AdminClubsService } from './admin-clubs.service';
import { CurrentUser, AuthenticatedUser } from '../auth/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('admin/Clubs')
export class AdminClubsController {
  constructor(private readonly ClubsService: AdminClubsService) {}

  @Get()
  async listClubs(
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('collegeId') collegeId?: string,
  ) {
    return {
      data: await this.ClubsService.listClubs({ search, status, collegeId }),
    };
  }

  @Get(':id')
  async getClub(@Param('id') id: string) {
    return { data: await this.ClubsService.getClub(id) };
  }

  @Patch(':id/status')
  async updateClubStatus(
    @Param('id') id: string,
    @Query('status') status: string,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    return { data: await this.ClubsService.updateClubStatus(id, status, admin.id) };
  }

  @Delete(':id')
  async deleteClub(@Param('id') id: string, @CurrentUser() admin: AuthenticatedUser) {
    return { data: await this.ClubsService.deleteClub(id, admin.id) };
  }
}
