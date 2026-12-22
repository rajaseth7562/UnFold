import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
// @ts-expect-error multer is not installed with typings
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser, CurrentUser } from '../auth/current-user.decorator';
import { EventStatus, EventParticipationStatus } from '@prisma/client';

@UseGuards(JwtAuthGuard)
@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  async create(@CurrentUser() user: AuthenticatedUser, @Body() createEventDto: CreateEventDto) {
    const event = await this.eventsService.create(user.id, createEventDto);
    return { data: event, message: 'Event created successfully' };
  }

  @Get()
  async findAll(
    @Query('collegeId') collegeId?: string,
    @Query('q') query?: string,
    @Query('status') status?: EventStatus,
    @Query('includePast') includePast?: string,
  ) {
    const events = await this.eventsService.findAll(
      collegeId,
      query,
      status,
      includePast === 'true',
    );
    return { data: events };
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const event = await this.eventsService.findOne(id, user.id);
    return { data: event };
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() updateEventDto: UpdateEventDto,
  ) {
    const event = await this.eventsService.update(id, user.id, updateEventDto);
    return { data: event, message: 'Event updated successfully' };
  }

  @Post(':id/cancel')
  async cancel(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const event = await this.eventsService.cancel(id, user.id);
    return { data: event, message: 'Event cancelled successfully' };
  }

  @Post(':id/participation')
  async setParticipation(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body('status') status: EventParticipationStatus,
  ) {
    const participation = await this.eventsService.setParticipation(id, user.id, status);
    return { data: participation, message: 'Participation updated successfully' };
  }

  @Delete(':id/participation')
  async removeParticipation(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    await this.eventsService.removeParticipation(id, user.id);
    return { message: 'Participation removed successfully' };
  }

  @Get(':id/participants')
  async getParticipants(@Param('id') id: string) {
    const participants = await this.eventsService.getParticipants(id);
    return { data: participants };
  }

  @Post('images')
  @UseInterceptors(
    FilesInterceptor('images', 4, {
      storage: diskStorage({
        destination: join(process.cwd(), '../web/public/uploads/events'),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        filename: (req: any, file: any, cb: any) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `${uniqueSuffix}${ext}`);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      fileFilter: (req: any, file: any, cb: any) => {
        if (!file.mimetype.match(/^image\/(jpeg|png|webp|gif)$/)) {
          return cb(new BadRequestException('Only image files are allowed!'), false);
        }
        cb(null, true);
      },
    }),
  )
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async uploadImages(@UploadedFiles() files: any[]) {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files uploaded');
    }
    const photoUrls = files.map((file) => `/uploads/events/${file.filename}`);
    return { data: { photoUrls } };
  }
}
