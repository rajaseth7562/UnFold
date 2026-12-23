import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import * as bcrypt from 'bcrypt';
import type { CollegeDomain } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ConfirmEmailVerificationDto } from './dto/confirm-email-verification.dto';
import { SelectCollegeDto } from './dto/select-college.dto';
import { StartEmailVerificationDto } from './dto/start-email-verification.dto';
import { VerificationCryptoService } from './verification-crypto.service';
import { VerificationCodeService } from './verification-code.service';
import { VerificationMailerService } from './verification-mailer.service';

@Injectable()
export class VerificationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly crypto: VerificationCryptoService,
    private readonly mailer: VerificationMailerService,
    private readonly codes: VerificationCodeService,
  ) {}

  async selectCollege(userId: string, input: SelectCollegeDto) {
    const college = await this.prisma.college.findFirst({
      where: { id: input.collegeId, isActive: true, countryCode: 'IN' },
      select: { id: true },
    });
    if (!college) throw new NotFoundException('College not found');

    const existing = await this.prisma.collegeVerification.findUnique({
      where: { userId },
      select: { id: true, collegeId: true },
    });
    if (existing && existing.collegeId !== college.id) {
      await this.prisma.verificationAttempt.updateMany({
        where: { collegeVerificationId: existing.id, consumedAt: null, invalidatedAt: null },
        data: { invalidatedAt: new Date() },
      });
    }
    return this.prisma.collegeVerification.upsert({
      where: { userId },
      create: { userId, collegeId: college.id },
      update: {
        collegeId: college.id,
        status: 'UNVERIFIED',
        method: null,
        expiresAt: null,
        verifiedAt: null,
      },
      select: {
        status: true,
        college: {
          select: { id: true, officialName: true, shortName: true, city: true, state: true },
        },
      },
    });
  }

  async getMine(userId: string) {
    return this.prisma.collegeVerification.findUnique({
      where: { userId },
      select: {
        status: true,
        expiresAt: true,
        verifiedAt: true,
        college: {
          select: { id: true, officialName: true, shortName: true, city: true, state: true },
        },
      },
    });
  }

  async startEmailVerification(userId: string, input: StartEmailVerificationDto) {
    const verification = await this.prisma.collegeVerification.findUnique({
      where: { userId },
      include: { college: { include: { domains: { where: { isActive: true } } } } },
    });
    if (!verification) throw new BadRequestException('Select a college before verifying it');
    if (verification.college.domains.length === 0) {
      throw new BadRequestException("Email verification isn't available for this college yet.");
    }
    const email = input.institutionalEmail.trim().toLowerCase();
    const domain = email.split('@')[1];
    if (
      !domain ||
      !verification.college.domains.some((entry: CollegeDomain) => entry.domain === domain)
    ) {
      throw new BadRequestException('Use an approved email domain for the selected college');
    }

    const emailHash = crypto.createHash('sha256').update(email).digest('hex');
    const existing = await this.prisma.collegeVerification.findUnique({
      where: { institutionalEmailHash: emailHash },
    });
    if (existing && existing.userId !== userId && existing.status === 'VERIFIED') {
      throw new BadRequestException('This college email is already linked to an Unfold account.');
    }

    const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const sentRecently = await this.prisma.verificationAttempt.count({
      where: { collegeVerificationId: verification.id, createdAt: { gte: hourAgo } },
    });
    if (sentRecently >= 5) throw new HttpException('Try again later', HttpStatus.TOO_MANY_REQUESTS);

    await this.prisma.verificationAttempt.updateMany({
      where: { collegeVerificationId: verification.id, consumedAt: null, invalidatedAt: null },
      data: { invalidatedAt: new Date() },
    });
    const code = this.codes.generate();
    const attempt = await this.prisma.verificationAttempt.create({
      data: {
        collegeVerificationId: verification.id,
        collegeId: verification.collegeId,
        emailCiphertext: this.crypto.encrypt(email),
        codeHash: await bcrypt.hash(code, 10),
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });
    try {
      await this.mailer.sendCode(email, verification.college.officialName, code);
    } catch (error) {
      await this.prisma.verificationAttempt.delete({ where: { id: attempt.id } });
      throw error;
    }
    await this.prisma.collegeVerification.update({
      where: { id: verification.id },
      data: { status: 'PENDING', method: 'EMAIL_DOMAIN' },
    });
    return { status: 'PENDING' as const };
  }

  async confirmEmailVerification(userId: string, input: ConfirmEmailVerificationDto) {
    const verification = await this.prisma.collegeVerification.findUnique({ where: { userId } });
    if (!verification) throw new BadRequestException('Select a college before verifying it');
    const attempt = await this.prisma.verificationAttempt.findFirst({
      where: {
        collegeVerificationId: verification.id,
        collegeId: verification.collegeId,
        consumedAt: null,
        invalidatedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (!attempt) throw new BadRequestException('No active verification code was found');
    if (attempt.failedCodeAttempts >= 5) {
      throw new HttpException(
        'Too many incorrect codes; request a new code',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    if (!(await bcrypt.compare(input.code, attempt.codeHash))) {
      await this.prisma.verificationAttempt.update({
        where: { id: attempt.id },
        data: { failedCodeAttempts: { increment: 1 } },
      });
      throw new BadRequestException('Invalid verification code');
    }
    const email = this.crypto.decrypt(attempt.emailCiphertext).trim().toLowerCase();
    const emailHash = crypto.createHash('sha256').update(email).digest('hex');

    const existing = await this.prisma.collegeVerification.findUnique({
      where: { institutionalEmailHash: emailHash },
    });
    if (existing && existing.userId !== userId && existing.status === 'VERIFIED') {
      throw new BadRequestException('This college email is already linked to an Unfold account.');
    }

    const now = new Date();
    try {
      await this.prisma.$transaction([
        this.prisma.verificationAttempt.update({
          where: { id: attempt.id },
          data: { consumedAt: now },
        }),
        this.prisma.collegeVerification.update({
          where: { id: verification.id },
          data: {
            status: 'VERIFIED',
            method: 'EMAIL_DOMAIN',
            verifiedAt: now,
            institutionalEmailHash: emailHash,
          },
        }),
      ]);
    } catch (e: unknown) {
      if (
        typeof e === 'object' &&
        e !== null &&
        'code' in e &&
        (e as Record<string, unknown>).code === 'P2002'
      ) {
        throw new BadRequestException('This college email is already linked to an Unfold account.');
      }
      throw e;
    }
    return { status: 'VERIFIED' as const };
  }
}
