import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { CurrentUser, AuthenticatedUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { MessagesService } from './messages.service';
import { FileInterceptor } from '@nestjs/platform-express';
// @ts-expect-error multer is not installed with typings
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { MessageType } from '@prisma/client';

@UseGuards(JwtAuthGuard)
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get('conversations')
  async getConversations(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.messagesService.getConversations(user.id) };
  }

  @Post('conversations')
  async startConversation(
    @CurrentUser() user: AuthenticatedUser,
    @Body('recipientId', new ParseUUIDPipe()) targetUserId: string,
  ) {
    return { data: await this.messagesService.findOrCreateConversation(user.id, targetUserId) };
  }

  @Get('conversations/:id')
  async getConversationMessages(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe()) conversationId: string,
  ) {
    return { data: await this.messagesService.getConversationMessages(user.id, conversationId) };
  }

  @Post('conversations/:id/messages')
  async sendMessage(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe()) conversationId: string,
    @Body('content') content: string,
    @Body('type') type: MessageType = 'TEXT',
    @Body('metadata') metadata: any = null,
  ) {
    return { data: await this.messagesService.sendMessage(user.id, conversationId, content, type, metadata) };
  }

  @Post('conversations/:id/read')
  async markAsRead(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe()) conversationId: string,
  ) {
    await this.messagesService.markAsRead(user.id, conversationId);
    return { data: { success: true } };
  }

  @Patch('conversations/:id/settings')
  async updateSettings(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe()) conversationId: string,
    @Body() body: { muted?: boolean; theme?: string },
  ) {
    return { data: await this.messagesService.updateSettings(user.id, conversationId, body) };
  }

  @Post('conversations/:id/clear')
  async clearChat(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe()) conversationId: string,
  ) {
    return { data: await this.messagesService.clearChat(user.id, conversationId) };
  }

  @Post('conversations/:id/delete')
  async deleteConversation(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe()) conversationId: string,
  ) {
    return { data: await this.messagesService.deleteConversation(user.id, conversationId) };
  }

  @Post('conversations/:id/block')
  async setBlockStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe()) conversationId: string,
    @Body('blocked') blocked: boolean,
  ) {
    return { data: await this.messagesService.setBlockStatus(user.id, conversationId, blocked) };
  }

  @Post('conversations/:id/media')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: join(process.cwd(), '../web/public/uploads/messages'),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        filename: (req: any, file: any, cb: any) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `${uniqueSuffix}${ext}`);
        },
      }),
      limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit for messages
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      fileFilter: (req: any, file: any, cb: any) => {
        if (!file.mimetype.match(/^image\/(jpeg|png|webp|gif)$/)) {
          return cb(new BadRequestException('Only image files are allowed!'), false);
        }
        cb(null, true);
      },
    }),
  )
  async uploadMedia(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe()) conversationId: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    @UploadedFile() file: any,
  ) {
    if (!file) throw new BadRequestException('No file uploaded');
    const photoUrl = `/uploads/messages/${file.filename}`;
    
    // We instantly create an IMAGE message with this photo URL
    return { data: await this.messagesService.sendMessage(user.id, conversationId, 'Image', 'IMAGE', { url: photoUrl }) };
  }

  @Post('conversations/:id/background')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: join(process.cwd(), '../web/public/uploads/messages'),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        filename: (req: any, file: any, cb: any) => {
          const uniqueSuffix = Date.now() + '-bg-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `${uniqueSuffix}${ext}`);
        },
      }),
      limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      fileFilter: (req: any, file: any, cb: any) => {
        if (!file.mimetype.match(/^image\/(jpeg|png|webp)$/)) {
          return cb(new BadRequestException('Only image files are allowed!'), false);
        }
        cb(null, true);
      },
    }),
  )
  async uploadBackground(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe()) conversationId: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    @UploadedFile() file: any,
  ) {
    if (!file) throw new BadRequestException('No file uploaded');
    const photoUrl = `/uploads/messages/${file.filename}`;
    
    const themeStr = `custom:${photoUrl}`;
    return { data: await this.messagesService.updateSettings(user.id, conversationId, { theme: themeStr }) };
  }
}
