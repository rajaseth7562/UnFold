import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { CurrentUser, AuthenticatedUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ProfilesService } from './profiles.service';

@UseGuards(JwtAuthGuard)
@Controller('profile')
export class ProfilesController {
  constructor(private readonly profiles: ProfilesService) {}

  @Get()
  async getMine(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.profiles.getMine(user.id) };
  }

  @Patch()
  async updateMine(@CurrentUser() user: AuthenticatedUser, @Body() body: UpdateProfileDto) {
    return { data: await this.profiles.updateMine(user.id, body) };
  }
}
