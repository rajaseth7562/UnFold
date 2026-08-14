import { Type } from 'class-transformer';
import {
  IsArray,
  IsDate,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  displayName?: string;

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
  @IsString({ each: true })
  @MaxLength(50, { each: true })
  interests?: string[];

  @IsOptional()
  @IsArray()
  @IsEnum(['FRIENDSHIP', 'DATING', 'NEW_CONNECTIONS', 'OPEN_TO_SEEING_WHERE_IT_GOES'], {
    each: true,
  })
  connectionIntents?: Array<
    'FRIENDSHIP' | 'DATING' | 'NEW_CONNECTIONS' | 'OPEN_TO_SEEING_WHERE_IT_GOES'
  >;
}
