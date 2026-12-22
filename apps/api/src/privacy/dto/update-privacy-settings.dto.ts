import { IsBoolean, IsEnum, IsOptional } from 'class-validator';

export const DISCOVERY_PREFERENCES = ['CAMPUS', 'INDIA', 'PAUSED'] as const;
export type DiscoveryPreference = (typeof DISCOVERY_PREFERENCES)[number];

export class UpdatePrivacySettingsDto {
  @IsOptional()
  @IsEnum(DISCOVERY_PREFERENCES)
  discoveryPreference?: DiscoveryPreference;

  @IsOptional()
  @IsBoolean()
  discoveryEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  myCampusVisible?: boolean;

  @IsOptional()
  @IsBoolean()
  exploreIndiaVisible?: boolean;

  @IsOptional()
  preferences?: any;
}
