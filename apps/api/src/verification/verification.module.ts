import { Module } from '@nestjs/common';
import { VerificationController } from './verification.controller';
import { VerificationService } from './verification.service';
import { VerificationCryptoService } from './verification-crypto.service';
import { VerificationCodeService } from './verification-code.service';
import { VerificationMailerService } from './verification-mailer.service';

@Module({
  controllers: [VerificationController],
  providers: [
    VerificationService,
    VerificationCryptoService,
    VerificationCodeService,
    VerificationMailerService,
  ],
  exports: [VerificationMailerService, VerificationCodeService],
})
export class VerificationModule {}
