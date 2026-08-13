import { IsUUID } from 'class-validator';

export class SelectCollegeDto {
  @IsUUID()
  collegeId!: string;
}
