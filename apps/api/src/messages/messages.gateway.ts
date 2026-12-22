import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  },
})
export class MessagesGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(MessagesGateway.name);

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const authHeader = client.handshake.headers.authorization;
      const cookieHeader = client.handshake.headers.cookie;
      let token = null;

      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
      } else if (cookieHeader) {
        const match = cookieHeader.split(';').find((c: string) => c.trim().startsWith('Authentication='));
        if (match) {
          token = match.split('=')[1];
        }
      }

      if (!token) {
        throw new Error('No authentication token found');
      }

      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get('JWT_SECRET'),
      });

      const userId = payload.sub;
      client.data.userId = userId;

      // Join a user-specific room
      client.join(`user:${userId}`);
      this.logger.log(`Client connected and joined user:${userId}`);
    } catch (error) {
      this.logger.warn(`Unauthorized connection attempt: ${error instanceof Error ? error.message : 'Unknown error'}`);
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.data.userId}`);
  }

  // Emit a message to specific users
  emitNewMessage(userIds: string[], message: any) {
    for (const userId of userIds) {
      this.server.to(`user:${userId}`).emit('newMessage', message);
    }
  }
}
