import { Type } from 'class-transformer';
import { Equals, IsDate, IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  @MaxLength(320)
  email!: string;

  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password!: string;

  @Equals(true)
  ageEligibilityConfirmed!: boolean;

  @Type(() => Date)
  @IsDate()
  dateOfBirth!: Date;
}
