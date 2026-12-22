import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ProfilePresenter } from './profile.presenter';

@Injectable()
export class ProfilesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly presenter: ProfilePresenter,
  ) {}

  async getMine(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        profile: {
          select: {
            displayName: true,
            profilePhotoId: true,
            avatarConfig: true,
            dateOfBirth: true,
            courseProgram: true,
            academicYear: true,
            bio: true,
            interests: true,
            connectionIntents: true,
          },
        },
        privacySettings: { select: { discoveryEnabled: true, exploreIndiaVisible: true } },
        collegeVerification: {
          select: { status: true, college: { select: { officialName: true } } },
        },
      },
    });
    if (!user?.profile) throw new NotFoundException('Profile not found');
    return this.presenter.toOwner(user);
  }

  async updateMine(userId: string, input: UpdateProfileDto) {
    if (input.dateOfBirth) this.assertAdult(input.dateOfBirth);
    await this.prisma.profile.update({
      where: { userId },
      data: {
        displayName: input.displayName?.trim(),
        profilePhotoId: input.profilePhotoId !== undefined ? input.profilePhotoId : undefined,
        avatarConfig:
          input.avatarConfig !== undefined
            ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (input.avatarConfig as any)
            : undefined,
        dateOfBirth: input.dateOfBirth,
        bio: input.bio?.trim(),
        courseProgram: input.courseProgram?.trim(),
        academicYear: input.academicYear,
        interests: input.interests?.map((interest) => interest.trim()).filter(Boolean),
        connectionIntents: input.connectionIntents,
      },
    });
    return this.getMine(userId);
  }

  async getPublic(viewerUserId: string, targetUserId: string) {
    if (viewerUserId === targetUserId) throw new NotFoundException('Public profile not found');
    const user = await this.prisma.user.findUnique({
      where: { id: targetUserId },
      select: {
        profile: {
          select: {
            displayName: true,
            profilePhotoId: true,
            avatarConfig: true,
            dateOfBirth: true,
            courseProgram: true,
            academicYear: true,
            bio: true,
            interests: true,
            connectionIntents: true,
          },
        },
        privacySettings: { select: { discoveryEnabled: true } },
        collegeVerification: {
          select: { status: true, college: { select: { officialName: true } } },
        },
      },
    });
    if (!user?.profile || !user.privacySettings?.discoveryEnabled) {
      throw new NotFoundException('Public profile not found');
    }

    const connection = await this.prisma.connection.findFirst({
      where: {
        OR: [
          { senderId: viewerUserId, recipientId: targetUserId },
          { senderId: targetUserId, recipientId: viewerUserId },
        ],
      },
    });

    let connectionStatus = 'NONE';
    if (connection) {
      if (connection.status === 'CONNECTED') connectionStatus = 'CONNECTED';
      else if (connection.senderId === viewerUserId) connectionStatus = 'PENDING_SENT';
      else connectionStatus = 'PENDING_RECEIVED';
    }

    const result = this.presenter.toPublic(user);
    return { ...result, connectionStatus };
  }

  private assertAdult(dateOfBirth: Date) {
    const today = new Date();
    const cutoff = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
    if (dateOfBirth > cutoff) throw new BadRequestException('You must be at least 18 years old');
  }
}
