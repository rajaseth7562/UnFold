import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SelectCollegeDto } from './dto/select-college.dto';

@Injectable()
export class VerificationService {
  constructor(private readonly prisma: PrismaService) {}

  async selectCollege(userId: string, input: SelectCollegeDto) {
    const college = await this.prisma.college.findFirst({
      where: { id: input.collegeId, isActive: true, countryCode: 'IN' },
      select: { id: true },
    });
    if (!college) throw new NotFoundException('College not found');

    return this.prisma.collegeVerification.upsert({
      where: { userId },
      create: { userId, collegeId: college.id },
      update: {
        collegeId: college.id,
        status: 'UNVERIFIED',
        method: null,
        expiresAt: null,
        verifiedAt: null,
      },
      select: {
        status: true,
        college: {
          select: { id: true, officialName: true, shortName: true, city: true, state: true },
        },
      },
    });
  }

  async getMine(userId: string) {
    return this.prisma.collegeVerification.findUnique({
      where: { userId },
      select: {
        status: true,
        expiresAt: true,
        verifiedAt: true,
        college: {
          select: { id: true, officialName: true, shortName: true, city: true, state: true },
        },
      },
    });
  }
}
