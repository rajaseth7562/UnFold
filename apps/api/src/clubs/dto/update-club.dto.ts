import {
  IsString,
  IsOptional,
  IsEnum,
  MaxLength,
} from 'class-validator';
import { ClubCategory } from '@prisma/client';

export class UpdateClubDto {
  @IsString()
  @IsOptional()
  @MaxLength(255)
  name?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  shortDescription?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(ClubCategory)
  @IsOptional()
  category?: ClubCategory;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  logoId?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  coverId?: string;
}
