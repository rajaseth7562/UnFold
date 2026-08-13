import { Module } from '@nestjs/common';
import { VerificationController } from './verification.controller';
import { VerificationService } from './verification.service';
import { VerificationCryptoService } from './verification-crypto.service';
import { VerificationMailerService } from './verification-mailer.service';

@Module({
  controllers: [VerificationController],
  providers: [VerificationService, VerificationCryptoService, VerificationMailerService],
})
export class VerificationModule {}
