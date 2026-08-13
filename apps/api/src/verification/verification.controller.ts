import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { CurrentUser, AuthenticatedUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SelectCollegeDto } from './dto/select-college.dto';
import { VerificationService } from './verification.service';

@UseGuards(JwtAuthGuard)
@Controller('verification')
export class VerificationController {
  constructor(private readonly verification: VerificationService) {}

  @Get('me')
  async getMine(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.verification.getMine(user.id) };
  }

  @Put('college')
  async selectCollege(@CurrentUser() user: AuthenticatedUser, @Body() body: SelectCollegeDto) {
    return { data: await this.verification.selectCollege(user.id, body) };
  }
}
