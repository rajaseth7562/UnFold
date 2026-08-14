import { Module } from '@nestjs/common';
import { ProfilesController } from './profiles.controller';
import { PublicProfilesController } from './public-profiles.controller';
import { ProfilePresenter } from './profile.presenter';
import { ProfilesService } from './profiles.service';

@Module({
  controllers: [ProfilesController, PublicProfilesController],
  providers: [ProfilesService, ProfilePresenter],
})
export class ProfilesModule {}
