import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateClubDto } from './dto/create-club.dto';
import { UpdateClubDto } from './dto/update-club.dto';
import { MembershipStatus, Prisma } from '@prisma/client';

@Injectable()
export class ClubsService {
  constructor(private prisma: PrismaService) {}

  async create(createClubDto: CreateClubDto, userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { collegeVerification: true },
    });

    if (user?.collegeVerification?.status !== 'VERIFIED') {
      throw new ForbiddenException('Must be verified to create a club');
    }

    return this.prisma.club.create({
      data: {
        ...createClubDto,
        ownerId: userId,
        collegeId: user.collegeVerification.collegeId,
      },
    });
  }

  async findAll(userId: string, search?: string, category?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { collegeVerification: true },
    });

    if (user?.collegeVerification?.status !== 'VERIFIED') {
      return [];
    }

    const where: Prisma.ClubWhereInput = { collegeId: user.collegeVerification.collegeId, status: 'ACTIVE' };
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { shortDescription: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (category) {
      where.category = category as any;
    }

    return this.prisma.club.findMany({
      where,
      include: {
        _count: {
          select: { members: true, events: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const club = await this.prisma.club.findUnique({
      where: { id },
      include: {
        owner: {
          select: {
            id: true,
            profile: {
              select: {
                displayName: true,
                profilePhotoId: true,
              }
            }
          }
        },
        _count: {
          select: { members: true, events: true },
        },
        events: {
          take: 5,
          where: {
            OR: [{ startTime: { gte: new Date() } }, { endTime: { gte: new Date() } }],
          },
          orderBy: { startTime: 'asc' },
        }
      },
    });

    if (!club) throw new NotFoundException('Club not found');
    return club;
  }

  async update(id: string, updateClubDto: UpdateClubDto, userId: string) {
    const club = await this.prisma.club.findUnique({ where: { id } });
    if (!club) throw new NotFoundException('Club not found');
    if (club.ownerId !== userId) throw new ForbiddenException('Only the owner can update the club');

    return this.prisma.club.update({
      where: { id },
      data: updateClubDto,
    });
  }

  async remove(id: string, userId: string) {
    const club = await this.prisma.club.findUnique({ where: { id } });
    if (!club) throw new NotFoundException('Club not found');
    if (club.ownerId !== userId) throw new ForbiddenException('Only the owner can delete the club');

    return this.prisma.club.update({
      where: { id },
      data: { status: 'ARCHIVED' },
    });
  }

  async join(id: string, userId: string) {
    const club = await this.prisma.club.findUnique({ where: { id } });
    if (!club) throw new NotFoundException('Club not found');

    const existingMembership = await this.prisma.clubMembership.findUnique({
      where: { clubId_userId: { clubId: id, userId } },
    });

    if (existingMembership) {
      throw new BadRequestException('Already a member');
    }

    return this.prisma.clubMembership.create({
      data: {
        clubId: id,
        userId: userId,
        status: MembershipStatus.MEMBER,
      },
    });
  }

  async leave(id: string, userId: string) {
    const membership = await this.prisma.clubMembership.findUnique({
      where: { clubId_userId: { clubId: id, userId } },
    });

    if (!membership) {
      throw new BadRequestException('Not a member');
    }

    return this.prisma.clubMembership.delete({
      where: { clubId_userId: { clubId: id, userId } },
    });
  }

  async getMembers(id: string) {
    return this.prisma.clubMembership.findMany({
      where: { clubId: id, status: MembershipStatus.MEMBER },
      include: {
        user: {
          select: {
            id: true,
            profile: {
              select: {
                displayName: true,
                profilePhotoId: true,
                bio: true,
                courseProgram: true,
                academicYear: true,
              }
            }
          }
        }
      },
    });
  }

  async removeMember(clubId: string, targetUserId: string, ownerId: string) {
    const club = await this.prisma.club.findUnique({ where: { id: clubId } });
    if (!club) throw new NotFoundException('Club not found');
    if (club.ownerId !== ownerId) throw new ForbiddenException('Only the owner can remove members');
    if (club.ownerId === targetUserId) throw new BadRequestException('Owner cannot be removed');

    return this.prisma.clubMembership.delete({
      where: { clubId_userId: { clubId, userId: targetUserId } },
    });
  }
}
