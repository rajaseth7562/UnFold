import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  BadRequestException,
  forwardRef,
  Inject,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MessageType } from '@prisma/client';
import { MessagesGateway } from './messages.gateway';

@Injectable()
export class MessagesService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => MessagesGateway))
    private readonly gateway: MessagesGateway,
  ) {}

  private async checkConnection(userId: string, targetUserId: string) {
    const connection = await this.prisma.connection.findFirst({
      where: {
        OR: [
          { senderId: userId, recipientId: targetUserId },
          { senderId: targetUserId, recipientId: userId },
        ],
        status: 'CONNECTED',
      },
    });

    if (!connection) {
      throw new ForbiddenException('You can only message people you are connected with.');
    }
  }

  async findOrCreateConversation(userId: string, targetUserId: string) {
    if (userId === targetUserId) {
      throw new BadRequestException('Cannot start a conversation with yourself.');
    }

    const [participantAId, participantBId] =
      userId < targetUserId ? [userId, targetUserId] : [targetUserId, userId];

    let conversation = await this.prisma.conversation.findUnique({
      where: {
        participantAId_participantBId: { participantAId, participantBId },
      },
    });

    const connection = await this.prisma.connection.findFirst({
      where: {
        OR: [
          { senderId: userId, recipientId: targetUserId },
          { senderId: targetUserId, recipientId: userId },
        ],
        status: 'CONNECTED',
      },
    });
    const isConnected = !!connection;

    if (conversation) {
      return { ...conversation, isConnected };
    }

    if (!isConnected) {
      throw new ForbiddenException('You can only message people you are connected with.');
    }

    conversation = await this.prisma.conversation.create({
      data: { participantAId, participantBId },
    });

    return { ...conversation, isConnected: true };
  }

  async getConversations(userId: string) {
    const conversations = await this.prisma.conversation.findMany({
      where: {
        OR: [{ participantAId: userId }, { participantBId: userId }],
      },
      include: {
        participantA: {
          select: {
            id: true,
            profile: { select: { displayName: true, profilePhotoId: true, avatarConfig: true } },
          },
        },
        participantB: {
          select: {
            id: true,
            profile: { select: { displayName: true, profilePhotoId: true, avatarConfig: true } },
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
        _count: {
          select: {
            messages: {
              where: {
                senderId: { not: userId },
                isRead: false,
              },
            },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return conversations
      .map((conv) => {
        const isParticipantA = conv.participantAId === userId;
        const otherUser = isParticipantA ? conv.participantB : conv.participantA;
        const deletedAt = isParticipantA ? conv.participantADeletedAt : conv.participantBDeletedAt;
        const clearedAt = isParticipantA ? conv.participantAClearedAt : conv.participantBClearedAt;
        const muted = isParticipantA ? conv.participantAMuted : conv.participantBMuted;
        const theme = isParticipantA ? conv.participantATheme : conv.participantBTheme;
        const isBlockedByMe = isParticipantA ? conv.participantABlocked : conv.participantBBlocked;
        const isBlockedByThem = isParticipantA ? conv.participantBBlocked : conv.participantABlocked;

        let lastMessage: any = conv.messages[0] || null;

        // If the conversation was deleted and no new messages came since then, hide it
        if (deletedAt && (!lastMessage || lastMessage.createdAt <= deletedAt)) {
          return null;
        }

        // If the chat was cleared and the last message was before clear, hide the last message
        if (clearedAt && lastMessage && lastMessage.createdAt <= clearedAt) {
          lastMessage = null;
        }

        return {
          id: conv.id,
          otherUser: {
            id: otherUser.id,
            displayName: otherUser.profile?.displayName,
            profilePhotoId: otherUser.profile?.profilePhotoId,
            avatarConfig: otherUser.profile?.avatarConfig,
          },
          lastMessage,
          unreadCount: conv._count.messages,
          updatedAt: conv.updatedAt,
          muted,
          theme,
          isBlockedByMe,
          isBlockedByThem,
        };
      })
      .filter((c) => c !== null);
  }

  async getConversationMessages(userId: string, conversationId: string) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) throw new NotFoundException('Conversation not found.');
    if (conversation.participantAId !== userId && conversation.participantBId !== userId) {
      throw new ForbiddenException('You are not a participant in this conversation.');
    }

    await this.markAsRead(userId, conversationId);

    const isParticipantA = conversation.participantAId === userId;
    const deletedAt = isParticipantA ? conversation.participantADeletedAt : conversation.participantBDeletedAt;
    const clearedAt = isParticipantA ? conversation.participantAClearedAt : conversation.participantBClearedAt;
    
    // Whichever is later: deletedAt or clearedAt
    let hideBefore = null;
    if (deletedAt || clearedAt) {
      if (deletedAt && clearedAt) {
        hideBefore = deletedAt > clearedAt ? deletedAt : clearedAt;
      } else {
        hideBefore = deletedAt || clearedAt;
      }
    }

    const messages = await this.prisma.message.findMany({
      where: {
        conversationId,
        ...(hideBefore ? { createdAt: { gt: hideBefore } } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return messages.reverse();
  }

  async sendMessage(userId: string, conversationId: string, content: string, type: MessageType = 'TEXT', metadata: any = null) {
    const trimmed = content?.trim();
    if (type === 'TEXT' && !trimmed) throw new BadRequestException('Message cannot be empty.');
    if (trimmed && trimmed.length > 2000) throw new BadRequestException('Message is too long.');

    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) throw new NotFoundException('Conversation not found.');
    if (conversation.participantAId !== userId && conversation.participantBId !== userId) {
      throw new ForbiddenException('You are not a participant in this conversation.');
    }

    if (conversation.participantABlocked || conversation.participantBBlocked) {
      throw new ForbiddenException('Cannot send message. User is blocked.');
    }

    const otherUserId =
      conversation.participantAId === userId
        ? conversation.participantBId
        : conversation.participantAId;

    await this.checkConnection(userId, otherUserId);

    const message = await this.prisma.message.create({
      data: {
        conversationId,
        senderId: userId,
        type,
        content: trimmed || '',
        metadata: metadata ? metadata : undefined,
      },
    });

    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    // Emit real-time event to both participants
    this.gateway.emitNewMessage([conversation.participantAId, conversation.participantBId], message);

    return message;
  }

  async markAsRead(userId: string, conversationId: string) {
    await this.prisma.message.updateMany({
      where: {
        conversationId,
        senderId: { not: userId },
        isRead: false,
      },
      data: { isRead: true },
    });
  }

  async updateSettings(userId: string, conversationId: string, settings: { muted?: boolean; theme?: string }) {
    const conversation = await this.prisma.conversation.findUnique({ where: { id: conversationId }});
    if (!conversation) throw new NotFoundException();
    
    const isA = conversation.participantAId === userId;
    if (!isA && conversation.participantBId !== userId) throw new ForbiddenException();

    const data: any = {};
    if (settings.muted !== undefined) {
      if (isA) data.participantAMuted = settings.muted;
      else data.participantBMuted = settings.muted;
    }
    if (settings.theme !== undefined) {
      if (isA) data.participantATheme = settings.theme;
      else data.participantBTheme = settings.theme;
    }

    await this.prisma.conversation.update({
      where: { id: conversationId },
      data,
    });
    return { success: true };
  }

  async clearChat(userId: string, conversationId: string) {
    const conversation = await this.prisma.conversation.findUnique({ where: { id: conversationId }});
    if (!conversation) throw new NotFoundException();
    
    const isA = conversation.participantAId === userId;
    if (!isA && conversation.participantBId !== userId) throw new ForbiddenException();

    const data: any = {};
    if (isA) data.participantAClearedAt = new Date();
    else data.participantBClearedAt = new Date();

    await this.prisma.conversation.update({
      where: { id: conversationId },
      data,
    });
    return { success: true };
  }

  async deleteConversation(userId: string, conversationId: string) {
    const conversation = await this.prisma.conversation.findUnique({ where: { id: conversationId }});
    if (!conversation) throw new NotFoundException();
    
    const isA = conversation.participantAId === userId;
    if (!isA && conversation.participantBId !== userId) throw new ForbiddenException();

    const data: any = {};
    if (isA) data.participantADeletedAt = new Date();
    else data.participantBDeletedAt = new Date();

    await this.prisma.conversation.update({
      where: { id: conversationId },
      data,
    });
    return { success: true };
  }

  async setBlockStatus(userId: string, conversationId: string, blocked: boolean) {
    const conversation = await this.prisma.conversation.findUnique({ where: { id: conversationId }});
    if (!conversation) throw new NotFoundException();
    
    const isA = conversation.participantAId === userId;
    if (!isA && conversation.participantBId !== userId) throw new ForbiddenException();

    const data: any = {};
    if (isA) data.participantABlocked = blocked;
    else data.participantBBlocked = blocked;

    await this.prisma.conversation.update({
      where: { id: conversationId },
      data,
    });
    return { success: true };
  }
}
