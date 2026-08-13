import { IsString, MaxLength, Matches } from 'class-validator';

export class CreateCollegeDomainDto {
  @IsString()
  @MaxLength(255)
  @Matches(/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/)
  domain!: string;
}
