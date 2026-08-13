import { IsEnum, IsString, Length, MaxLength } from 'class-validator';

export class CreateCollegeDto {
  @IsString()
  @MaxLength(200)
  officialName!: string;

  @IsString()
  @MaxLength(80)
  shortName!: string;

  @IsEnum(['UNIVERSITY', 'INSTITUTE', 'COLLEGE', 'OTHER'])
  type!: 'UNIVERSITY' | 'INSTITUTE' | 'COLLEGE' | 'OTHER';

  @IsString()
  @MaxLength(100)
  city!: string;

  @IsString()
  @MaxLength(100)
  state!: string;

  @IsString()
  @Length(2, 2)
  countryCode!: string;
}
