import { Injectable } from '@nestjs/common';
import { randomInt } from 'crypto';

@Injectable()
export class VerificationCodeService {
  generate() {
    return randomInt(100_000, 1_000_000).toString();
  }
}
