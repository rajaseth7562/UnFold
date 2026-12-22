import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ConnectionStatus } from '@prisma/client';

@Injectable()
export class ConnectionsService {
  constructor(private prisma: PrismaService) {}

  async sendRequest(senderId: string, recipientId: string) {
    if (senderId === recipientId) throw new BadRequestException('Cannot connect to yourself');

    // Check if recipient exists
    const recipient = await this.prisma.user.findUnique({ where: { id: recipientId } });
    if (!recipient) throw new NotFoundException('Recipient not found');

    // Check existing connection
    const existing = await this.prisma.connection.findFirst({
      where: {
        OR: [
          { senderId, recipientId },
          { senderId: recipientId, recipientId: senderId },
        ],
      },
    });

    if (existing) {
      if (existing.status === ConnectionStatus.CONNECTED)
        throw new BadRequestException('Already connected');
      throw new BadRequestException('A connection request already exists between these users');
    }

    return this.prisma.connection.create({
      data: {
        senderId,
        recipientId,
        status: ConnectionStatus.PENDING,
      },
    });
  }

  async acceptRequest(userId: string, requestId: string) {
    const request = await this.prisma.connection.findUnique({ where: { id: requestId } });
    if (!request || request.recipientId !== userId)
      throw new NotFoundException('Request not found');
    if (request.status !== ConnectionStatus.PENDING)
      throw new BadRequestException('Request is not pending');

    return this.prisma.connection.update({
      where: { id: requestId },
      data: { status: ConnectionStatus.CONNECTED },
    });
  }

  async declineRequest(userId: string, requestId: string) {
    const request = await this.prisma.connection.findUnique({ where: { id: requestId } });
    if (!request || request.recipientId !== userId)
      throw new NotFoundException('Request not found');

    await this.prisma.connection.delete({ where: { id: requestId } });
    return { success: true };
  }

  async cancelRequest(userId: string, targetUserId: string) {
    const request = await this.prisma.connection.findUnique({
      where: { senderId_recipientId: { senderId: userId, recipientId: targetUserId } },
    });
    if (!request || request.status !== ConnectionStatus.PENDING)
      throw new NotFoundException('Pending request not found');

    await this.prisma.connection.delete({ where: { id: request.id } });
    return { success: true };
  }

  async removeConnection(userId: string, targetUserId: string) {
    const connection = await this.prisma.connection.findFirst({
      where: {
        status: ConnectionStatus.CONNECTED,
        OR: [
          { senderId: userId, recipientId: targetUserId },
          { senderId: targetUserId, recipientId: userId },
        ],
      },
    });

    if (!connection) throw new NotFoundException('Connection not found');
    await this.prisma.connection.delete({ where: { id: connection.id } });
    return { success: true };
  }

  async getConnectionStatus(userId: string, targetUserId: string) {
    if (userId === targetUserId) return 'NONE';

    const connection = await this.prisma.connection.findFirst({
      where: {
        OR: [
          { senderId: userId, recipientId: targetUserId },
          { senderId: targetUserId, recipientId: userId },
        ],
      },
    });

    if (!connection) return 'NONE';
    if (connection.status === ConnectionStatus.CONNECTED) return 'CONNECTED';
    if (connection.senderId === userId) return 'PENDING_SENT';
    return 'PENDING_RECEIVED';
  }

  async getIncomingRequests(userId: string) {
    return this.prisma.connection.findMany({
      where: { recipientId: userId, status: ConnectionStatus.PENDING },
      include: {
        sender: {
          select: {
            id: true,
            profile: {
              select: {
                displayName: true,
                profilePhotoId: true,
                avatarConfig: true,
                courseProgram: true,
                academicYear: true,
              },
            },
            collegeVerification: {
              select: {
                status: true,
                college: { select: { officialName: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getSentRequests(userId: string) {
    return this.prisma.connection.findMany({
      where: { senderId: userId, status: ConnectionStatus.PENDING },
      include: {
        recipient: {
          select: {
            id: true,
            profile: {
              select: {
                displayName: true,
                profilePhotoId: true,
                avatarConfig: true,
                courseProgram: true,
                academicYear: true,
              },
            },
            collegeVerification: {
              select: {
                status: true,
                college: { select: { officialName: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getConnections(userId: string) {
    const connections = await this.prisma.connection.findMany({
      where: {
        status: ConnectionStatus.CONNECTED,
        OR: [{ senderId: userId }, { recipientId: userId }],
      },
      include: {
        sender: {
          select: {
            id: true,
            profile: {
              select: {
                displayName: true,
                profilePhotoId: true,
                avatarConfig: true,
                courseProgram: true,
                academicYear: true,
              },
            },
            collegeVerification: {
              select: { status: true, college: { select: { officialName: true } } },
            },
          },
        },
        recipient: {
          select: {
            id: true,
            profile: {
              select: {
                displayName: true,
                profilePhotoId: true,
                avatarConfig: true,
                courseProgram: true,
                academicYear: true,
              },
            },
            collegeVerification: {
              select: { status: true, college: { select: { officialName: true } } },
            },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return connections.map((conn) => {
      const isSender = conn.senderId === userId;
      const otherUser = isSender ? conn.recipient : conn.sender;
      return {
        id: conn.id,
        connectedAt: conn.updatedAt,
        user: otherUser,
      };
    });
  }
}
