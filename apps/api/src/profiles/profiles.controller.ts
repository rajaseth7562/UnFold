import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
// @ts-expect-error multer is not installed with typings
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { CurrentUser, AuthenticatedUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ProfilesService } from './profiles.service';

@UseGuards(JwtAuthGuard)
@Controller('profile')
export class ProfilesController {
  constructor(private readonly profiles: ProfilesService) {}

  @Get()
  async getMine(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.profiles.getMine(user.id) };
  }

  @Patch()
  async updateMine(@CurrentUser() user: AuthenticatedUser, @Body() body: UpdateProfileDto) {
    return { data: await this.profiles.updateMine(user.id, body) };
  }

  @Post('photo')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: join(process.cwd(), '../web/public/uploads/profile'),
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
  async uploadPhoto(@CurrentUser() user: AuthenticatedUser, @UploadedFile() file: any) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    const photoUrl = `/uploads/profile/${file.filename}`;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await this.profiles.updateMine(user.id, { profilePhotoId: photoUrl } as any);
    return { data: { photoUrl } };
  }
}
