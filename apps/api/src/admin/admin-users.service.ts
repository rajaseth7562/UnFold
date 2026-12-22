import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  UserStatus,
  AdminAction,
  Prisma,
  CollegeVerificationStatus,
  UserRole,
} from '@prisma/client';

@Injectable()
export class AdminUsersService {
  constructor(private readonly prisma: PrismaService) {}

  async listUsers(filters: {
    search?: string;
    status?: string;
    role?: string;
    collegeId?: string;
    verificationStatus?: string;
  }) {
    const where: Prisma.UserWhereInput = {};
    if (filters.search) {
      where.OR = [
        { email: { contains: filters.search, mode: 'insensitive' } },
        { profile: { displayName: { contains: filters.search, mode: 'insensitive' } } },
      ];
    }
    if (filters.status) {
      where.status = filters.status as UserStatus;
    }
    if (filters.role) {
      where.role = filters.role as UserRole;
    }
    if (filters.collegeId) {
      where.collegeVerification = { collegeId: filters.collegeId };
    }
    if (filters.verificationStatus) {
      if (filters.verificationStatus === 'UNVERIFIED') {
        where.OR = [
          { collegeVerification: null },
          { collegeVerification: { status: { not: 'VERIFIED' } } },
        ];
      } else {
        where.collegeVerification = {
          status: filters.verificationStatus as CollegeVerificationStatus,
        };
      }
    }

    return this.prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        status: true,
        role: true,
        createdAt: true,
        profile: { select: { displayName: true, profilePhotoId: true, avatarConfig: true } },
        collegeVerification: {
          select: {
            status: true,
            verifiedAt: true,
            college: { select: { shortName: true, officialName: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async getUser(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        profile: true,
        collegeVerification: {
          include: { college: true, attempts: { orderBy: { createdAt: 'desc' }, take: 10 } },
        },
      },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateUserStatus(id: string, status: UserStatus, adminId: string) {
    const user = await this.prisma.user.update({
      where: { id },
      data: { status },
    });
    let action: AdminAction = AdminAction.OTHER;
    if (status === 'SUSPENDED') action = AdminAction.SUSPEND_USER;
    if (status === 'ACTIVE') action = AdminAction.UNSUSPEND_USER;
    if (status === 'DELETED') action = AdminAction.BAN_USER;

    await this.prisma.auditLog.create({
      data: {
        adminId,
        action,
        targetResource: id,
        metadata: { updatedStatus: status },
      },
    });
    return user;
  }

  async deleteUser(id: string, adminId: string) {
    const user = await this.prisma.user.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: {
        adminId,
        action: AdminAction.DELETE_USER,
        targetResource: id,
        metadata: { userEmail: user.email },
      },
    });
    return { success: true };
  }

  async revokeVerification(id: string, adminId: string) {
    const verification = await this.prisma.collegeVerification.findUnique({
      where: { userId: id },
    });
    if (!verification || verification.status !== 'VERIFIED') {
      throw new BadRequestException('User is not verified');
    }
    await this.prisma.collegeVerification.update({
      where: { id: verification.id },
      data: { status: 'UNVERIFIED', verifiedAt: null, institutionalEmailHash: null },
    });
    await this.prisma.auditLog.create({
      data: {
        adminId,
        action: AdminAction.REVOKE_VERIFICATION,
        targetResource: id,
        metadata: { collegeVerificationId: verification.id },
      },
    });
    return { success: true };
  }

  async updateUserRole(id: string, role: string, adminId: string) {
    if (role !== 'ADMIN') {
      const adminCount = await this.prisma.user.count({ where: { role: 'ADMIN' } });
      const targetUser = await this.prisma.user.findUnique({ where: { id } });

      if (targetUser?.role === 'ADMIN' && adminCount <= 1) {
        throw new BadRequestException('Cannot remove the last administrator');
      }
    }

    const user = await this.prisma.user.update({
      where: { id },
      data: { role: role as UserRole },
    });

    await this.prisma.auditLog.create({
      data: {
        adminId,
        action: AdminAction.OTHER,
        targetResource: id,
        metadata: { updatedRole: role },
      },
    });
    return user;
  }
}
