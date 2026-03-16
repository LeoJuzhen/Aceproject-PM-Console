import { IsDateString, IsOptional } from 'class-validator';

export class UpdateTaskDatesDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;
}
