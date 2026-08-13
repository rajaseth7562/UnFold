import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AdminService } from './admin.service';
import { CreateCollegeDto } from './dto/create-college.dto';
import { CreateCollegeDomainDto } from './dto/create-college-domain.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('admin/colleges')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Post()
  async createCollege(@Body() body: CreateCollegeDto) {
    return { data: await this.admin.createCollege(body) };
  }

  @Post(':collegeId/domains')
  async addDomain(@Param('collegeId') collegeId: string, @Body() body: CreateCollegeDomainDto) {
    return { data: await this.admin.addDomain(collegeId, body) };
  }
}
