import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DiscoverService {
  constructor(private readonly prisma: PrismaService) {}

  async getPeople(userId: string, query?: string, filters?: Record<string, unknown>) {
    // 1. Get current user's college verification
    const currentUser = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { collegeVerification: true },
    });

    const userCollegeId =
      currentUser?.collegeVerification?.status === 'VERIFIED'
        ? currentUser.collegeVerification.collegeId
        : null;

    // Build the query
    const where: Record<string, unknown> = {
      status: 'ACTIVE',
      id: { not: userId },
      privacySettings: {
        discoveryEnabled: true,
      },
    };

    if (query) {
      where.OR = [
        { profile: { displayName: { contains: query, mode: 'insensitive' } } },
        { profile: { bio: { contains: query, mode: 'insensitive' } } },
        { profile: { courseProgram: { contains: query, mode: 'insensitive' } } },
        { profile: { interests: { hasSome: [query] } } },
      ];
    }

    if (filters?.collegeId) {
      where.collegeVerification = {
        status: 'VERIFIED',
        collegeId: filters.collegeId,
      };
    }

    const users = await this.prisma.user.findMany({
      where,
      include: {
        profile: true,
        collegeVerification: {
          include: {
            college: true,
          },
        },
      },
      take: filters?.limit ? parseInt(filters.limit as string, 10) : 20,
    });

    // Simple manual sort to prioritize same college
    if (userCollegeId && !filters?.collegeId) {
      users.sort((a, b) => {
        const aIsSame = a.collegeVerification?.collegeId === userCollegeId;
        const bIsSame = b.collegeVerification?.collegeId === userCollegeId;
        if (aIsSame && !bIsSame) return -1;
        if (!aIsSame && bIsSame) return 1;
        return 0;
      });
    }

    const userIds = users.map((u) => u.id);
    const connections = await this.prisma.connection.findMany({
      where: {
        OR: [
          { senderId: userId, recipientId: { in: userIds } },
          { senderId: { in: userIds }, recipientId: userId },
        ],
      },
    });

    return users.map((u) => {
      let connectionStatus = 'NONE';
      const conn = connections.find(
        (c) =>
          (c.senderId === userId && c.recipientId === u.id) ||
          (c.senderId === u.id && c.recipientId === userId),
      );
      if (conn) {
        if (conn.status === 'CONNECTED') connectionStatus = 'CONNECTED';
        else if (conn.senderId === userId) connectionStatus = 'PENDING_SENT';
        else connectionStatus = 'PENDING_RECEIVED';
      }

      return {
        id: u.id,
        displayName: u.profile?.displayName,
        profilePhotoId: u.profile?.profilePhotoId,
        avatarConfig: u.profile?.avatarConfig,
        bio: u.profile?.bio,
        interests: u.profile?.interests,
        courseProgram: u.profile?.courseProgram,
        academicYear: u.profile?.academicYear,
        college:
          u.collegeVerification?.status === 'VERIFIED' ? u.collegeVerification.college : null,
        connectionStatus,
      };
    });
  }

  async getEvents(query?: string, filters?: Record<string, unknown>) {
    const now = new Date();
    const where: Record<string, unknown> = {
      status: { in: ['UPCOMING', 'ONGOING', 'CANCELLED'] },
      AND: [
        {
          OR: [{ startTime: { gte: now } }, { endTime: { gte: now } }],
        },
      ],
    };

    if (query) {
      where.OR = [
        { name: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
      ];
    }

    if (filters?.collegeId) {
      where.collegeId = filters.collegeId;
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    const events = await this.prisma.event.findMany({
      where,
      include: {
        college: true,
        creator: {
          include: { profile: true },
        },
      },
      take: filters?.limit ? parseInt(filters.limit as string, 10) : 20,
      orderBy: { startTime: 'asc' }, // Assuming we want upcoming events
    });

    return events.map((e) => ({
      ...e,
      creator: {
        id: e.creator.id,
        displayName: e.creator.profile?.displayName,
      },
    }));
  }

  async getClubs(query?: string, filters?: Record<string, unknown>) {
    const where: Record<string, unknown> = {
      status: 'ACTIVE',
    };

    if (query) {
      where.OR = [
        { name: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
      ];
    }

    if (filters?.collegeId) {
      where.collegeId = filters.collegeId;
    }

    const Clubs = await this.prisma.club.findMany({
      where,
      include: {
        college: true,
      },
      take: filters?.limit ? parseInt(filters.limit as string, 10) : 20,
    });

    return Clubs;
  }

  async getGlobalSearch(userId: string, query: string) {
    if (!query) {
      return { people: [], events: [], Clubs: [] };
    }

    const [people, events, Clubs] = await Promise.all([
      this.getPeople(userId, query, { limit: 5 }),
      this.getEvents(query, { limit: 5 }),
      this.getClubs(query, { limit: 5 }),
    ]);

    return {
      people,
      events,
      Clubs,
    };
  }
}
