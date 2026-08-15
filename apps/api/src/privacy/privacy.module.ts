import { Module } from '@nestjs/common';
import { PrivacyController } from './privacy.controller';
import { PrivacyService } from './privacy.service';
import { PrivacyPresenter } from './privacy.presenter';

@Module({ controllers: [PrivacyController], providers: [PrivacyService, PrivacyPresenter] })
export class PrivacyModule {}
