import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';

@Injectable()
export class VerificationCryptoService {
  constructor(private readonly config: ConfigService) {}

  encrypt(value: string) {
    const key = Buffer.from(this.config.getOrThrow<string>('VERIFICATION_DATA_KEY'), 'base64');
    if (key.length !== 32)
      throw new InternalServerErrorException('Verification encryption is unavailable');
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
    return [
      iv.toString('base64'),
      cipher.getAuthTag().toString('base64'),
      encrypted.toString('base64'),
    ].join('.');
  }
  decrypt(encryptedValue: string) {
    const key = Buffer.from(this.config.getOrThrow<string>('VERIFICATION_DATA_KEY'), 'base64');
    if (key.length !== 32)
      throw new InternalServerErrorException('Verification encryption is unavailable');
    const parts = encryptedValue.split('.');
    if (parts.length !== 3)
      throw new InternalServerErrorException('Invalid encrypted value format');
    const [ivStr, authTagStr, dataStr] = parts;
    const iv = Buffer.from(ivStr, 'base64');
    const authTag = Buffer.from(authTagStr, 'base64');
    const encrypted = Buffer.from(dataStr, 'base64');
    const decipher = createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    return decrypted.toString('utf8');
  }
}
