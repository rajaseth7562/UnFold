import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AdminAction, Prisma, EventStatus } from '@prisma/client';

@Injectable()
export class AdminEventsService {
  constructor(private readonly prisma: PrismaService) {}

  async listEvents(filters: { search?: string; status?: string; collegeId?: string }) {
    const where: Prisma.EventWhereInput = {};
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.status) {
      where.status = filters.status as EventStatus;
    }
    if (filters.collegeId) {
      where.collegeId = filters.collegeId;
    }

    return this.prisma.event.findMany({
      where,
      select: {
        id: true,
        name: true,
        status: true,
        startTime: true,
        createdAt: true,
        college: { select: { shortName: true, officialName: true } },
        creator: { select: { email: true, profile: { select: { displayName: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async getEvent(id: string) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: {
        college: true,
        creator: { select: { email: true, profile: true } },
      },
    });
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }

  async updateEventStatus(id: string, status: string, adminId: string) {
    const event = await this.prisma.event.update({
      where: { id },
      data: { status: status as EventStatus },
    });
    await this.prisma.auditLog.create({
      data: {
        adminId,
        action: AdminAction.OTHER,
        targetResource: id,
        metadata: { updatedEventStatus: status },
      },
    });
    return event;
  }

  async deleteEvent(id: string, adminId: string) {
    await this.prisma.event.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: {
        adminId,
        action: AdminAction.DELETE_EVENT,
        targetResource: id,
      },
    });
    return { success: true };
  }
}
