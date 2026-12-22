import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async submitGenericReport(userId: string, category: string, description: string, feature?: string) {
    if (!description || description.trim().length === 0) {
      throw new BadRequestException('Description is required.');
    }

    const report = await this.prisma.report.create({
      data: {
        reporterId: userId,
        targetId: userId, // Using reporter ID as a dummy targetId since it is required in the DB schema for now
        targetType: 'OTHER',
        reason: `${category}: ${description}`,
        // We can optionally store extra structured data if there's a metadata field, but this DB doesn't have one on Report yet.
        // reason field is big enough.
      },
    });

    return report;
  }
}
