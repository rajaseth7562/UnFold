import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class CollegesService {
  constructor(private readonly prisma: PrismaService) {}

  listActive(search?: string) {
    const whereClause: Prisma.CollegeWhereInput = { isActive: true, countryCode: 'IN' };
    if (search && search.trim().length > 0) {
      const q = search.trim();
      whereClause.OR = [
        { officialName: { contains: q, mode: 'insensitive' } },
        { shortName: { contains: q, mode: 'insensitive' } },
        { city: { contains: q, mode: 'insensitive' } },
        { district: { contains: q, mode: 'insensitive' } },
        { state: { contains: q, mode: 'insensitive' } },
      ];
    }
    return this.prisma.college.findMany({
      where: whereClause,
      select: {
        id: true,
        officialName: true,
        shortName: true,
        type: true,
        city: true,
        state: true,
      },
      orderBy: { officialName: 'asc' },
      take: 50, // limit to 50 results for autocomplete
    });
  }
}
