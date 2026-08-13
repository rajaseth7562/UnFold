import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CollegesService {
  constructor(private readonly prisma: PrismaService) {}

  listActive() {
    return this.prisma.college.findMany({
      where: { isActive: true, countryCode: 'IN' },
      select: {
        id: true,
        officialName: true,
        shortName: true,
        type: true,
        city: true,
        state: true,
      },
      orderBy: { officialName: 'asc' },
    });
  }
}
