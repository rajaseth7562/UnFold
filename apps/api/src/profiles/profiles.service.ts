import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class ProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  async getMine(userId: string) {
    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Profile not found');
    return profile;
  }

  async updateMine(userId: string, input: UpdateProfileDto) {
    if (input.dateOfBirth) this.assertAdult(input.dateOfBirth);
    const profile = await this.prisma.profile.update({
      where: { userId },
      data: {
        displayName: input.displayName?.trim(),
        dateOfBirth: input.dateOfBirth,
        bio: input.bio?.trim(),
      },
    });
    return profile;
  }

  private assertAdult(dateOfBirth: Date) {
    const today = new Date();
    const cutoff = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
    if (dateOfBirth > cutoff) throw new BadRequestException('You must be at least 18 years old');
  }
}
