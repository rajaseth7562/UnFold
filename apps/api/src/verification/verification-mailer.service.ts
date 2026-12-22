import { Injectable, Logger } from '@nestjs/common';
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
      Logger.log(`[DEV EMAIL FALLBACK] To: ${to} | College: ${collegeName} | OTP: ${code}`);
      return;
    }

    const transporter = nodemailer.createTransport({
      host,
      port: Number(this.config.get<string>('SMTP_PORT') ?? 587),
      secure: Number(this.config.get<string>('SMTP_PORT') ?? 587) === 465,
      auth: { user, pass: password },
    });

    try {
      await transporter.sendMail({
        from,
        to,
        subject: 'Your Unfold college verification code',
        text: `Your Unfold verification code for ${collegeName} is ${code}. It expires in 10 minutes. Do not share this code.`,
      });
      Logger.log(`[EMAIL SENT] To: ${to} | College: ${collegeName}`);
    } catch (error: unknown) {
      const err = error as Error;
      Logger.error(`[EMAIL DELIVERY FAILED] To: ${to} | Error: ${err.message}`);
      throw new Error('Failed to send verification email. Please try again later.');
    }
  }

  async sendPasswordResetOtp(to: string, code: string) {
    const host = this.config.get<string>('SMTP_HOST');
    const user = this.config.get<string>('SMTP_USER');
    const password = this.config.get<string>('SMTP_PASSWORD');
    const from = this.config.get<string>('VERIFICATION_EMAIL_FROM');

    if (!host || !user || !password || !from) {
      Logger.log(`[DEV EMAIL FALLBACK] Password Reset To: ${to} | OTP: ${code}`);
      return;
    }

    const transporter = nodemailer.createTransport({
      host,
      port: Number(this.config.get<string>('SMTP_PORT') ?? 587),
      secure: Number(this.config.get<string>('SMTP_PORT') ?? 587) === 465,
      auth: { user, pass: password },
    });

    try {
      await transporter.sendMail({
        from,
        to,
        subject: 'Reset your Unfold password',
        text: `Your password reset code is ${code}. It expires in 10 minutes. If you did not request this, you can safely ignore this email.`,
      });
      Logger.log(`[PASSWORD RESET EMAIL SENT] To: ${to}`);
    } catch (error: unknown) {
      const err = error as Error;
      Logger.error(`[PASSWORD RESET EMAIL DELIVERY FAILED] To: ${to} | Error: ${err.message}`);
      throw new Error('Failed to send password reset email. Please try again later.');
    }
  }
}
