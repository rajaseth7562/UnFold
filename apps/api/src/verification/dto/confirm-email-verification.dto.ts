import { IsString, Length } from 'class-validator';

export class ConfirmEmailVerificationDto {
  @IsString()
  @Length(6, 6)
  code!: string;
}
