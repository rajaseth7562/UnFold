import { Body, Controller, Get, HttpCode, Post, Res, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Response } from 'express';
import { CurrentUser, AuthenticatedUser } from './current-user.decorator';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}

  @Post('register')
  async register(@Body() body: RegisterDto, @Res({ passthrough: true }) response: Response) {
    const result = await this.auth.register(body);
    this.setSession(response, result.token);
    return { data: { user: result.user } };
  }

  @HttpCode(200)
  @Post('login')
  async login(@Body() body: LoginDto, @Res({ passthrough: true }) response: Response) {
    const result = await this.auth.login(body);
    this.setSession(response, result.token);
    return { data: { user: result.user } };
  }

  @HttpCode(204)
  @Post('logout')
  logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie('campusly_session', {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.isProduction(),
    });
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUser() user: AuthenticatedUser) {
    return { data: { user } };
  }

  private setSession(response: Response, token: string) {
    response.cookie('campusly_session', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.isProduction(),
      maxAge: 1000 * 60 * 60 * 24 * 7,
      path: '/',
    });
  }

  private isProduction() {
    return this.config.get('NODE_ENV') === 'production';
  }
}
