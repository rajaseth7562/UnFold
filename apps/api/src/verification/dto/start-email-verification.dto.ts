import { IsEmail, MaxLength } from 'class-validator';

export class StartEmailVerificationDto {
  @IsEmail()
  @MaxLength(320)
  institutionalEmail!: string;
}
