import { IsBoolean, IsOptional } from 'class-validator';

export class UpdatePrivacySettingsDto {
  @IsOptional()
  @IsBoolean()
  discoveryEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  myCampusVisible?: boolean;

  @IsOptional()
  @IsBoolean()
  exploreIndiaVisible?: boolean;
}
