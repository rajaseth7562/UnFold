import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuthenticatedUser, CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DiscoverService } from './discover.service';

@UseGuards(JwtAuthGuard)
@Controller('discover')
export class DiscoverController {
  constructor(private readonly discoverService: DiscoverService) {}

  @Get('global')
  async getGlobalSearch(@CurrentUser() user: AuthenticatedUser, @Query('q') query: string) {
    const results = await this.discoverService.getGlobalSearch(user.id, query);
    return { data: results };
  }

  @Get('people')
  async getPeople(
    @CurrentUser() user: AuthenticatedUser,
    @Query('q') query?: string,
    @Query('collegeId') collegeId?: string,
    @Query('limit') limit?: string,
  ) {
    const people = await this.discoverService.getPeople(user.id, query, {
      collegeId,
      limit,
    });
    return { data: people };
  }

  @Get('events')
  async getEvents(
    @Query('q') query?: string,
    @Query('collegeId') collegeId?: string,
    @Query('status') status?: string,
    @Query('limit') limit?: string,
  ) {
    const events = await this.discoverService.getEvents(query, {
      collegeId,
      status,
      limit,
    });
    return { data: events };
  }

  @Get('Clubs')
  async getClubs(
    @Query('q') query?: string,
    @Query('collegeId') collegeId?: string,
    @Query('limit') limit?: string,
  ) {
    const Clubs = await this.discoverService.getClubs(query, {
      collegeId,
      limit,
    });
    return { data: Clubs };
  }
}
