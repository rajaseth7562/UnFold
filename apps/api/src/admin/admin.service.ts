import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCollegeDto } from './dto/create-college.dto';
import { CreateCollegeDomainDto } from './dto/create-college-domain.dto';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  createCollege(input: CreateCollegeDto) {
    if (input.countryCode.toUpperCase() !== 'IN')
      throw new BadRequestException('Campusly supports Indian institutions only');
    return this.prisma.college.create({
      data: {
        ...input,
        countryCode: 'IN',
        officialName: input.officialName.trim(),
        shortName: input.shortName.trim(),
        city: input.city.trim(),
        state: input.state.trim(),
      },
    });
  }

  async addDomain(collegeId: string, input: CreateCollegeDomainDto) {
    const college = await this.prisma.college.findUnique({
      where: { id: collegeId },
      select: { id: true },
    });
    if (!college) throw new NotFoundException('College not found');
    return this.prisma.collegeDomain.create({
      data: { collegeId, domain: input.domain.trim().toLowerCase() },
    });
  }
}
