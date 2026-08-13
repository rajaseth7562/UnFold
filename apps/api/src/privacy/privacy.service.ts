import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdatePrivacySettingsDto } from './dto/update-privacy-settings.dto';

@Injectable()
export class PrivacyService {
  constructor(private readonly prisma: PrismaService) {}

  getMine(userId: string) {
    return this.prisma.privacySettings.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });
  }

  updateMine(userId: string, input: UpdatePrivacySettingsDto) {
    return this.prisma.privacySettings.upsert({
      where: { userId },
      create: { userId, ...input },
      update: input,
    });
  }
}
