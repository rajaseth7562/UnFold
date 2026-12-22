import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AdminAction, Prisma } from '@prisma/client';

@Injectable()
export class AdminClubsService {
  constructor(private readonly prisma: PrismaService) {}

  async listClubs(filters: { search?: string; status?: string; collegeId?: string }) {
    const where: Prisma.ClubWhereInput = {};
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.status) {
      where.status = filters.status;
    }
    if (filters.collegeId) {
      where.collegeId = filters.collegeId;
    }

    return this.prisma.club.findMany({
      where,
      select: {
        id: true,
        name: true,
        status: true,
        createdAt: true,
        college: { select: { shortName: true, officialName: true } },
        owner: { select: { email: true, profile: { select: { displayName: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async getClub(id: string) {
    const Club = await this.prisma.club.findUnique({
      where: { id },
      include: {
        college: true,
        owner: { select: { email: true, profile: true } },
      },
    });
    if (!Club) throw new NotFoundException('Club not found');
    return Club;
  }

  async updateClubStatus(id: string, status: string, adminId: string) {
    const Club = await this.prisma.club.update({
      where: { id },
      data: { status },
    });
    await this.prisma.auditLog.create({
      data: {
        adminId,
        action: AdminAction.OTHER,
        targetResource: id,
        metadata: { updatedClubStatus: status },
      },
    });
    return Club;
  }

  async deleteClub(id: string, adminId: string) {
    await this.prisma.club.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: {
        adminId,
        action: AdminAction.DELETE_CLUB,
        targetResource: id,
      },
    });
    return { success: true };
  }
}
