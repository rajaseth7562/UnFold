import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdatePrivacySettingsDto } from './dto/update-privacy-settings.dto';
import { PrivacyPresenter } from './privacy.presenter';

@Injectable()
export class PrivacyService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly presenter: PrivacyPresenter,
  ) {}

  async getMine(userId: string) {
    const settings = await this.prisma.privacySettings.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });
    return this.presenter.toOwn(settings);
  }

  async updateMine(userId: string, input: UpdatePrivacySettingsDto) {
    const { discoveryPreference, ...legacySettings } = input;
    const mapped = discoveryPreference ? this.mapPreference(discoveryPreference) : legacySettings;
    const settings = await this.prisma.privacySettings.upsert({
      where: { userId },
      create: { userId, ...mapped },
      update: mapped,
    });
    return this.presenter.toOwn(settings);
  }

  private mapPreference(preference: 'CAMPUS' | 'INDIA' | 'PAUSED') {
    if (preference === 'PAUSED') {
      return { discoveryEnabled: false, myCampusVisible: true, exploreIndiaVisible: false };
    }
    return {
      discoveryEnabled: true,
      myCampusVisible: true,
      exploreIndiaVisible: preference === 'INDIA',
    };
  }
}
