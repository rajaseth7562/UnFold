import { Controller, Get, Param, Patch, Query, UseGuards, Delete } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AdminUsersService } from './admin-users.service';
import { CurrentUser, AuthenticatedUser } from '../auth/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('admin/users')
export class AdminUsersController {
  constructor(private readonly usersService: AdminUsersService) {}

  @Get()
  async listUsers(
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('role') role?: string,
    @Query('collegeId') collegeId?: string,
    @Query('verificationStatus') verificationStatus?: string,
  ) {
    return {
      data: await this.usersService.listUsers({
        search,
        status,
        role,
        collegeId,
        verificationStatus,
      }),
    };
  }

  @Get(':id')
  async getUser(@Param('id') id: string) {
    return { data: await this.usersService.getUser(id) };
  }

  @Patch(':id/suspend')
  async suspendUser(@Param('id') id: string, @CurrentUser() admin: AuthenticatedUser) {
    return { data: await this.usersService.updateUserStatus(id, 'SUSPENDED', admin.id) };
  }

  @Patch(':id/unsuspend')
  async unsuspendUser(@Param('id') id: string, @CurrentUser() admin: AuthenticatedUser) {
    return { data: await this.usersService.updateUserStatus(id, 'ACTIVE', admin.id) };
  }

  @Patch(':id/ban')
  async banUser(@Param('id') id: string, @CurrentUser() admin: AuthenticatedUser) {
    return { data: await this.usersService.updateUserStatus(id, 'DELETED', admin.id) };
  }

  @Delete(':id')
  async deleteUser(@Param('id') id: string, @CurrentUser() admin: AuthenticatedUser) {
    return { data: await this.usersService.deleteUser(id, admin.id) };
  }

  @Patch(':id/revoke-verification')
  async revokeVerification(@Param('id') id: string, @CurrentUser() admin: AuthenticatedUser) {
    return { data: await this.usersService.revokeVerification(id, admin.id) };
  }

  @Patch(':id/role')
  async updateRole(
    @Param('id') id: string,
    @Query('role') role: string,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    return { data: await this.usersService.updateUserRole(id, role, admin.id) };
  }
}
