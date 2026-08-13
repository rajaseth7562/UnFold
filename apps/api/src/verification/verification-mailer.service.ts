import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class VerificationMailerService {
  constructor(private readonly config: ConfigService) {}

  async sendCode(to: string, collegeName: string, code: string) {
    const host = this.config.get<string>('SMTP_HOST');
    const user = this.config.get<string>('SMTP_USER');
    const password = this.config.get<string>('SMTP_PASSWORD');
    const from = this.config.get<string>('VERIFICATION_EMAIL_FROM');
    if (!host || !user || !password || !from) {
      throw new ServiceUnavailableException('Email verification is not configured');
    }
    const transporter = nodemailer.createTransport({
      host,
      port: Number(this.config.get<string>('SMTP_PORT') ?? 587),
      secure: Number(this.config.get<string>('SMTP_PORT') ?? 587) === 465,
      auth: { user, pass: password },
    });
    await transporter.sendMail({
      from,
      to,
      subject: 'Your Campusly college verification code',
      text: `Your Campusly verification code for ${collegeName} is ${code}. It expires in 10 minutes. Do not share this code.`,
    });
  }
}
