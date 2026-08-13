import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { CurrentUser, AuthenticatedUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpdatePrivacySettingsDto } from './dto/update-privacy-settings.dto';
import { PrivacyService } from './privacy.service';

@UseGuards(JwtAuthGuard)
@Controller('privacy')
export class PrivacyController {
  constructor(private readonly privacy: PrivacyService) {}

  @Get()
  async getMine(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.privacy.getMine(user.id) };
  }

  @Patch()
  async updateMine(@CurrentUser() user: AuthenticatedUser, @Body() body: UpdatePrivacySettingsDto) {
    return { data: await this.privacy.updateMine(user.id, body) };
  }
}
