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
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerificationMailerService } from '../verification/verification-mailer.service';
import { VerificationCodeService } from '../verification/verification-code.service';

type AuthResult = { user: { id: string; email: string }; token: string };

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly mailer: VerificationMailerService,
    private readonly codeService: VerificationCodeService,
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

  async forgotPassword(input: ForgotPasswordDto): Promise<{ message: string }> {
    const email = input.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || user.status !== 'ACTIVE') {
      return { message: 'If an account exists with this email, a reset code has been sent.' };
    }

    const code = this.codeService.generate();
    const otpHash = await bcrypt.hash(code, 10);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await this.prisma.passwordReset.updateMany({
      where: { userId: user.id, consumedAt: null },
      data: { consumedAt: new Date() },
    });

    await this.prisma.passwordReset.create({
      data: {
        userId: user.id,
        email,
        otpHash,
        expiresAt,
      },
    });

    await this.mailer.sendPasswordResetOtp(email, code);

    return { message: 'If an account exists with this email, a reset code has been sent.' };
  }

  async resetPassword(input: ResetPasswordDto): Promise<{ message: string }> {
    const email = input.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || user.status !== 'ACTIVE') {
      throw new BadRequestException('Invalid or expired reset code');
    }

    const resetAttempt = await this.prisma.passwordReset.findFirst({
      where: {
        userId: user.id,
        consumedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!resetAttempt) {
      throw new BadRequestException(
        'Reset code has expired or does not exist. Please request a new one.',
      );
    }

    if (resetAttempt.failedAttempts >= 5) {
      throw new BadRequestException('Too many incorrect attempts. Please request a new code.');
    }

    const matches = await bcrypt.compare(input.code, resetAttempt.otpHash);
    if (!matches) {
      await this.prisma.passwordReset.update({
        where: { id: resetAttempt.id },
        data: { failedAttempts: { increment: 1 } },
      });
      throw new BadRequestException('Invalid verification code');
    }

    const newPasswordHash = await bcrypt.hash(input.newPassword, 12);

    await this.prisma.$transaction([
      this.prisma.passwordReset.update({
        where: { id: resetAttempt.id },
        data: { consumedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: newPasswordHash },
      }),
    ]);

    return { message: 'Password has been reset successfully. You can now log in.' };
  }

  private sign(id: string, email: string) {
    return this.jwt.signAsync({ sub: id, email });
  }

  private assertAdult(dateOfBirth: Date) {
    const today = new Date();
    const cutoff = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
    if (dateOfBirth > cutoff)
      throw new BadRequestException('Unfold is available to people aged 18 and over');
  }
}
