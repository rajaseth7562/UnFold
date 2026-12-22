import {
  IsString,
  IsOptional,
  IsEnum,
  MaxLength,
  IsNotEmpty,
} from 'class-validator';
import { ClubCategory } from '@prisma/client';

export class CreateClubDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  shortDescription!: string;

  @IsString()
  @IsNotEmpty()
  description!: string;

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
