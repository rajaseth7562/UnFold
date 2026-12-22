import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
// @ts-expect-error multer is not installed with typings
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { ClubsService } from './clubs.service';
import { CreateClubDto } from './dto/create-club.dto';
import { UpdateClubDto } from './dto/update-club.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../auth/current-user.decorator';


@Controller('clubs')
@UseGuards(JwtAuthGuard)
export class ClubsController {
  constructor(private readonly clubsService: ClubsService) {}

  @Post()
  async create(
    @Body() createClubDto: CreateClubDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return { data: await this.clubsService.create(createClubDto, user.id) };
  }

  @Post('images')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: join(process.cwd(), '../web/public/uploads/clubs'),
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
  async uploadImage(@UploadedFile() file: any) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    const photoUrl = `/uploads/clubs/${file.filename}`;
    return { data: { photoUrl } };
  }

  @Get()
  async findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query('search') search?: string,
    @Query('category') category?: string,
  ) {
    return { data: await this.clubsService.findAll(user.id, search, category) };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return { data: await this.clubsService.findOne(id) };
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateClubDto: UpdateClubDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return { data: await this.clubsService.update(id, updateClubDto, user.id) };
  }

  @Post(':id/archive')
  async archive(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return { data: await this.clubsService.remove(id, user.id) };
  }

  @Post(':id/membership')
  async join(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return { data: await this.clubsService.join(id, user.id) };
  }

  @Delete(':id/membership')
  async leave(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return { data: await this.clubsService.leave(id, user.id) };
  }

  @Get(':id/members')
  async getMembers(@Param('id') id: string) {
    return { data: await this.clubsService.getMembers(id) };
  }

  @Delete(':id/members/:userId')
  async removeMember(
    @Param('id') id: string,
    @Param('userId') targetUserId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return { data: await this.clubsService.removeMember(id, targetUserId, user.id) };
  }
}
