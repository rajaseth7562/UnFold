import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { EventStatus, EventParticipationStatus } from '@prisma/client';

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, createEventDto: CreateEventDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { collegeVerification: true },
    });

    if (user?.collegeVerification?.status !== 'VERIFIED') {
      throw new ForbiddenException('Must be verified to create an event');
    }

    const { images, ...eventData } = createEventDto;

    return this.prisma.event.create({
      data: {
        name: eventData.name,
        shortDescription: eventData.shortDescription,
        description: eventData.description,
        startTime: eventData.startTime,
        endTime: eventData.endTime,
        location: eventData.location,
        category: eventData.category,
        organizerName: eventData.organizerName,
        organizerClubId: eventData.organizerClubId,
        creatorId: userId,
        collegeId: user.collegeVerification.collegeId,
        status: EventStatus.UPCOMING,
        ...(images && images.length > 0
          ? {
              images: {
                create: images.map((url, i) => ({ url, order: i })),
              },
            }
          : {}),
      },
    });
  }

  async findAll(collegeId?: string, query?: string, status?: EventStatus, includePast = false) {
    const where: Record<string, unknown> = {};

    if (collegeId) {
      where.collegeId = collegeId;
    }

    if (status) {
      where.status = status;
    }

    if (!includePast) {
      const now = new Date();
      where.AND = [
        {
          OR: [{ startTime: { gte: now } }, { endTime: { gte: now } }],
        },
      ];
    }

    if (query) {
      where.OR = [
        { name: { contains: query, mode: 'insensitive' } },
        { shortDescription: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
      ];
    }

    return this.prisma.event.findMany({
      where,
      include: {
        creator: {
          include: { profile: true },
        },
        organizerClub: true,
        _count: {
          select: { participations: true },
        },
        images: {
          orderBy: { order: 'asc' },
        },
      },
      orderBy: { startTime: 'asc' },
    });
  }

  async findOne(id: string, userId?: string) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: {
        creator: {
          include: { profile: true },
        },
        organizerClub: true,
        _count: {
          select: { participations: true },
        },
        images: {
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    let userParticipation = null;
    if (userId) {
      userParticipation = await this.prisma.eventParticipation.findUnique({
        where: {
          eventId_userId: {
            eventId: id,
            userId,
          },
        },
      });
    }

    return { ...event, userParticipation };
  }

  async update(id: string, userId: string, updateEventDto: UpdateEventDto) {
    const event = await this.prisma.event.findUnique({ where: { id } });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    if (event.creatorId !== userId) {
      throw new ForbiddenException('You can only edit your own events');
    }

    const { images, ...updateData } = updateEventDto;

    return this.prisma.event.update({
      where: { id },
      data: {
        name: updateData.name,
        shortDescription: updateData.shortDescription,
        description: updateData.description,
        startTime: updateData.startTime,
        endTime: updateData.endTime,
        location: updateData.location,
        category: updateData.category,
        organizerName: updateData.organizerName,
        organizerClubId: updateData.organizerClubId,
        ...(images !== undefined
          ? {
              images: {
                deleteMany: {},
                create: images.map((url, i) => ({ url, order: i })),
              },
            }
          : {}),
      },
    });
  }

  async cancel(id: string, userId: string) {
    const event = await this.prisma.event.findUnique({ where: { id } });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    if (event.creatorId !== userId) {
      // Allow admins in the future, for now only creator
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (user?.role !== 'ADMIN') {
         throw new ForbiddenException('You can only cancel your own events');
      }
    }

    return this.prisma.event.update({
      where: { id },
      data: { status: EventStatus.CANCELLED },
    });
  }

  async setParticipation(id: string, userId: string, status: EventParticipationStatus) {
    const event = await this.prisma.event.findUnique({ where: { id } });
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    if (event.status === EventStatus.CANCELLED) {
      throw new BadRequestException('Cannot participate in a cancelled event');
    }

    return this.prisma.eventParticipation.upsert({
      where: {
        eventId_userId: {
          eventId: id,
          userId,
        },
      },
      update: { status },
      create: {
        eventId: id,
        userId,
        status,
      },
    });
  }

  async removeParticipation(id: string, userId: string) {
    const participation = await this.prisma.eventParticipation.findUnique({
      where: { eventId_userId: { eventId: id, userId } },
    });

    if (!participation) {
      throw new NotFoundException('Participation not found');
    }

    return this.prisma.eventParticipation.delete({
      where: { eventId_userId: { eventId: id, userId } },
    });
  }

  async getParticipants(id: string) {
    const event = await this.prisma.event.findUnique({ where: { id } });
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const participations = await this.prisma.eventParticipation.findMany({
      where: { eventId: id },
      include: {
        user: {
          include: { profile: true },
        },
      },
    });

    return participations.map(p => ({
      status: p.status,
      user: {
        id: p.user.id,
        displayName: p.user.profile?.displayName,
        profilePhotoId: p.user.profile?.profilePhotoId,
      }
    }));
  }
}
