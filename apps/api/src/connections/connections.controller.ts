import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser, AuthenticatedUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ConnectionsService } from './connections.service';

@UseGuards(JwtAuthGuard)
@Controller('connections')
export class ConnectionsController {
  constructor(private readonly connections: ConnectionsService) {}

  @Post('request')
  async sendRequest(
    @CurrentUser() user: AuthenticatedUser,
    @Body('userId', new ParseUUIDPipe()) targetUserId: string,
  ) {
    return { data: await this.connections.sendRequest(user.id, targetUserId) };
  }

  @Get('requests')
  async getIncomingRequests(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.connections.getIncomingRequests(user.id) };
  }

  @Get('sent')
  async getSentRequests(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.connections.getSentRequests(user.id) };
  }

  @Get()
  async getConnections(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.connections.getConnections(user.id) };
  }

  @Get('status/:userId')
  async getConnectionStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Param('userId', new ParseUUIDPipe()) targetUserId: string,
  ) {
    const status = await this.connections.getConnectionStatus(user.id, targetUserId);
    return { data: { status } };
  }

  @Post('request/:requestId/accept')
  async acceptRequest(
    @CurrentUser() user: AuthenticatedUser,
    @Param('requestId', new ParseUUIDPipe()) requestId: string,
  ) {
    return { data: await this.connections.acceptRequest(user.id, requestId) };
  }

  @Post('request/:requestId/decline')
  async declineRequest(
    @CurrentUser() user: AuthenticatedUser,
    @Param('requestId', new ParseUUIDPipe()) requestId: string,
  ) {
    return { data: await this.connections.declineRequest(user.id, requestId) };
  }

  @Delete('request/:userId')
  async cancelRequest(
    @CurrentUser() user: AuthenticatedUser,
    @Param('userId', new ParseUUIDPipe()) targetUserId: string,
  ) {
    return { data: await this.connections.cancelRequest(user.id, targetUserId) };
  }

  @Delete(':userId')
  async removeConnection(
    @CurrentUser() user: AuthenticatedUser,
    @Param('userId', new ParseUUIDPipe()) targetUserId: string,
  ) {
    return { data: await this.connections.removeConnection(user.id, targetUserId) };
  }
}
