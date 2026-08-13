import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

type AuthResult = { user: { id: string; email: string }; token: string };

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(input: RegisterDto): Promise<AuthResult> {
    this.assertAdult(input.dateOfBirth);
    const email = input.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException('An account already exists for this email');

    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        ageEligibilityConfirmedAt: new Date(),
        profile: { create: { dateOfBirth: input.dateOfBirth } },
        privacySettings: { create: {} },
      },
    });
    return {
      user: { id: user.id, email: user.email },
      token: await this.sign(user.id, user.email),
    };
  }

  async login(input: LoginDto): Promise<AuthResult> {
    const email = input.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (
      !user ||
      user.status !== 'ACTIVE' ||
      !(await bcrypt.compare(input.password, user.passwordHash))
    ) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return {
      user: { id: user.id, email: user.email },
      token: await this.sign(user.id, user.email),
    };
  }

  private sign(id: string, email: string) {
    return this.jwt.signAsync({ sub: id, email });
  }

  private assertAdult(dateOfBirth: Date) {
    const today = new Date();
    const cutoff = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
    if (dateOfBirth > cutoff)
      throw new BadRequestException('Campusly is available to people aged 18 and over');
  }
}
