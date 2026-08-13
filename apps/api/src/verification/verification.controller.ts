import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { CurrentUser, AuthenticatedUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SelectCollegeDto } from './dto/select-college.dto';
import { StartEmailVerificationDto } from './dto/start-email-verification.dto';
import { ConfirmEmailVerificationDto } from './dto/confirm-email-verification.dto';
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

  @Put('email/start')
  async startEmail(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: StartEmailVerificationDto,
  ) {
    return { data: await this.verification.startEmailVerification(user.id, body) };
  }

  @Put('email/confirm')
  async confirmEmail(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: ConfirmEmailVerificationDto,
  ) {
    return { data: await this.verification.confirmEmailVerification(user.id, body) };
  }
}
