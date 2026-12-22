import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsDate,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export const PROFILE_PHOTO_IDS = [
  'AVATAR_CORAL',
  'AVATAR_LILAC',
  'AVATAR_MINT',
  'AVATAR_SKY',
  'AVATAR_SUN',
  'AVATAR_PEACH',
] as const;

export type ProfilePhotoId = (typeof PROFILE_PHOTO_IDS)[number];

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(80)
  displayName?: string;

  @IsOptional()
  @IsString()
  profilePhotoId?: string;

  @IsOptional()
  avatarConfig?: import('@prisma/client/runtime/library').InputJsonValue;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dateOfBirth?: Date;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  courseProgram?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  academicYear?: number;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(3)
  @ArrayMaxSize(8)
  @ArrayUnique()
  @IsString({ each: true })
  @MaxLength(50, { each: true })
  interests?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsEnum(['FRIENDSHIP', 'DATING', 'NEW_CONNECTIONS', 'OPEN_TO_SEEING_WHERE_IT_GOES'], {
    each: true,
  })
  connectionIntents?: Array<
    'FRIENDSHIP' | 'DATING' | 'NEW_CONNECTIONS' | 'OPEN_TO_SEEING_WHERE_IT_GOES'
  >;
}
